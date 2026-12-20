/**
 * One tappable picture in a scene. Taps use Gesture Handler (useTapGesture); the reaction is a small Reanimated move,
 * one cycle in ~0.7 s (under 2 Hz). `react` changes -> play the item's own reaction. `hint` adds the soft Skia glow.
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Art } from '@/art/art';
import { Glow } from '@/components/glow';
import { MOTION } from '@/constants/ui';
import type { ReactionId } from '@/game/types';

const E = Easing.inOut(Easing.sin);
const t = (to: number, ms = MOTION.react / 4) => withTiming(to, { duration: ms, easing: E, reduceMotion: ReduceMotion.System });

export function ItemView({ slug, size, reaction, react, hint, onTap, label }: { slug: string; size: number; reaction: ReactionId; react: number; hint: boolean; onTap: () => void; label: string }) {
  const rot = useSharedValue(0);
  const ty = useSharedValue(0);
  const tx = useSharedValue(0);
  const sc = useSharedValue(1);

  useEffect(() => {
    if (!react) return;
    switch (reaction) {
      case 'wiggle':
        rot.set(withSequence(t(-7), t(7, 200), t(-4, 150), t(0, 150)));
        break;
      case 'hop':
        ty.set(withSequence(t(-size * 0.14, 280), t(0, 320)));
        break;
      case 'sway':
        tx.set(withSequence(t(size * 0.06), t(-size * 0.06, 300), t(0, 200)));
        break;
      case 'squish':
        sc.set(withSequence(t(1.12, 250), t(0.94, 250), t(1, 200)));
        break;
      case 'spin':
        rot.set(withSequence(t(0, 1), t(360, 800), t(0, 1)));
        break;
    }
  }, [react, reaction, size, rot, ty, tx, sc]);

  // keep the hint gentle too: a slow breath of the item itself
  useEffect(() => {
    if (!hint) return;
    sc.set(withSequence(t(1.08, 500), t(1, 500)));
  }, [hint, sc]);

  const tap = useTapGesture({
    onActivate: () => {
      'worklet';
      scheduleOnRN(onTap);
    },
  });
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { rotate: `${rot.value}deg` }, { scale: sc.value }],
  }));

  return (
    <GestureDetector gesture={tap}>
      <Animated.View accessibilityRole="button" accessibilityLabel={label} style={[styles.box, { width: size, height: size, left: 0, top: 0 }, style]} collapsable={false}>
        {hint ? <Glow size={size} /> : null}
        <View pointerEvents="none">
          <Art slug={slug} size={size} />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ box: { position: 'absolute' } });

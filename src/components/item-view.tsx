/**
 * One tappable picture in a scene. Taps use Gesture Handler (useTapGesture); the reaction is a small Reanimated move,
 * one cycle in ~0.7 s (under 2 Hz). `react` changes -> play the item's own reaction. `hint` adds the soft Skia glow.
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Art } from '@/art/art';
import { LIBRARY } from '@/art/library/svgs';
import { partsOf } from '@/art/parted';
import { LivePuppet } from '@/art/puppet/puppet';
import { BreathingArt } from '@/components/breathing-art';
import { Glow } from '@/components/glow';
import { MOTION } from '@/constants/ui';
import { useQuality } from '@/perf';
import type { ReactionId } from '@/game/types';

const E = Easing.inOut(Easing.sin);
const t = (to: number, ms = MOTION.react / 4) => withTiming(to, { duration: ms, easing: E, reduceMotion: ReduceMotion.System });

export function ItemView({ slug, size, reaction, react, hint, onTap, label, awake, poke }: { slug: string; size: number; reaction: ReactionId; react: number; hint: boolean; onTap: () => void; label: string; /** this picture is the one that is awake: it blinks, looks around and wags */ awake?: boolean; poke?: number }) {
  const rot = useSharedValue(0);
  const ty = useSharedValue(0);
  const tx = useSharedValue(0);
  const sc = useSharedValue(1);
  const breath = useSharedValue(0);
  const sway = useSharedValue(0);
  // lite: still pictures; the touched one still does its reaction (a transform, no redraw of the drawing)
  const lite = useQuality() === 'lite';
  const layers = lite ? null : partsOf(slug);

  // every picture breathes very slowly (one cycle ~6 s), each out of step with the others
  useEffect(() => {
    if (lite) return;
    // every picture has its own start and its own tempo (hash of the name): no two breathe in step
    let h = 7;
    for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) % 100003;
    const delay = (h % 4000) + 150;
    const tempo = 2600 + (h % 1500);
    breath.set(withDelay(delay, withRepeat(withTiming(1, { duration: tempo, easing: E, reduceMotion: ReduceMotion.System }), -1, true)));
    sway.set(withDelay((delay * 7) % 3000, withRepeat(withTiming(1, { duration: 1900 + (h % 900), easing: E, reduceMotion: ReduceMotion.System }), -1, true)));
  }, [slug, lite, breath, sway]);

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
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { rotate: `${rot.value}deg` }, { scale: sc.value * (layers ? 1 : 1 + breath.value * 0.018) }, { translateY: layers ? 0 : -breath.value * size * 0.006 }],
  }));

  return (
    <GestureDetector gesture={tap}>
      <Animated.View accessibilityRole="button" accessibilityLabel={label} style={[styles.box, { width: size, height: size, left: 0, top: 0 }, style]} collapsable={false}>
        {hint ? <Glow size={size} /> : null}
        <View pointerEvents="none">
          {awake && !lite && (LIBRARY as Record<string, { svg: string }>)[slug] ? (
            <LivePuppet xml={(LIBRARY as Record<string, { svg: string }>)[slug].svg} size={size} poke={poke ?? 0} />
          ) : layers ? (
            <BreathingArt layers={layers} size={size} breath={breath} sway={sway} />
          ) : (
            <Art slug={slug} size={size} />
          )}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ box: { position: 'absolute' } });

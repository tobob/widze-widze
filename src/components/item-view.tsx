/**
 * One tappable picture in a scene. Taps use Gesture Handler (useTapGesture); the reaction is a small Reanimated move,
 * one cycle in ~0.7 s (under 2 Hz). `react` changes -> play the item's own reaction. `hint` adds the soft Skia glow.
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useTapGesture } from 'react-native-gesture-handler';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Art } from '@/art/art';
import { partsOf } from '@/art/parted';
import { BreathingArt } from '@/components/breathing-art';
import { Glow } from '@/components/glow';
import { MOTION } from '@/constants/ui';
import type { ReactionId } from '@/game/types';

const E = Easing.inOut(Easing.sin);
const t = (to: number, ms = MOTION.react / 4) => withTiming(to, { duration: ms, easing: E, reduceMotion: ReduceMotion.System });

/** the five ways a picture celebrates being found (a random one each time, never the same twice in a row) */
export const WIN_KINDS = 5;
export type Win = { kind: number; k: number };

export function ItemView({ slug, size, reaction, react, hint, onTap, label, win }: { slug: string; size: number; reaction: ReactionId; react: number; hint: boolean; onTap: () => void; label: string; win?: Win | null }) {
  const rot = useSharedValue(0);
  const ty = useSharedValue(0);
  const tx = useSharedValue(0);
  const sc = useSharedValue(1);
  const breath = useSharedValue(0);
  const sway = useSharedValue(0);
  const layers = partsOf(slug);
  const spin = useSharedValue(0);

  useEffect(() => {
    if (!win) return;
    const r = ReduceMotion.System;
    const sp = (to: number, d = 600, ratio = 0.5) => withSpring(to, { duration: d, dampingRatio: ratio, reduceMotion: r });
    switch (win.kind) {
      case 0: // two springy jumps, stretching up and squashing down
        ty.set(withSequence(sp(-size * 0.3, 520, 0.55), sp(0, 420, 0.5), sp(-size * 0.18, 460, 0.55), sp(0, 420, 0.5)));
        sc.set(withSequence(t(1.12, 160), t(0.9, 260), t(1.08, 160), t(0.94, 240), t(1, 300)));
        break;
      case 1: // a pirouette with a happy pop
        spin.set(withSequence(withTiming(0, { duration: 1 }), withTiming(360, { duration: 1000, easing: Easing.inOut(Easing.cubic), reduceMotion: r })));
        sc.set(withSequence(sp(1.3, 500, 0.45), sp(1, 600, 0.6)));
        break;
      case 2: // a little dance: a swing left and right that slowly calms
        rot.set(withSequence(t(-12, 280), t(12, 440), t(-9, 400), t(7, 380), t(-4, 340), t(0, 300)));
        tx.set(withSequence(t(-size * 0.05, 280), t(size * 0.05, 440), t(-size * 0.03, 400), t(0, 600)));
        ty.set(withSequence(t(-size * 0.04, 360), t(0, 360), t(-size * 0.03, 360), t(0, 360)));
        break;
      case 3: // balloon: puffs up big with a rubbery wobble, then settles
        sc.set(withSequence(sp(1.5, 700, 0.3), sp(1, 800, 0.4)));
        rot.set(withSequence(t(4, 300), t(-4, 400), t(0, 400)));
        break;
      default: // a roll to the side and back, turning once, ending in a bow
        tx.set(withSequence(withTiming(size * 0.16, { duration: 700, easing: Easing.inOut(Easing.sin), reduceMotion: r }), withTiming(0, { duration: 700, easing: Easing.inOut(Easing.sin), reduceMotion: r })));
        spin.set(withSequence(withTiming(0, { duration: 1 }), withTiming(360, { duration: 1400, easing: Easing.inOut(Easing.quad), reduceMotion: r })));
        sc.set(withSequence(t(1, 1400), sp(0.88, 260, 0.6), sp(1, 400, 0.5)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win?.k]);

  // every picture breathes very slowly (one cycle ~6 s), each out of step with the others
  useEffect(() => {
    // every picture has its own start and its own tempo (hash of the name): no two breathe in step
    let h = 7;
    for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) % 100003;
    const delay = (h % 4000) + 150;
    const tempo = 2600 + (h % 1500);
    breath.set(withDelay(delay, withRepeat(withTiming(1, { duration: tempo, easing: E, reduceMotion: ReduceMotion.System }), -1, true)));
    sway.set(withDelay((delay * 7) % 3000, withRepeat(withTiming(1, { duration: 1900 + (h % 900), easing: E, reduceMotion: ReduceMotion.System }), -1, true)));
  }, [slug, breath, sway]);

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
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { rotate: `${rot.value + spin.value}deg` }, { scale: sc.value * (layers ? 1 : 1 + breath.value * 0.018) }, { translateY: layers ? 0 : -breath.value * size * 0.006 }],
  }));

  return (
    <GestureDetector gesture={tap}>
      <Animated.View accessibilityRole="button" accessibilityLabel={label} style={[styles.box, { width: size, height: size, left: 0, top: 0 }, style]} collapsable={false}>
        {hint ? <Glow size={size} /> : null}
        <View pointerEvents="none">
          {layers ? <BreathingArt layers={layers} size={size} breath={breath} sway={sway} /> : <Art slug={slug} size={size} />}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ box: { position: 'absolute' } });

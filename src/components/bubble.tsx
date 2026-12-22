/** Edyta with her speech bubble. Tap = say the riddle again. The bubble is always visible, in every language. */
import { useEffect, useMemo } from 'react';
import Animated, { Keyframe } from 'react-native-reanimated';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { cancelAnimation, Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { StatusBadge, type Badge } from '@/components/status-badge';
import { Edyta } from '@/components/tutorial/edyta';
import { SHADOW, TONE } from '@/constants/ui';
import { onVoice } from '@/voice';

/** A new line of text settles in (never an empty bubble in between). */
const SETTLE = new Keyframe({ 0: { opacity: 0.35, transform: [{ scale: 0.97 }] }, 100: { opacity: 1, transform: [{ scale: 1 }] } }).duration(240);

export type EdytaState = { mouth: SharedValue<number>; hop: SharedValue<number>; tilt: SharedValue<number>; lookX: SharedValue<number>; lookY: SharedValue<number> };

export function useEdyta(): EdytaState {
  const mouth = useSharedValue(0);
  const hop = useSharedValue(0);
  const tilt = useSharedValue(0);
  const lookX = useSharedValue(0);
  const lookY = useSharedValue(0);
  // the mouth follows the loudness of the clip being heard
  useEffect(
    () =>
      onVoice((env) => {
        const steps = Array.from(env, (d) => withTiming((Number(d) / 9) * 0.85, { duration: 100 }));
        mouth.set(steps.length ? withSequence(...steps, withTiming(0, { duration: 120 })) : withTiming(0, { duration: 120 }));
      }),
    [mouth],
  );
  // one stable object: effects that list it as a dependency must not re-run on every render
  return useMemo(() => ({ mouth, hop, tilt, lookX, lookY }), [mouth, hop, tilt, lookX, lookY]);
}

/** Edyta alone (for narrow screens, where the bubble gets its own row). */
export function EdytaFace({ state, size, onPress, label }: { state: EdytaState; size: number; onPress?: () => void; label: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <Edyta size={size} mouth={state.mouth} hop={state.hop} tilt={state.tilt} look={{ x: state.lookX, y: state.lookY }} />
    </Pressable>
  );
}

/** A full-width speech bubble of a fixed height (so the board below never moves when the text changes). */
export function SpeechBubble({ text, lines, onPress, badge }: { text: string; lines: number; onPress?: () => void; badge?: Badge }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={text} style={[styles.bubble, { height: lines * 28 + 28, justifyContent: 'center', width: '100%', flex: 0 }]}>
      <Animated.View key={text} entering={SETTLE}>
        <AppText style={[styles.text, { textAlign: 'center' }]} numberOfLines={lines} adjustsFontSizeToFit minimumFontScale={0.75}>
          {text}
        </AppText>
      </Animated.View>
      <StatusBadge kind={badge ?? null} />
    </Pressable>
  );
}

/** How far the strutting Edyta's box reaches down over the top of the bubble; the text starts below it. */
const SIT = 34;
/** She is a bit bigger when she struts (times the size beside the bubble). */
const SWAGGER = 1.14;
const ease = (to: number, ms: number) => withTiming(to, { duration: ms, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System });

/**
 * Cheeky Edyta who has made the top of the bubble her own: she strolls from side to side along it, stops, cocks her
 * head and gives a suspicious look. She never goes lower than where she stands, so the text stays clear. One 7 s loop;
 * Reduce Motion leaves her still.
 */
function Strut({ state, size }: { state: EdytaState; size: number }) {
  const walk = useSharedValue(0);
  const step = useSharedValue(0);
  const { mouth, hop, tilt, lookX, lookY } = state;
  useEffect(() => {
    // to the left (800 ms), look around there, to the right (1200 ms), look again, back to the middle
    walk.set(withRepeat(withSequence(withDelay(1000, ease(-44, 800)), withDelay(1400, ease(44, 1200)), withDelay(1800, ease(0, 800))), -1));
    const hopStep = () => withSequence(ease(-7, 200), ease(0, 200), ease(-7, 200), ease(0, 200));
    step.set(withRepeat(withSequence(withDelay(1000, hopStep()), withDelay(1400, hopStep()), ease(0, 400), withDelay(1400, hopStep()), ease(0, 0)), -1));
    lookX.set(withRepeat(withSequence(withDelay(1000, ease(-1, 400)), withDelay(1800, ease(1, 500)), withDelay(2500, ease(0, 800))), -1));
    tilt.set(withRepeat(withSequence(withDelay(1800, ease(-9, 500)), withDelay(1900, ease(8, 500)), withDelay(1500, ease(0, 800))), -1));
    return () => {
      cancelAnimation(lookX);
      cancelAnimation(tilt);
      lookX.set(0);
      tilt.set(0);
    };
  }, [walk, step, lookX, tilt]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: walk.value }, { translateY: step.value }] }));
  return (
    <Animated.View style={[styles.strut, { top: SIT - size }, move]}>
      <Edyta size={size} mouth={mouth} hop={hop} tilt={tilt} look={{ x: lookX, y: lookY }} />
    </Animated.View>
  );
}

/**
 * `headroom` (free height above the bubble) lets Edyta stand on top of the bubble on phones, so the text gets the
 * full width; only the part of her that the headroom cannot hold is added above.
 */
export function EdytaBubble({ text, state, size = 88, onPress, label, lines, badge, headroom }: { text: string; state: EdytaState; size?: number; onPress?: () => void; label?: string; badge?: Badge; lines?: number; headroom?: number }) {
  const { width } = useWindowDimensions();
  const perched = headroom !== undefined && width < 600;
  const big = Math.round(size * SWAGGER);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? text} style={perched ? { width: '100%', paddingTop: Math.max(0, big - SIT - headroom) } : styles.row}>
      {perched ? null : <Edyta size={size} mouth={state.mouth} hop={state.hop} tilt={state.tilt} look={{ x: state.lookX, y: state.lookY }} />}
      <View style={[styles.bubble, lines ? { height: lines * 28 + 28, justifyContent: 'center' } : null, perched ? { flex: 0, paddingTop: SIT } : null]}>
        {perched ? null : <View style={styles.tail} />}
        <Animated.View key={text} entering={SETTLE}>
          <AppText style={styles.text} numberOfLines={lines} adjustsFontSizeToFit={!!lines} minimumFontScale={0.7}>
            {text}
          </AppText>
        </Animated.View>
        <StatusBadge kind={badge ?? null} />
      </View>
      {/* drawn after the bubble: she stands in front of it */}
      {perched ? (
        <View style={[styles.perch, { top: Math.max(0, big - SIT - headroom) }]}>
          <Strut state={state} size={big} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%' },
  bubble: { flex: 1, backgroundColor: TONE.white, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 18, boxShadow: SHADOW.soft },
  perch: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 0, pointerEvents: 'none' },
  strut: { position: 'absolute', alignSelf: 'center' },
  tail: { position: 'absolute', left: -8, top: '50%', marginTop: -9, width: 18, height: 18, backgroundColor: TONE.white, transform: [{ rotate: '45deg' }], borderRadius: 4 },
  text: { fontSize: 21, lineHeight: 28, fontWeight: '600' },
});

/** Edyta with her speech bubble. Tap = say the riddle again. The bubble is always visible, in every language. */
import { useEffect, useMemo } from 'react';
import Animated, { Keyframe } from 'react-native-reanimated';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSharedValue, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';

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

export function EdytaBubble({ text, state, size = 88, onPress, label, lines, badge }: { text: string; state: EdytaState; size?: number; onPress?: () => void; label?: string; badge?: Badge; lines?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? text} style={styles.row}>
      <Edyta size={size} mouth={state.mouth} hop={state.hop} tilt={state.tilt} look={{ x: state.lookX, y: state.lookY }} />
      <View style={[styles.bubble, lines ? { height: lines * 28 + 28, justifyContent: 'center' } : null]}>
        <View style={styles.tail} />
        <Animated.View key={text} entering={SETTLE}>
          <AppText style={styles.text} numberOfLines={lines} adjustsFontSizeToFit={!!lines} minimumFontScale={0.7}>
            {text}
          </AppText>
        </Animated.View>
        <StatusBadge kind={badge ?? null} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%' },
  bubble: { flex: 1, backgroundColor: TONE.white, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 18, boxShadow: SHADOW.soft },
  tail: { position: 'absolute', left: -8, top: '50%', marginTop: -9, width: 18, height: 18, backgroundColor: TONE.white, transform: [{ rotate: '45deg' }], borderRadius: 4 },
  text: { fontSize: 21, lineHeight: 28, fontWeight: '600' },
});

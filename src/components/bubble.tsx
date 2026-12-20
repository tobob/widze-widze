/** Edyta with her speech bubble. Tap = say the riddle again. The bubble is always visible, in every language. */
import { Pressable, StyleSheet, View } from 'react-native';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Edyta } from '@/components/tutorial/edyta';
import { SHADOW, TONE } from '@/constants/ui';

export type EdytaState = { mouth: SharedValue<number>; hop: SharedValue<number>; tilt: SharedValue<number>; lookX: SharedValue<number>; lookY: SharedValue<number> };

export function useEdyta(): EdytaState {
  return { mouth: useSharedValue(0), hop: useSharedValue(0), tilt: useSharedValue(0), lookX: useSharedValue(0), lookY: useSharedValue(0) };
}

export function EdytaBubble({ text, state, size = 88, onPress, label }: { text: string; state: EdytaState; size?: number; onPress?: () => void; label?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ?? text} style={styles.row}>
      <Edyta size={size} mouth={state.mouth} hop={state.hop} tilt={state.tilt} look={{ x: state.lookX, y: state.lookY }} />
      <View style={styles.bubble}>
        <View style={styles.tail} />
        <AppText style={styles.text}>{text}</AppText>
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

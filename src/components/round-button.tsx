import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { SHADOW, TONE } from '@/constants/ui';

/** Big round icon button (children never need to read). */
export function RoundButton({ children, onPress, label, size = 56, tint = TONE.white }: { children: ReactNode; onPress: () => void; label: string; size?: number; tint?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.btn, { width: size, height: size, borderRadius: size / 2, backgroundColor: tint }, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW.soft },
  pressed: { transform: [{ scale: 0.95 }] },
});

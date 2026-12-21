/**
 * A small round badge on Edyta's bubble that says where we are in a riddle:
 * "search" = a magnifying glass that sways gently (the child is looking now; touching other things is fine),
 * "found"  = a green tick that pops in (that one was it; the next riddle follows).
 * Motion stays calm (one sway per ~2.4 s) and stops with Reduce Motion.
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat, withTiming, ZoomIn, ZoomOut } from 'react-native-reanimated';

import { LoupeIcon, TickIcon } from '@/components/icons';
import { SHADOW, TONE } from '@/constants/ui';

export type Badge = 'search' | 'found' | null;

export function StatusBadge({ kind, size = 52 }: { kind: Badge; size?: number }) {
  const sway = useSharedValue(0);
  useEffect(() => {
    sway.set(withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System }), -1, true));
  }, [sway]);
  const swayStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${(sway.get() - 0.5) * 22}deg` }, { translateX: (sway.get() - 0.5) * 6 }, { translateY: (0.5 - sway.get()) * 3 }],
  }));
  if (!kind) return null;
  return (
    <Animated.View
      key={kind}
      pointerEvents="none"
      entering={ZoomIn.duration(320)}
      exiting={ZoomOut.duration(160)}
      style={[styles.badge, { width: size, height: size, borderRadius: size / 2 }, kind === 'found' ? styles.found : styles.search]}
    >
      {kind === 'search' ? (
        <Animated.View style={swayStyle}>
          <LoupeIcon size={size * 0.62} />
        </Animated.View>
      ) : (
        <View>
          <TickIcon size={size * 0.66} />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: { position: 'absolute', top: -18, right: -8, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: TONE.white, boxShadow: SHADOW.soft },
  search: { backgroundColor: TONE.sunSoft },
  found: { backgroundColor: TONE.leaf },
});

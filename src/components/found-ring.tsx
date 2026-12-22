/** The found moment: soft rings open out from the thing the child found (one slow pulse each, no flashing). */
import { useEffect } from 'react';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { TONE } from '@/constants/ui';
import { useQuality } from '@/perf';

export type Ring = { k: number; x: number; y: number; size: number };

function One({ ring, delay, color }: { ring: Ring; delay: number; color: string }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(delay, withTiming(1, { duration: 1100, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System })));
  }, [p, delay]);
  const style = useAnimatedStyle(() => ({ opacity: p.value <= 0 ? 0 : (1 - p.value) * 0.95, transform: [{ scale: 0.6 + p.value * 1.1 }] }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: ring.x - ring.size / 2, top: ring.y - ring.size / 2, width: ring.size, height: ring.size, borderRadius: ring.size / 2, borderWidth: 8, borderColor: color }, style]}
    />
  );
}

export function FoundRing({ ring }: { ring: Ring | null }) {
  const lite = useQuality() === 'lite';
  if (!ring) return null;
  const colors = lite ? [TONE.sun] : [TONE.sun, TONE.rose, TONE.skySoft];
  return colors.map((c, i) => <One key={`${ring.k}-${i}`} ring={ring} delay={i * 180} color={c} />);
}

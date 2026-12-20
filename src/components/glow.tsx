/** Soft pulsing halo (Skia radial gradient) behind an item: the gentle hint after three misses. Period 2.6 s. */
import { Canvas, Circle, RadialGradient, vec } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { Easing, ReduceMotion, useDerivedValue, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { TONE } from '@/constants/ui';

export function Glow({ size }: { size: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System }), -1, true));
  }, [p]);
  const opacity = useDerivedValue(() => 0.45 + p.value * 0.4);
  return (
    <Canvas style={{ position: 'absolute', left: -size * 0.25, top: -size * 0.25, width: size * 1.5, height: size * 1.5 }} pointerEvents="none">
      <Circle cx={size * 0.75} cy={size * 0.75} r={size * 0.72} opacity={opacity}>
        <RadialGradient c={vec(size * 0.75, size * 0.75)} r={size * 0.72} colors={[TONE.sunSoft, 'rgba(251,229,158,0)']} />
      </Circle>
    </Canvas>
  );
}

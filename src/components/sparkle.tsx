/**
 * Soft sparkle (Skia): a few little four-point stars drift outwards and fade over ~1 s (one gentle pulse, no flashing).
 * Render with a new `burst.k` to play it again at (x, y).
 */
import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Easing, ReduceMotion, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { TONE } from '@/constants/ui';
import { useQuality } from '@/perf';

export type Burst = { k: number; x: number; y: number };
const R = 15;
const STAR = Skia.Path.MakeFromSVGString(`M0 ${-R} C2 -3 3 -2 ${R} 0 C3 2 2 3 0 ${R} C-2 3 -3 2 ${-R} 0 C-3 -2 -2 -3 0 ${-R} Z`)!;
const COLORS = [TONE.sun, TONE.rose, TONE.skySoft, TONE.leafSoft, TONE.peachSoft];
const N = 10;
const N_LITE = 3;

function One({ i, n, p, burst }: { i: number; n: number; p: ReturnType<typeof useSharedValue<number>>; burst: Burst }) {
  const angle = (i / n) * Math.PI * 2 + 0.4;
  const transform = useDerivedValue(() => {
    const d = 24 + p.value * 78;
    return [{ translateX: burst.x + Math.cos(angle) * d }, { translateY: burst.y + Math.sin(angle) * d }, { scale: 0.5 + Math.sin(p.value * Math.PI) * 0.7 }];
  });
  const opacity = useDerivedValue(() => Math.sin(p.value * Math.PI));
  return (
    <Group transform={transform} opacity={opacity}>
      <Path path={STAR} color={COLORS[i % COLORS.length]} />
    </Group>
  );
}

export function Sparkle({ burst }: { burst: Burst | null }) {
  const p = useSharedValue(0);
  const n = useQuality() === 'lite' ? N_LITE : N;
  useEffect(() => {
    if (!burst) return;
    p.set(0);
    p.set(withTiming(1, { duration: 1000, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System }));
  }, [burst, p]);
  if (!burst) return null;
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: n }, (_, i) => (
        <One key={`${burst.k}-${i}`} i={i} n={n} p={p} burst={burst} />
      ))}
    </Canvas>
  );
}

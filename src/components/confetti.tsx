/**
 * Confetti rain for a right answer (Skia, one Canvas): ~44 soft pastel pieces (dots, ribbons, little stars) fall from
 * the top of the screen swaying side to side, spinning slowly, and fade near the end. ~2.6 s, no flashing; each piece
 * turns at most once per ~1.5 s. Play again with a new `k`. Reduce Motion: a quiet fade instead of a fall.
 */
import { Canvas, Group, Path, RoundedRect, Skia } from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { Easing, ReduceMotion, useDerivedValue, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

const COLORS = ['#F28B82', '#F9B58A', '#FBE08A', '#A5DDA8', '#9CC8F0', '#B9A2E6', '#F29BB8', '#FFFFFF'];
const N = 60;
const MS = 2700;

const rnd = (i: number) => {
  const x = Math.sin(i * 91.345 + 2.7) * 43758.5453;
  return x - Math.floor(x);
};
const STAR = (() => {
  const R = 15;
  const pb = Skia.PathBuilder.Make();
  pb.moveTo(0, -R).cubicTo(2, -3, 3, -2, R, 0).cubicTo(3, 2, 2, 3, 0, R).cubicTo(-2, 3, -3, 2, -R, 0).cubicTo(-3, -2, -2, -3, 0, -R).close();
  return pb.build();
})();

function Piece({ i, p, w, h, reduced }: { i: number; p: SharedValue<number>; w: number; h: number; reduced: boolean }) {
  const x0 = rnd(i) * w;
  const delay = rnd(i + 50) * 0.35;
  const sway = 14 + rnd(i + 90) * 30;
  const spin = (rnd(i + 120) - 0.5) * 5;
  const fall = h * (0.75 + rnd(i + 150) * 0.45);
  const shape = i % 3;
  const color = COLORS[i % COLORS.length];
  const transform = useDerivedValue(() => {
    const t = Math.min(1, Math.max(0, (p.get() - delay) / (1 - delay)));
    const y = reduced ? h * 0.3 : -30 + t * (fall + 30);
    return [{ translateX: x0 + Math.sin(t * 5 + i) * sway }, { translateY: y }, { rotate: t * spin }];
  });
  const opacity = useDerivedValue(() => {
    const t = Math.min(1, Math.max(0, (p.get() - delay) / (1 - delay)));
    return t <= 0 ? 0 : Math.min(1, t * 8) * (1 - Math.max(0, (t - 0.75) / 0.25));
  });
  return (
    <Group transform={transform} opacity={opacity}>
      {shape === 0 ? <RoundedRect x={-7} y={-12} width={14} height={24} r={5} color={color} /> : null}
      {shape === 1 ? <RoundedRect x={-9} y={-9} width={18} height={18} r={9} color={color} /> : null}
      {shape === 2 ? <Path path={STAR} color={color} /> : null}
    </Group>
  );
}

export function Confetti({ k }: { k: number }) {
  const { width: w, height: h } = useWindowDimensions();
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (!k) return;
    p.set(0);
    p.set(withTiming(1, { duration: MS, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System }));
  }, [k, p]);
  const pieces = useMemo(() => Array.from({ length: N }, (_, i) => i), []);
  if (!k) return null;
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((i) => (
        <Piece key={`${k}-${i}`} i={i} p={p} w={w} h={h} reduced={reduced} />
      ))}
    </Canvas>
  );
}

/**
 * Counting feels like counting (Bob 2026-12-20): every counted picture shows its number BIG on a calm full-screen veil
 * (the scene fades into a soft cream mist behind it, only the digit is left; pastel fill, thick ink outline, one gentle
 * swell, nothing bounces or shakes) and keeps a small numbered badge; the last number is bigger with a warm halo. Numbers are drawn, not typed, so no font is needed and the digit is the same in every language.
 */
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';

import { TONE } from '@/constants/ui';

const FILLS = ['#F29BB8', '#F9B58A', '#FBE08A', '#A5DDA8', '#9CC8F0', '#B9A2E6'];
export const numberFill = (n: number) => FILLS[(n - 1) % FILLS.length];

export type CountShow = { k: number; n: number; last: boolean } | null;

export function BigNumber({ show }: { show: CountShow }) {
  const [seen, setSeen] = useState<CountShow>(null);
  useEffect(() => {
    if (!show) return;
    // shown for a moment, then removed (the exit animation is the fade)
    const a = setTimeout(() => setSeen(show), 0);
    const b = setTimeout(() => setSeen(null), show.last ? 2400 : 1300);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [show]);
  if (!seen) return null;
  const size = seen.last ? 380 : 320;
  return (
    <Animated.View style={styles.wrap} pointerEvents="none" entering={FadeIn.duration(280)} exiting={FadeOut.duration(450)}>
      <View style={styles.veil} />
      <Animated.View key={seen.k} entering={ZoomIn.duration(520).easing(Easing.out(Easing.cubic))} exiting={FadeOut.duration(350)}>
        <Svg width={size} height={size} viewBox="0 0 200 200">
          {seen.last ? <Circle cx={100} cy={100} r={92} fill="rgba(255,236,170,0.55)" /> : null}
          <SvgText x={100} y={146} fontSize={seen.last ? 150 : 140} fontWeight="900" textAnchor="middle" fill={TONE.ink} stroke={TONE.ink} strokeWidth={22} strokeLinejoin="round">
            {String(seen.n)}
          </SvgText>
          <SvgText x={100} y={146} fontSize={seen.last ? 150 : 140} fontWeight="900" textAnchor="middle" fill={numberFill(seen.n)}>
            {String(seen.n)}
          </SvgText>
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

export function NumberBadge({ n, size }: { n: number; size: number }) {
  const d = Math.min(56, Math.max(30, size * 0.26));
  return (
    <Animated.View entering={ZoomIn.springify().damping(8)} pointerEvents="none" style={[styles.badge, { width: d, height: d, borderRadius: d / 2, backgroundColor: numberFill(n), right: size * 0.02, top: -d * 0.2 }]}>
      <Svg width={d} height={d} viewBox="0 0 40 40">
        <SvgText x={20} y={29} fontSize={26} fontWeight="900" textAnchor="middle" fill={TONE.ink} stroke={TONE.ink} strokeWidth={7} strokeLinejoin="round">
          {String(n)}
        </SvgText>
        <SvgText x={20} y={29} fontSize={26} fontWeight="900" textAnchor="middle" fill="#FFFFFF">
          {String(n)}
        </SvgText>
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  veil: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(255,248,236,0.9)' },
  wrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: TONE.ink },
});

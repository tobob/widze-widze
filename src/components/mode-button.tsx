/** One play mode in the strip under the scene: a pastel chip with a small colourful drawing, no text to read.
 * The chosen one is bigger, ringed and breathes slowly. */
import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { SHADOW, TONE } from '@/constants/ui';
import type { Mode } from '@/game/types';

const I = TONE.ink;
const st = { stroke: I, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function Glyph({ mode }: { mode: Mode }) {
  switch (mode) {
    case 'spy':
      return (
        <G>
          <Path d="M29 29 L40 40" {...st} strokeWidth={5} stroke="#9A6B4A" />
          <Circle cx={21} cy={21} r={12} fill="#FFFFFF" fillOpacity={0.85} {...st} />
          <Path d="M15 17 A7 7 0 0 1 21 13" fill="none" stroke={TONE.sky} strokeWidth={2.6} strokeLinecap="round" />
          <Path d="M38 8 L39.4 11.6 L43 13 L39.4 14.4 L38 18 L36.6 14.4 L33 13 L36.6 11.6 Z" fill={TONE.sun} stroke={I} strokeWidth={1.4} strokeLinejoin="round" />
        </G>
      );
    case 'where':
      return (
        <G>
          <Ellipse cx={24} cy={41} rx={9} ry={3} fill={I} fillOpacity={0.18} />
          <Path d="M24 40 C15 29 12 24 12 18 A12 12 0 0 1 36 18 C36 24 33 29 24 40 Z" fill={TONE.berry} {...st} />
          <Circle cx={24} cy={18} r={4.6} fill="#FFFFFF" {...st} strokeWidth={2} />
        </G>
      );
    case 'count':
      return (
        <G>
          <Circle cx={11} cy={34} r={5.5} fill={TONE.rose} {...st} />
          <Circle cx={24} cy={26} r={5.5} fill={TONE.sun} {...st} />
          <Circle cx={37} cy={18} r={5.5} fill={TONE.leaf} {...st} />
          <Path d="M8 41 H40" fill="none" {...st} strokeWidth={2} />
        </G>
      );
    case 'hidden':
      return (
        <G>
          <Circle cx={19} cy={19} r={3.2} fill="#FFFFFF" {...st} strokeWidth={2} />
          <Circle cx={29} cy={19} r={3.2} fill="#FFFFFF" {...st} strokeWidth={2} />
          <Circle cx={19.6} cy={19.4} r={1.3} fill={I} />
          <Circle cx={29.6} cy={19.4} r={1.3} fill={I} />
          <Path d="M5 41 C4 31 12 26 18 28 C20 22 28 22 30 28 C36 26 44 31 43 41 Z" fill="#7FC88C" {...st} />
          <Circle cx={15} cy={35} r={1.8} fill={TONE.berry} />
          <Circle cx={32} cy={33} r={1.8} fill={TONE.berry} />
        </G>
      );
    case 'swap':
      return (
        <G>
          <Rect x={4} y={8} width={24} height={17} rx={8} fill={TONE.skySoft} {...st} />
          <Path d="M10 25 L8 32 L16 25" fill={TONE.skySoft} {...st} />
          <Rect x={20} y={20} width={24} height={17} rx={8} fill={TONE.sunSoft} {...st} />
          <Path d="M38 37 L40 43 L32 37" fill={TONE.sunSoft} {...st} />
          <Path d="M13 16.5 H19 M27 28.5 H37" fill="none" {...st} strokeWidth={2.2} />
        </G>
      );
  }
}

const TINT: Record<Mode, string> = { spy: TONE.skyTint, where: TONE.roseTint, count: TONE.sunTint, hidden: TONE.leafTint, swap: TONE.plumTint };

export function ModeButton({ mode, selected, label, onPress, size = 76 }: { mode: Mode; selected: boolean; label: string; onPress: () => void; size?: number }) {
  const grow = useSharedValue(selected ? 1 : 0);
  const breath = useSharedValue(0);
  useEffect(() => {
    grow.set(withSpring(selected ? 1 : 0, { damping: 12, stiffness: 150, reduceMotion: ReduceMotion.System }));
    breath.set(selected ? withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System }), -1, true) : withTiming(0, { duration: 250 }));
  }, [selected, grow, breath]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -grow.value * 6 }, { scale: 1 + grow.value * 0.16 + breath.value * 0.04 }] }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} hitSlop={6}>
      <Animated.View style={[styles.chip, { width: size, height: size, borderRadius: size * 0.34, backgroundColor: TINT[mode] }, selected && styles.on, style]}>
        <Svg width={size * 0.66} height={size * 0.66} viewBox="0 0 48 48">
          <Glyph mode={mode} />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { width: 76, height: 76, borderRadius: 26, alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW.soft, borderWidth: 2, borderColor: 'rgba(255,255,255,0.9)' },
  on: { borderColor: TONE.sun, boxShadow: SHADOW.lifted },
});

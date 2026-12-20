/**
 * A Pastelki picture whose parts live: the body breathes (a slight stretch from the feet), the head rides the breath
 * and tilts a hair, the tail and arms sway on their own slower rhythm. Layers come from `partsOf` (art/parted.ts);
 * `breath` and `sway` are 0..1 shared values that ping-pong (see ItemView), so every move is far below 2 Hz.
 */
import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { PaddedSvg } from '@/art/art';
import type { Layer } from '@/art/parted';

function LayerView({ layer, size, breath, sway }: { layer: Layer; size: number; breath: SharedValue<number>; sway: SharedValue<number> }) {
  const px = `${layer.pivot.x}%` as const;
  const py = `${layer.pivot.y}%` as const;
  const style = useAnimatedStyle(() => {
    const b = breath.get();
    const s = sway.get();
    switch (layer.kind) {
      case 'head':
        return { transform: [{ translateY: -b * size * 0.006 }, { rotate: `${(s - 0.5) * 3}deg` }], transformOrigin: '50% 80%' };
      case 'tail':
        return { transform: [{ rotate: `${(s - 0.5) * 9}deg` }], transformOrigin: `${px} ${py}` };
      case 'arm':
        return { transform: [{ rotate: `${(s - 0.5) * 6}deg` }], transformOrigin: `${px} ${py}` };
      default:
        return {};
    }
  });
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <PaddedSvg xml={layer.xml} size={size} />
    </Animated.View>
  );
}

export const BreathingArt = memo(function BreathingArt({ layers, size, breath, sway }: { layers: Layer[]; size: number; breath: SharedValue<number>; sway: SharedValue<number> }) {
  // the whole animal breathes (stretch from the feet) and every part rides that, so nothing can come loose;
  // head, tail and arms only add their own small move on top
  const whole = useAnimatedStyle(() => ({ transform: [{ scaleY: 1 + breath.get() * 0.018 }, { scaleX: 1 - breath.get() * 0.006 }], transformOrigin: '50% 92%' }));
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, whole]}>
      {layers.map((l, i) => (
        <LayerView key={i} layer={l} size={size} breath={breath} sway={sway} />
      ))}
    </Animated.View>
  );
});

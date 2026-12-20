/** Soft scene backdrop drawn with Skia: sky gradient, two hills, ground. Fills its parent, never animates. */
import { Canvas, Circle, LinearGradient, Oval, Rect, vec } from '@shopify/react-native-skia';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Scene } from '@/game/types';

export function Backdrop({ palette }: { palette: Scene['palette'] }) {
  const [{ w, h }, setSize] = useState({ w: 0, h: 0 });
  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {w > 0 ? (
        <Canvas style={StyleSheet.absoluteFill}>
          <Rect x={0} y={0} width={w} height={h}>
            <LinearGradient start={vec(0, 0)} end={vec(0, h * 0.6)} colors={[palette.skyTop, palette.skyBottom]} />
          </Rect>
          <Oval x={-w * 0.3} y={h * 0.34} width={w * 1.1} height={h * 0.5} color={palette.hillFar} />
          <Oval x={w * 0.25} y={h * 0.42} width={w * 1.2} height={h * 0.55} color={palette.hillNear} />
          <Rect x={0} y={h * 0.72} width={w} height={h * 0.28} color={palette.ground} />
          <Circle cx={w * 0.5} cy={h * 0.74} r={0} color={palette.ground} />
        </Canvas>
      ) : null}
    </View>
  );
}

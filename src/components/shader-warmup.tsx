/** Draws each Skia shader once on a tiny canvas while the splash is still up, so the first scene does not stutter compiling them. */
import { Canvas, Rect, Shader, vec } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';

import { CAUSTICS, CLOUDS } from '@/components/backdrop';

export function ShaderWarmup() {
  return (
    <Canvas style={styles.tiny} pointerEvents="none">
      {CLOUDS ? (
        <Rect x={0} y={0} width={2} height={2}>
          <Shader source={CLOUDS} uniforms={{ t: 0, res: vec(2, 2), shade: [1, 1, 1] }} />
        </Rect>
      ) : null}
      {CAUSTICS ? (
        <Rect x={0} y={0} width={2} height={2}>
          <Shader source={CAUSTICS} uniforms={{ t: 0, res: vec(2, 2) }} />
        </Rect>
      ) : null}
    </Canvas>
  );
}

const styles = StyleSheet.create({ tiny: { position: 'absolute', left: 0, top: 0, width: 2, height: 2, opacity: 0.01 } });

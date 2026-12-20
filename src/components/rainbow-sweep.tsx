/**
 * Rainbow mist: a transition, not a decoration (Bob 2026-12-20). A drifting fog in pastel rainbow colours rolls over
 * the whole screen from left to right, covers it for a moment (this is when somebody slips behind a bush) and rolls
 * away. One SkSL shader (Skia): fractal noise bends the veil's edge and the hue, so it reads as living mist with
 * curls, not as stripes. ~2.6 s, one slow pass, never flashing. MIST_COVER_MS is when the veil is thickest, so the
 * scene changes behind it. Play again with a new `k`. If the shader cannot compile, a plain gradient veil is used.
 */
import { BlurMask, Canvas, Fill, LinearGradient, Rect, Shader, Skia, vec } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { Easing, ReduceMotion, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

export const MIST_MS = 2600;
/** the veil is thickest at this point of the pass */
export const MIST_COVER_MS = 1250;

const SRC = Skia.RuntimeEffect.Make(`
uniform float2 size;
uniform float t;

float hash(float2 p) { return fract(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float noise(float2 p) {
  float2 i = floor(p); float2 f = fract(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + float2(1, 0)), u.x), mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + float2(1.7, 9.2); a *= 0.5; }
  return v;
}
half3 pastel(float h) {
  // seven soft colours cycling: red, peach, yellow, mint, sky, lilac, pink
  float x = fract(h) * 7.0;
  half3 c0 = half3(0.95, 0.55, 0.51);
  half3 c1 = half3(0.98, 0.71, 0.54);
  half3 c2 = half3(0.98, 0.88, 0.54);
  half3 c3 = half3(0.65, 0.87, 0.66);
  half3 c4 = half3(0.61, 0.78, 0.94);
  half3 c5 = half3(0.73, 0.64, 0.90);
  half3 c6 = half3(0.95, 0.61, 0.72);
  float f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  if (x < 1.0) return mix(c0, c1, f);
  if (x < 2.0) return mix(c1, c2, f);
  if (x < 3.0) return mix(c2, c3, f);
  if (x < 4.0) return mix(c3, c4, f);
  if (x < 5.0) return mix(c4, c5, f);
  if (x < 6.0) return mix(c5, c6, f);
  return mix(c6, c0, f);
}
half4 main(float2 xy) {
  float2 uv = xy / size;
  float asp = size.x / size.y;
  float2 q = float2(uv.x * asp, uv.y) * 2.2;
  float n = fbm(q + float2(-t * 1.6, t * 0.4));
  float n2 = fbm(q * 1.7 + float2(t * 0.8, 3.0));
  // the front of the fog travels from far left to far right; its edge is bent by the noise
  float front = -0.65 + t * 2.3;
  float d = uv.x - front + (n - 0.5) * 0.7;
  float cover = 1.0 - smoothstep(0.55, 1.25, abs(d));
  float hue = uv.x * 0.9 + uv.y * 0.35 + n2 * 0.7 - t * 1.2;
  half3 col = pastel(hue);
  // soft light curls on top of the colour
  col = mix(col, half3(1.0), half(0.25 * n2));
  // swirling ribbons of brighter colour run through the fog
  float rib = 0.5 + 0.5 * sin((uv.y * 7.0 + n2 * 5.0 + uv.x * 3.0 - t * 9.0));
  col = mix(col, pastel(hue + 0.18) * half(1.08), half(0.35 * rib));
  // glints: sparse little stars that twinkle slowly
  float g = hash(floor(q * 9.0));
  float tw = 0.5 + 0.5 * sin(t * 12.0 + g * 40.0);
  float star = step(0.985, g) * tw * (1.0 - smoothstep(0.0, 0.2, length(fract(q * 9.0) - 0.5)));
  col = mix(col, half3(1.0), half(star * cover));
  // dense in the middle: at the peak almost nothing of the scene shows through
  float core = 1.0 - smoothstep(0.0, 0.95, abs(d));
  float a = clamp(cover * (0.62 + 0.4 * n) + core * 0.55, 0.0, 1.0) * 0.99;
  return half4(col * half(a), half(a));
}
`);

export function RainbowMist({ k }: { k: number }) {
  const { width: w, height: h } = useWindowDimensions();
  const p = useSharedValue(1);
  useEffect(() => {
    if (!k) return;
    p.set(0);
    p.set(withTiming(1, { duration: MIST_MS, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System }));
  }, [k, p]);
  const uniforms = useDerivedValue(() => ({ size: vec(w, h), t: p.value }));
  const opacity = useDerivedValue(() => (p.value <= 0 || p.value >= 1 ? 0 : 1));
  const fallbackOpacity = useDerivedValue(() => Math.sin(Math.PI * p.value) * 0.8);
  if (!SRC) {
    // fallback: a plain soft rainbow veil
    return (
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Rect x={0} y={0} width={w} height={h} opacity={fallbackOpacity}>
          <LinearGradient start={vec(0, 0)} end={vec(w, 0)} colors={['#F28B82CC', '#FBE08ACC', '#A5DDA8CC', '#9CC8F0CC', '#F29BB8CC']} />
          <BlurMask blur={h * 0.05} style="normal" />
        </Rect>
      </Canvas>
    );
  }
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none" opaque={false}>
      <Fill opacity={opacity}>
        <Shader source={SRC} uniforms={uniforms} />
      </Fill>
    </Canvas>
  );
}

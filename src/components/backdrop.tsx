/**
 * Scene backdrop drawn with Skia: sky, a soft sun glow, three layered rolling hills with a lighter rim, slow drifting
 * clouds, and a meadow with grass tufts and tiny flowers. The only motion is the clouds (a drift of ~2 minutes across),
 * far below the 2 Hz limit. Fills its parent.
 */
import {
  Canvas,
  Circle,
  Fill,
  Group,
  Image,
  LinearGradient,
  Oval,
  Path,
  RadialGradient,
  Rect,
  Shader,
  Skia,
  useClock,
  useTexture,
  vec,
} from '@shopify/react-native-skia';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Easing, ReduceMotion, useDerivedValue, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';

import { DEPTH, TILT_MARGIN, tiltShift, type Depth, type Tilt } from '@/hooks/use-tilt';

import { isDark, isGrey } from '@/game/colour';
import { useQuality } from '@/perf';
import type { Scene } from '@/game/types';

/** A smooth hill line across the width (sine-ish, cubic segments) closed down to the bottom. */
function hillPath(w: number, h: number, y: number, amp: number, phase: number) {
  const p = Skia.PathBuilder.Make();
  const n = 5;
  const m = TILT_MARGIN;
  const span = w + 2 * m;
  p.moveTo(-m, y + Math.sin(phase) * amp);
  for (let i = 0; i < n; i++) {
    const x0 = -m + (i / n) * span;
    const x1 = -m + ((i + 1) / n) * span;
    const y1 = y + Math.sin(phase + (i + 1) * 1.7) * amp;
    const y0 = y + Math.sin(phase + i * 1.7) * amp;
    p.cubicTo(x0 + (x1 - x0) * 0.5, y0, x0 + (x1 - x0) * 0.5, y1, x1, y1);
  }
  p.lineTo(w + m, h + m);
  p.lineTo(-m, h + m);
  p.close();
  return p.build();
}

/** Deterministic pseudo random, so the meadow looks the same every time. */
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const FLOWERS = ['#FFFFFF', '#F9C79A', '#F29BB8', '#FBE59E', '#C9B2E8'];

/** A group of Skia shapes that slides with the tilt (its depth decides how much and which way). */
function Layer({ tilt, depth, children }: { tilt: SharedValue<Tilt>; depth: Depth; children: React.ReactNode }) {
  const transform = useDerivedValue(() => {
    const o = tiltShift(tilt.get(), depth);
    return [{ translateX: o.x }, { translateY: o.y }];
  });
  return <Group transform={transform}>{children}</Group>;
}

export const CLOUDS = Skia.RuntimeEffect.Make(`
uniform float t;
uniform float2 res;
uniform float3 shade;
float h21(float2 p) { return fract(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float vn(float2 p) {
  float2 i = floor(p); float2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + float2(1, 0)), f.x), mix(h21(i + float2(0, 1)), h21(i + float2(1, 1)), f.x), f.y);
}
float fbm(float2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vn(p); p = p * 2.03 + float2(13.7, 4.1); a *= 0.5; }
  return v;
}
// puffy cumulus: fbm density squashed into flat-bottomed banks, lit from the upper right
float dens(float2 uv) {
  float band = smoothstep(0.05, 0.3, uv.y) * (1.0 - smoothstep(0.45, 0.8, uv.y));
  float n = fbm(float2(uv.x * 3.0 + t * 0.012, uv.y * 3.6));
  return smoothstep(0.61, 0.66, n + band * 0.3 - 0.12);
}
half4 main(float2 p) {
  float2 uv = float2(p.x / res.x, p.y / res.y);
  float d = dens(uv);
  float lit = dens(uv + float2(0.012, -0.03));          // density towards the sun
  float edge = clamp((d - lit) * 5.0 + 0.5, 0.0, 1.0);  // 1 = lit rim, 0 = shaded side
  float3 col = mix(shade, float3(1.0), edge * 0.8 + 0.2 * (1.0 - uv.y));
  float a = d * 0.92;
  return half4(half3(col * a), half(a));
}`);

/**
 * Cloud banks from an fbm shader (soft, puffy, lit from the sun). The shader is expensive (two 4-octave fbm per pixel), so it
 * runs ONCE into a half-resolution texture; the slow drift (a few percent of the width over ~50 s, back and forth) is just
 * the image sliding. On a Galaxy Tab S6 Lite this took the home screen from ~14 fps towards 60.
 */
function CloudBank({ w, h }: { w: number; h: number; t?: SharedValue<number> }) {
  const ch = h * 0.5;
  const range = w * 0.16;
  const cw = w + 2 * TILT_MARGIN + range;
  const tw = Math.round(cw / 2);
  const th = Math.round(ch / 2);
  const drift = useSharedValue(0);
  useEffect(() => {
    drift.set(withRepeat(withTiming(-range, { duration: 50000, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System }), -1, true));
  }, [drift, range]);
  const transform = useDerivedValue(() => [{ translateX: drift.get() }]);
  const baked = useTexture(
    CLOUDS ? (
      <Rect x={0} y={0} width={tw} height={th}>
        <Shader source={CLOUDS} uniforms={{ t: 40, res: vec(tw / (cw / w), th), shade: [0.85, 0.89, 0.98] }} />
      </Rect>
    ) : (
      <Group />
    ),
    { width: tw, height: th },
  );
  if (!CLOUDS) return null;
  return (
    <Group transform={transform}>
      <Image image={baked} x={-TILT_MARGIN} y={0} width={cw} height={ch} fit="fill" />
    </Group>
  );
}

export const CAUSTICS = Skia.RuntimeEffect.Make(`
uniform float t;
uniform float2 res;
half4 main(float2 p) {
  float2 q = p / res.y * 5.0;
  float v = 0.0;
  for (int i = 0; i < 3; i++) {
    float f = float(i) + 1.0;
    q += float2(sin(q.y * 0.9 * f + t * 0.35 * f), cos(q.x * 0.9 * f - t * 0.3 * f)) * 0.55 / f;
    v += abs(sin(q.x * 1.3) + sin(q.y * 1.1)) / f;
  }
  float c = pow(clamp(1.0 - v * 0.55, 0.0, 1.0), 3.0);
  float fade = 1.0 - p.y / res.y * 0.6;
  return half4(1.0, 1.0, 1.0, 1.0) * half(c * 0.32 * fade);
}`);

/** Underwater light: soft caustic ripples that drift very slowly (time runs at ~0.05 Hz of the pattern). */
function Caustics({ w, h }: { w: number; h: number }) {
  const clock = useClock();
  const uniforms = useDerivedValue(() => ({
    t: clock.get() / 1000,
    res: vec(w, h),
  }));
  if (!CAUSTICS) return null;
  return (
    <Fill>
      <Shader source={CAUSTICS} uniforms={uniforms} />
    </Fill>
  );
}

/** Soft sun rays: a fan of long pale wedges from the sun that sways a few degrees about once a minute (0.02 Hz). */
function SunRays({ w, h, t }: { w: number; h: number; t: SharedValue<number> }) {
  const cx = w * 0.82;
  const cy = h * 0.1;
  const rays = useMemo(() => {
    const b = Skia.PathBuilder.Make();
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = 1.05 + (i / (n - 1)) * 1.25 + (i % 2) * 0.04;
      const wide = 0.05 + (i % 3) * 0.015;
      const len = h * 1.1;
      b.moveTo(cx, cy)
        .lineTo(cx + Math.cos(a - wide) * len, cy + Math.sin(a - wide) * len)
        .lineTo(cx + Math.cos(a + wide) * len, cy + Math.sin(a + wide) * len)
        .close();
    }
    return b.build();
  }, [cx, cy, h]);
  const transform = useDerivedValue(() => [{ rotate: Math.sin(t.get() * Math.PI * 2 * 2) * 0.05 }]);
  return (
    <Group transform={transform} origin={{ x: cx, y: cy }}>
      <Path path={rays}>
        <LinearGradient start={vec(cx, cy)} end={vec(cx - w * 0.2, cy + h * 0.9)} colors={['rgba(255,244,204,0.34)', 'rgba(255,244,204,0)']} />
      </Path>
    </Group>
  );
}

/** A child's room: striped wallpaper with dots, a window with a bit of sky, a baseboard, wooden floor planks and a round rug. */
function RoomBackdrop({ palette, tilt, ground }: { palette: Scene['palette']; tilt: SharedValue<Tilt>; ground?: GroundRect }) {
  const [{ w, h }, setSize] = useState({ w: 0, h: 0 });
  // with a board rect the floor line sits at .30 of the board (old .42-1.0 of the screen -> .30-1.0 of the board)
  const RY = (f: number) => (ground ? ground.top + ground.height * (0.3 + (f - 0.42) * 1.207) : h * f);
  const floorY = RY(0.42);
  const stripes = useMemo(() => {
    const b = Skia.PathBuilder.Make();
    const n = 9;
    for (let i = 0; i < n; i += 2) b.addRect({ x: (i / n) * w, y: 0, width: w / n, height: floorY });
    return b.build();
  }, [w, floorY]);
  const planks = useMemo(() => {
    const b = Skia.PathBuilder.Make();
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      const y = floorY + (h - floorY) * t * t;
      b.moveTo(0, y).lineTo(w, y);
    }
    for (let i = -6; i <= 14; i++) {
      const x0 = (i / 8) * w;
      b.moveTo(w / 2 + (x0 - w / 2) * 0.55, floorY).lineTo(x0, h);
    }
    return b.build();
  }, [w, h, floorY]);
  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={(e) =>
        setSize({
          w: e.nativeEvent.layout.width,
          h: e.nativeEvent.layout.height,
        })
      }
    >
      {w > 0 ? (
        <Canvas style={StyleSheet.absoluteFill}>
          <Layer tilt={tilt} depth={DEPTH.sky}>
            <Rect x={-TILT_MARGIN} y={-TILT_MARGIN} width={w + 2 * TILT_MARGIN} height={floorY + TILT_MARGIN}>
              <LinearGradient start={vec(0, 0)} end={vec(0, floorY)} colors={[palette.skyTop, palette.skyBottom]} />
            </Rect>
            <Path path={stripes} color="rgba(255,255,255,0.45)" />
            {Array.from({ length: 24 }, (_, i) => (
              <Circle
                key={i}
                cx={((i % 6) + (Math.floor(i / 6) % 2) * 0.5 + 0.4) * (w / 6)}
                cy={floorY * (0.14 + Math.floor(i / 6) * 0.24)}
                r={5}
                color="rgba(244,168,196,0.55)"
              />
            ))}
          </Layer>
          <Rect x={0} y={floorY - 10} width={w} height={22} color="#FFFFFF" />
          <Rect x={0} y={floorY + 10} width={w} height={h - floorY - 10}>
            <LinearGradient start={vec(0, floorY)} end={vec(0, h)} colors={['#F3CB93', '#E8B677']} />
          </Rect>
          <Path path={planks} style="stroke" strokeWidth={2} color="rgba(150,96,52,0.3)" />
          <Rect x={0} y={floorY - 10} width={w} height={4} color="rgba(0,0,0,0.06)" />
          <Oval x={w * 0.06} y={RY(0.6)} width={w * 0.88} height={RY(0.94) - RY(0.6)}>
            <LinearGradient start={vec(0, RY(0.6))} end={vec(0, RY(0.94))} colors={['#B9DDF3', '#9CCBEA']} />
          </Oval>
          <Oval x={w * 0.12} y={RY(0.64)} width={w * 0.76} height={RY(0.9) - RY(0.64)} color="#FFFFFF" style="stroke" strokeWidth={5} />
          <Oval x={w * 0.18} y={RY(0.68)} width={w * 0.64} height={RY(0.86) - RY(0.68)} color="#F6B8CB" style="stroke" strokeWidth={4} />
        </Canvas>
      ) : null}
    </View>
  );
}

/** The scene board's rectangle (px, in the backdrop's own coordinates): when given, hills and meadow follow it, so
 *  things standing on the ground stand on it at any screen shape. Without it the hills sit at fixed screen fractions. */
export type GroundRect = { top: number; height: number };

export function Backdrop({ palette, tilt, ground }: { palette: Scene['palette']; tilt: SharedValue<Tilt>; ground?: GroundRect }) {
  if (palette.room) return <RoomBackdrop palette={palette} tilt={tilt} ground={ground} />;
  return <OutdoorBackdrop palette={palette} tilt={tilt} ground={ground} />;
}

function OutdoorBackdrop({ palette, tilt, ground }: { palette: Scene['palette']; tilt: SharedValue<Tilt>; ground?: GroundRect }) {
  const [{ w, h }, setSize] = useState({ w: 0, h: 0 });
  const drift = useSharedValue(0);
  // lite: flat sky and hills only (no rays, clouds or water light)
  const lite = useQuality() === 'lite';
  useEffect(() => {
    if (lite) return;
    drift.set(
      withRepeat(
        withTiming(1, {
          duration: 140000,
          easing: Easing.linear,
          reduceMotion: ReduceMotion.System,
        }),
        -1,
        false,
      ),
    );
  }, [drift, lite]);

  const gTop = ground?.top;
  const gH = ground?.height;
  // maps an old "fraction of the screen height" of the ground area to px: with a board rect the old range .46-.72 becomes .32-.75 of the board
  const Y = useCallback((f: number) => (gTop !== undefined && gH !== undefined ? gTop + gH * (0.32 + (f - 0.46) * 1.654) : h * f), [gTop, gH, h]);

  const shapes = useMemo(() => {
    if (!w) return null;
    const tufts = Skia.PathBuilder.Make();
    const flowers: { x: number; y: number; c: string; r: number }[] = [];
    for (let i = 0; i < 46; i++) {
      const x = rnd(i + 1) * w;
      const y = Y(0.74 + rnd(i + 90) * 0.25);
      const s = 5 + rnd(i + 200) * 5;
      tufts.moveTo(x - s, y);
      tufts.quadTo(x - s * 0.4, y - s * 1.6, x - s * 0.2, y);
      tufts.moveTo(x, y);
      tufts.quadTo(x, y - s * 2.1, x + s * 0.4, y);
      tufts.moveTo(x + s * 0.4, y);
      tufts.quadTo(x + s * 0.9, y - s * 1.5, x + s * 1.2, y);
    }
    for (let i = 0; i < 16; i++)
      flowers.push({
        x: rnd(i + 300) * w,
        y: Y(0.76 + rnd(i + 400) * 0.22),
        c: FLOWERS[i % FLOWERS.length],
        r: 3 + rnd(i + 500) * 2.5,
      });
    return {
      far: hillPath(w, h, Y(0.46), h * 0.02, 0.4),
      mid: hillPath(w, h, Y(0.55), h * 0.025, 2.1),
      near: hillPath(w, h, Y(0.66), h * 0.03, 4.0),
      tufts: tufts.build(),
      flowers,
    };
  }, [w, h, Y]);

  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={(e) =>
        setSize({
          w: e.nativeEvent.layout.width,
          h: e.nativeEvent.layout.height,
        })
      }
    >
      {w > 0 && shapes ? (
        <Canvas style={StyleSheet.absoluteFill}>
          <Layer tilt={tilt} depth={DEPTH.sky}>
            <Rect x={-TILT_MARGIN} y={-TILT_MARGIN} width={w + 2 * TILT_MARGIN} height={h + TILT_MARGIN}>
              <LinearGradient start={vec(0, 0)} end={vec(0, h * 0.62)} colors={[palette.skyTop, palette.skyBottom]} />
            </Rect>
            <Circle cx={w * 0.82} cy={h * 0.1} r={w * 0.55}>
              <RadialGradient c={vec(w * 0.82, h * 0.1)} r={w * 0.55} colors={['rgba(255,244,204,0.75)', 'rgba(255,244,204,0)']} />
            </Circle>
          </Layer>
          {lite || isGrey(palette.skyTop) || isDark(palette.skyTop) || palette.water ? null : (
            <Layer tilt={tilt} depth={DEPTH.sky}>
              <SunRays w={w} h={h} t={drift} />
            </Layer>
          )}
          {lite || palette.water || isDark(palette.skyTop) ? null : (
            <Layer tilt={tilt} depth={DEPTH.farClouds}>
              <CloudBank w={w} h={h} />
            </Layer>
          )}
          <Layer tilt={tilt} depth={DEPTH.farHill}>
            <Path path={shapes.far} color={palette.hillFar} />
          </Layer>
          <Layer tilt={tilt} depth={DEPTH.midHill}>
            <Path path={shapes.mid}>
              <LinearGradient start={vec(0, Y(0.5))} end={vec(0, Y(0.75))} colors={[palette.hillFar, palette.hillNear]} />
            </Path>
          </Layer>
          <Layer tilt={tilt} depth={DEPTH.nearHill}>
            <Path path={shapes.near}>
              <LinearGradient start={vec(0, Y(0.6))} end={vec(0, Y(0.85))} colors={[palette.hillNear, palette.ground]} />
            </Path>
          </Layer>
          <Layer tilt={tilt} depth={DEPTH.meadow}>
            <Rect x={-TILT_MARGIN} y={Y(0.72)} width={w + 2 * TILT_MARGIN} height={Math.max(h, Y(1)) - Y(0.72) + TILT_MARGIN}>
              <LinearGradient start={vec(0, Y(0.72))} end={vec(0, Math.max(h, Y(1)))} colors={[palette.ground, palette.hillNear]} />
            </Rect>
            {palette.bare ? null : <Path path={shapes.tufts} style="stroke" strokeWidth={2.4} strokeCap="round" color="rgba(54,120,66,0.45)" />}
            {(palette.bare ? [] : shapes.flowers).map((f, i) => (
              <Group key={i}>
                <Circle cx={f.x} cy={f.y} r={f.r} color={f.c} />
                <Circle cx={f.x} cy={f.y} r={f.r * 0.4} color="#F6C945" />
              </Group>
            ))}
          </Layer>
          {palette.water && !lite ? <Caustics w={w} h={h} /> : null}
        </Canvas>
      ) : null}
    </View>
  );
}

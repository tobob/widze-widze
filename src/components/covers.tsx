/**
 * Hiding places for hide and seek (Skia, Pastelki look: thick ink outline, flat pastel fills). One is picked per round,
 * so the child sees a bush, a rock, a wooden crate, a log, a blanket or a cardboard box, depending on the scene.
 * Each grows in with a spring and fades when the hider is found. Positioned by the parent over the lower part of the
 * item; never catches touches.
 */
import { Canvas, Circle, Group, Oval, Path, RoundedRect, Skia, type SkPath } from '@shopify/react-native-skia';
import { memo, useMemo } from 'react';
import Animated, { FadeOut, ZoomIn } from 'react-native-reanimated';

import { TONE } from '@/constants/ui';

export type CoverKind = 'bush' | 'rock' | 'crate' | 'log' | 'blanket' | 'box' | 'bag' | 'puff';
export const OUTDOOR_COVERS: CoverKind[] = ['bush', 'rock', 'crate', 'log', 'puff', 'bag'];
export const ROOM_COVERS: CoverKind[] = ['blanket', 'box', 'bag', 'crate', 'puff'];

const INK = TONE.ink;
const PAD = 0.15;
const rnd = (i: number) => {
  const x = Math.sin(i * 78.233 + 4.1) * 43758.5453;
  return x - Math.floor(x);
};

function Shadow({ w, h }: { w: number; h: number }) {
  return <Oval x={w * 0.02} y={h * 0.8} width={w * 0.96} height={h * 0.17} color="rgba(60,60,80,0.2)" />;
}
const Outlined = ({ path, color, sw = 4 }: { path: SkPath; color: string; sw?: number }) => (
  <>
    <Path path={path} color={color} />
    <Path path={path} color={INK} style="stroke" strokeWidth={sw} strokeJoin="round" />
  </>
);

function Bush({ w, h }: { w: number; h: number }) {
  const blobs = useMemo(() => {
    const out: { x: number; y: number; r: number; c: string }[] = [];
    const cols = ['#78C285', '#8CCF97', '#A3DBAA'];
    // a row of big round lumps along the base, a second smaller row on top, then small ones: a mound, not a ball
    [0.2, 0.38, 0.56, 0.74].forEach((x, i) => out.push({ x, y: 0.62, r: 0.2 + rnd(i) * 0.03, c: cols[0] }));
    [0.3, 0.5, 0.68].forEach((x, i) => out.push({ x, y: 0.42 + rnd(i + 9) * 0.04, r: 0.19, c: cols[1] }));
    [0.4, 0.58].forEach((x, i) => out.push({ x, y: 0.26 + rnd(i + 5) * 0.03, r: 0.14, c: cols[2] }));
    return out;
  }, []);
  return (
    <>
      <Shadow w={w} h={h} />
      {blobs.map((b, i) => (
        <Circle key={`o${i}`} cx={b.x * w} cy={b.y * h} r={b.r * w + 3.5} color={INK} />
      ))}
      <Oval x={w * 0.03} y={h * 0.7} width={w * 0.94} height={h * 0.18} color={INK} />
      {blobs.map((b, i) => (
        <Circle key={`f${i}`} cx={b.x * w} cy={b.y * h} r={b.r * w} color={b.c} />
      ))}
      <Oval x={w * 0.05} y={h * 0.72} width={w * 0.9} height={h * 0.14} color="#78C285" />
      {[[0.3, 0.5], [0.62, 0.62], [0.48, 0.36], [0.2, 0.66], [0.76, 0.5]].map(([x, y], i) => (
        <Group key={i}>
          <Circle cx={x * w} cy={y * h} r={w * 0.036} color={INK} />
          <Circle cx={x * w} cy={y * h} r={w * 0.025} color={i % 2 ? '#F29BB8' : TONE.berry} />
        </Group>
      ))}
    </>
  );
}

function Rock({ w, h }: { w: number; h: number }) {
  const big = useMemo(() => Skia.PathBuilder.Make().moveTo(w * 0.04, h * 0.84).cubicTo(w * 0.0, h * 0.5, w * 0.2, h * 0.2, w * 0.5, h * 0.16).cubicTo(w * 0.82, h * 0.14, w * 1.0, h * 0.5, w * 0.96, h * 0.84).close().build(), [w, h]);
  const small = useMemo(() => Skia.PathBuilder.Make().moveTo(w * 0.62, h * 0.86).cubicTo(w * 0.6, h * 0.66, w * 0.75, h * 0.56, w * 0.88, h * 0.64).cubicTo(w * 1.0, h * 0.72, w * 1.0, h * 0.84, w * 0.98, h * 0.86).close().build(), [w, h]);
  const moss = useMemo(() => Skia.PathBuilder.Make().moveTo(w * 0.22, h * 0.34).cubicTo(w * 0.3, h * 0.2, w * 0.5, h * 0.12, w * 0.62, h * 0.17).cubicTo(w * 0.5, h * 0.24, w * 0.46, h * 0.3, w * 0.4, h * 0.34).cubicTo(w * 0.34, h * 0.3, w * 0.28, h * 0.36, w * 0.22, h * 0.34).close().build(), [w, h]);
  return (
    <>
      <Shadow w={w} h={h} />
      <Outlined path={big} color="#B9B3C4" />
      <Outlined path={small} color="#A29CB0" />
      <Path path={moss} color="#8CCF97" />
      <Oval x={w * 0.14} y={h * 0.4} width={w * 0.16} height={h * 0.1} color="rgba(255,255,255,0.45)" transform={[{ rotate: -0.6 }]} origin={{ x: w * 0.22, y: h * 0.45 }} />
      <Path path={Skia.PathBuilder.Make().moveTo(w * 0.42, h * 0.52).lineTo(w * 0.5, h * 0.64).lineTo(w * 0.46, h * 0.78).build()} style="stroke" strokeWidth={3} strokeCap="round" color="rgba(77,70,90,0.55)" />
    </>
  );
}

function Crate({ w, h }: { w: number; h: number }) {
  const top = h * 0.12;
  const bot = h * 0.86;
  const planks = [0.12 + (0.76 * 1) / 3, 0.12 + (0.76 * 2) / 3];
  return (
    <>
      <Shadow w={w} h={h} />
      <RoundedRect x={w * 0.1} y={top} width={w * 0.8} height={bot - top} r={8} color="#EBBC7C" />
      {planks.map((p, i) => (
        <Path key={i} path={Skia.PathBuilder.Make().moveTo(w * 0.1, h * p).lineTo(w * 0.9, h * p).build()} style="stroke" strokeWidth={3} color="rgba(120,78,40,0.7)" />
      ))}
      <Path path={Skia.PathBuilder.Make().moveTo(w * 0.14, top + 8).lineTo(w * 0.86, bot - 8).moveTo(w * 0.86, top + 8).lineTo(w * 0.14, bot - 8).build()} style="stroke" strokeWidth={9} strokeCap="round" color="#D69E58" />
      <RoundedRect x={w * 0.1} y={top} width={w * 0.8} height={bot - top} r={8} color={INK} style="stroke" strokeWidth={4} />
      {[[0.16, 0.18], [0.84, 0.18], [0.16, 0.8], [0.84, 0.8]].map(([x, y], i) => (
        <Circle key={i} cx={x * w} cy={y * h} r={3.5} color={INK} />
      ))}
    </>
  );
}

function Log({ w, h }: { w: number; h: number }) {
  const y0 = h * 0.28;
  const y1 = h * 0.86;
  return (
    <>
      <Shadow w={w} h={h} />
      <RoundedRect x={w * 0.14} y={y0} width={w * 0.78} height={y1 - y0} r={(y1 - y0) / 2} color="#C58B58" />
      {[0.4, 0.55, 0.7].map((p, i) => (
        <Path key={i} path={Skia.PathBuilder.Make().moveTo(w * p, y0 + 8).lineTo(w * (p + 0.04), y1 - 8).build()} style="stroke" strokeWidth={2.5} strokeCap="round" color="rgba(110,70,40,0.5)" />
      ))}
      <RoundedRect x={w * 0.14} y={y0} width={w * 0.78} height={y1 - y0} r={(y1 - y0) / 2} color={INK} style="stroke" strokeWidth={4} />
      <Oval x={w * 0.02} y={y0 - 2} width={w * 0.26} height={y1 - y0 + 4} color={INK} />
      <Oval x={w * 0.04} y={y0 + 2} width={w * 0.22} height={y1 - y0 - 4} color="#F0CC96" />
      <Oval x={w * 0.08} y={y0 + (y1 - y0) * 0.2} width={w * 0.14} height={(y1 - y0) * 0.6} color="#A8703F" style="stroke" strokeWidth={2.5} />
      <Oval x={w * 0.11} y={y0 + (y1 - y0) * 0.36} width={w * 0.08} height={(y1 - y0) * 0.28} color="#C58B58" />
    </>
  );
}

function Blanket({ w, h }: { w: number; h: number }) {
  const path = useMemo(() => {
    const b = Skia.PathBuilder.Make().moveTo(w * 0.04, h * 0.86).cubicTo(w * 0.04, h * 0.4, w * 0.24, h * 0.12, w * 0.5, h * 0.12).cubicTo(w * 0.76, h * 0.12, w * 0.96, h * 0.4, w * 0.96, h * 0.86);
    // scalloped hem
    const n = 6;
    for (let i = 0; i < n; i++) {
      const x1 = w * (0.96 - (0.92 * (i + 1)) / n);
      const xm = w * (0.96 - (0.92 * (i + 0.5)) / n);
      b.quadTo(xm, h * 0.96, x1, h * 0.86);
    }
    return b.close().build();
  }, [w, h]);
  return (
    <>
      <Shadow w={w} h={h} />
      <Outlined path={path} color="#F6B8CB" />
      {[[0.3, 0.4], [0.5, 0.3], [0.7, 0.42], [0.4, 0.62], [0.62, 0.64], [0.2, 0.66], [0.8, 0.68]].map(([x, y], i) => (
        <Circle key={i} cx={x * w} cy={y * h} r={w * 0.035} color="rgba(255,255,255,0.85)" />
      ))}
    </>
  );
}

function Box({ w, h }: { w: number; h: number }) {
  const top = h * 0.2;
  const bot = h * 0.86;
  const flapL = useMemo(() => Skia.PathBuilder.Make().moveTo(w * 0.1, top).lineTo(w * 0.02, h * 0.05).lineTo(w * 0.48, h * 0.1).lineTo(w * 0.5, top).close().build(), [w, h, top]);
  const flapR = useMemo(() => Skia.PathBuilder.Make().moveTo(w * 0.9, top).lineTo(w * 0.98, h * 0.05).lineTo(w * 0.52, h * 0.1).lineTo(w * 0.5, top).close().build(), [w, h, top]);
  return (
    <>
      <Shadow w={w} h={h} />
      <Outlined path={flapL} color="#E8B676" sw={3.5} />
      <Outlined path={flapR} color="#E8B676" sw={3.5} />
      <RoundedRect x={w * 0.1} y={top} width={w * 0.8} height={bot - top} r={6} color="#D9A86C" />
      <RoundedRect x={w * 0.42} y={top} width={w * 0.16} height={(bot - top) * 0.45} r={3} color="#F2D9A0" />
      <RoundedRect x={w * 0.1} y={top} width={w * 0.8} height={bot - top} r={6} color={INK} style="stroke" strokeWidth={4} />
      <Path path={Skia.PathBuilder.Make().moveTo(w * 0.2, h * 0.68).lineTo(w * 0.4, h * 0.68).moveTo(w * 0.2, h * 0.76).lineTo(w * 0.32, h * 0.76).build()} style="stroke" strokeWidth={3} strokeCap="round" color="rgba(110,70,40,0.5)" />
    </>
  );
}

function Bag({ w, h }: { w: number; h: number }) {
  const body = useMemo(() => Skia.PathBuilder.Make().moveTo(w * 0.22, h * 0.26).cubicTo(w * 0.1, h * 0.5, w * 0.02, h * 0.7, w * 0.12, h * 0.86).quadTo(w * 0.5, h * 0.95, w * 0.88, h * 0.86).cubicTo(w * 0.98, h * 0.7, w * 0.9, h * 0.5, w * 0.78, h * 0.26).close().build(), [w, h]);
  const handles = useMemo(() => Skia.PathBuilder.Make().moveTo(w * 0.3, h * 0.28).cubicTo(w * 0.28, h * 0.02, w * 0.46, h * 0.02, w * 0.46, h * 0.26).moveTo(w * 0.54, h * 0.26).cubicTo(w * 0.54, h * 0.02, w * 0.72, h * 0.02, w * 0.7, h * 0.28).build(), [w, h]);
  const creases = useMemo(() => Skia.PathBuilder.Make().moveTo(w * 0.3, h * 0.4).quadTo(w * 0.26, h * 0.6, w * 0.3, h * 0.78).moveTo(w * 0.7, h * 0.4).quadTo(w * 0.76, h * 0.6, w * 0.7, h * 0.78).build(), [w, h]);
  return (
    <>
      <Shadow w={w} h={h} />
      <Path path={handles} style="stroke" strokeWidth={11} strokeCap="round" color={INK} />
      <Path path={handles} style="stroke" strokeWidth={4} strokeCap="round" color="#CFE6F7" />
      <Outlined path={body} color="#DCEBFA" />
      <Path path={creases} style="stroke" strokeWidth={3} strokeCap="round" color="rgba(120,160,200,0.6)" />
      <Path path={Skia.PathBuilder.Make().moveTo(w * 0.5, h * 0.7).cubicTo(w * 0.36, h * 0.6, w * 0.4, h * 0.46, w * 0.5, h * 0.54).cubicTo(w * 0.6, h * 0.46, w * 0.64, h * 0.6, w * 0.5, h * 0.7).close().build()} color="#F29BB8" />
    </>
  );
}

/** a soft smiling cloud puff */
function Puff({ w, h }: { w: number; h: number }) {
  const u = Math.min(w, h * 1.3);
  const lumps: [number, number, number][] = [[0.22, 0.6, 0.19], [0.42, 0.44, 0.23], [0.66, 0.48, 0.21], [0.8, 0.62, 0.16], [0.5, 0.64, 0.21]];
  return (
    <>
      <Shadow w={w} h={h} />
      {lumps.map(([x, y, r], i) => (
        <Circle key={`o${i}`} cx={x * w} cy={y * h} r={r * u + 3.5} color={INK} />
      ))}
      {lumps.map(([x, y, r], i) => (
        <Circle key={`f${i}`} cx={x * w} cy={y * h} r={r * u} color="#F4F8FC" />
      ))}
      <Oval x={w * 0.1} y={h * 0.7} width={w * 0.8} height={h * 0.14} color="#DCE8F4" />
      <Circle cx={w * 0.42} cy={h * 0.6} r={w * 0.022} color={INK} />
      <Circle cx={w * 0.58} cy={h * 0.6} r={w * 0.022} color={INK} />
      <Path path={Skia.PathBuilder.Make().moveTo(w * 0.45, h * 0.66).quadTo(w * 0.5, h * 0.71, w * 0.55, h * 0.66).build()} style="stroke" strokeWidth={3} strokeCap="round" color={INK} />
      <Oval x={w * 0.34} y={h * 0.64} width={w * 0.06} height={h * 0.04} color="rgba(244,163,180,0.7)" />
      <Oval x={w * 0.6} y={h * 0.64} width={w * 0.06} height={h * 0.04} color="rgba(244,163,180,0.7)" />
    </>
  );
}

const DRAW: Record<CoverKind, (p: { w: number; h: number }) => React.ReactElement> = { bush: Bush, rock: Rock, crate: Crate, log: Log, blanket: Blanket, box: Box, bag: Bag, puff: Puff };

export const Cover = memo(function Cover({ kind, width, height }: { kind: CoverKind; width: number; height: number }) {
  const w = width * 1.3;
  const h = height * 0.86;
  const Draw = DRAW[kind];
  return (
    <Animated.View
      pointerEvents="none"
      entering={ZoomIn.springify().damping(13).mass(0.8)}
      exiting={FadeOut.duration(450)}
      style={{ position: 'absolute', left: -(w - width) / 2, bottom: -height * 0.1, width: w, height: h }}
    >
      {/* the canvas is 15 % larger on every side than the drawing, so a stroke, a bump or a flap can never be cut off */}
      <Canvas style={{ position: 'absolute', left: -w * PAD, top: -h * PAD, width: w * (1 + 2 * PAD), height: h * (1 + 2 * PAD) }}>
        <Group transform={[{ translateX: w * PAD }, { translateY: h * PAD }]}>
          <Draw w={w} h={h} />
        </Group>
      </Canvas>
    </Animated.View>
  );
});

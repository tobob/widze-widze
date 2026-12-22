/**
 * Tilt parallax: the screen as a window into the scene (same idea as Dobranoc / Bajki, simplified).
 * Gravity comes from Reanimated's `useAnimatedSensor` (no extra native module), low-passed (~0.6 s) and measured
 * against a slowly re-centring rest pose (~10 s), so any way of holding the phone feels neutral. Simulators have no
 * accelerometer, so there a very slow fake rocking runs instead (so Bob can see the depth). Off with Reduce Motion.
 * `tilt` = { x, y } in -1..1. Layers move by `tiltShift(t, depth)`: far layers slide most, near ones the other way.
 */
import * as Device from 'expo-device';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { SensorType, makeMutable, useAnimatedSensor, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { useQuality } from '@/perf';

export type Tilt = { x: number; y: number };
/** points of travel at full tilt (negative = the other way) */
export type Depth = { x: number; y: number };

/** Only the sky and the far layers drift (Bob 2026-12-20: "I feel like at sea" when the whole ground moved):
 * everything the child touches (hills near the ground, meadow, items) stands still. */
export const DEPTH = {
  sky: { x: 16, y: 6 },
  farClouds: { x: 30, y: 6 },
  farHill: { x: 5, y: 2 },
  midHill: { x: 2, y: 1 },
  nearHill: { x: 0, y: 0 },
  meadow: { x: 0, y: 0 },
  items: { x: 0, y: 0 },
} as const satisfies Record<string, Depth>;
/** how far outside the screen the far layers are drawn, so no edge shows at full tilt */
export const TILT_MARGIN = 40;

const SMOOTH = 0.6;
const RECENTER = 10;
const FULL = 0.09;

const SHARED = makeMutable<Tilt>({ x: 0, y: 0 });
export const sharedTilt = (): SharedValue<Tilt> => SHARED;

export function tiltShift(t: Tilt, d: Depth) {
  'worklet';
  return { x: -t.x * d.x, y: t.y * d.y };
}

type Filter = { fx: number; fy: number; bx: number; by: number; init: number };
function step(f: Filter, gx: number, pitch: number, dt: number): Tilt {
  'worklet';
  let gy = pitch;
  if (f.init) {
    while (gy - f.fy > Math.PI) gy -= 2 * Math.PI;
    while (gy - f.fy < -Math.PI) gy += 2 * Math.PI;
  } else {
    f.fx = f.bx = gx;
    f.fy = f.by = gy;
    f.init = 1;
  }
  const a = 1 - Math.exp(-dt / SMOOTH);
  const b = 1 - Math.exp(-dt / RECENTER);
  f.fx += (gx - f.fx) * a;
  f.fy += (gy - f.fy) * a;
  f.bx += (f.fx - f.bx) * b;
  f.by += (f.fy - f.by) * b;
  const soft = (v: number) => v / Math.sqrt(1 + v * v);
  return { x: soft((f.fx - f.bx) / FULL), y: soft((f.fy - f.by) / FULL) };
}

function RealTilt({ tilt }: { tilt: SharedValue<Tilt> }) {
  const sensor = useAnimatedSensor(SensorType.GRAVITY, { interval: 33 });
  const f = useSharedValue<Filter>({ fx: 0, fy: 0, bx: 0, by: 0, init: 0 });
  useFrameCallback((fr) => {
    const g = sensor.sensor.get();
    const m = Math.hypot(g.x, g.y, g.z);
    if (m < 0.01) return;
    const st = { ...f.get() };
    const next = step(st, g.x / m, Math.atan2(g.y, g.z), Math.min(0.1, (fr.timeSincePreviousFrame ?? 16) / 1000));
    f.set(st);
    // a held-still phone must not redraw the whole Canvas 60 times a second (weak tablets): write only real changes
    const cur = tilt.get();
    if (Math.abs(next.x - cur.x) > 0.004 || Math.abs(next.y - cur.y) > 0.004) tilt.set(next);
  });
  return null;
}

/** simulator only: a hand slowly rocking the phone (about +-12 deg left-right, +-8 deg forward-back) */
function FakeTilt({ tilt }: { tilt: SharedValue<Tilt> }) {
  const f = useSharedValue<Filter>({ fx: 0, fy: 0, bx: 0, by: 0, init: 0 });
  useFrameCallback((fr) => {
    const s = fr.timeSinceFirstFrame / 1000;
    const st = { ...f.get() };
    tilt.set(step(st, 0.21 * Math.sin((2 * Math.PI * s) / 9), 0.14 * Math.sin((2 * Math.PI * s) / 13), Math.min(0.1, (fr.timeSincePreviousFrame ?? 16) / 1000)));
    f.set(st);
  });
  return null;
}

/** mount once per screen that wants depth; returns the shared tilt */
export function useTilt(): { tilt: SharedValue<Tilt>; sensor: React.ReactElement | null } {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  const lite = useQuality() === 'lite';
  const on = !reduced && active && !lite;
  useEffect(() => {
    if (!on) SHARED.set({ x: 0, y: 0 });
  }, [on]);
  const sensor = on ? Device.isDevice ? <RealTilt tilt={SHARED} /> : <FakeTilt tilt={SHARED} /> : null;
  return { tilt: SHARED, sensor };
}

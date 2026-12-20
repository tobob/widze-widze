// Puppet: animate the pk-* parts of a Pastelki SVG (react-native-svg 15.16 + Reanimated 4.7 + RNGH 3.3).
import React, { createContext, useContext, useMemo } from 'react';
import Animated, { makeMutable, useAnimatedProps, useFrameCallback, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming, Easing, ReduceMotion, type SharedValue } from 'react-native-reanimated';
import { G, parse, SvgAst, type JsxAST, type XmlAST } from 'react-native-svg';
import { PART_NAMES, REST, blinkAt, boxOf, partOfId, partXf, pivotFor, xfArray, type Box, type PartName, type PoseInput, type Xf, type XNode } from './rig-core';

const AG = Animated.createAnimatedComponent(G);

export type Rig = { ast: JsxAST; boxes: Partial<Record<PartName, Box>>; pivots: Partial<Record<PartName, [number, number]>> };
type Ctx = { xf: Record<PartName, SharedValue<Xf>>; pivots: Rig['pivots'] };
const RigCtx = createContext<Ctx | null>(null);

/** Wraps one pk-* group in an animated <G>. Rendered in place of the original <g> by the parse middleware. */
function RigPart({ children, ...rest }: { id?: string; children?: React.ReactNode } & Record<string, unknown>) {
  const ctx = useContext(RigCtx);
  const name = partOfId(rest.id);
  const xf = ctx && name ? ctx.xf[name] : null;
  const [px, py] = (ctx && name && ctx.pivots[name]) || [50, 50];
  const animatedProps = useAnimatedProps(() => ({ transform: xfArray(px, py, xf ? xf.get() : REST) }));
  return <AG animatedProps={animatedProps}><G {...rest}>{children}</G></AG>;
}

/** Parse once per drawing (useMemo on the xml string): finds pk-* groups, measures them, swaps their tag for RigPart. */
export function buildRig(xml: string): Rig | null {
  const boxes: Rig['boxes'] = {}; const pivots: Rig['pivots'] = {};
  const ast = parse(xml, (root: XmlAST) => {
    const visit = (n: XmlAST | string) => {
      if (typeof n === 'string') return;
      const name = partOfId(n.props.id);
      if (name && !boxes[name]) {
        const b = boxOf(n as unknown as XNode);
        if (b) { boxes[name] = b; pivots[name] = pivotFor(name, b); n.Tag = RigPart as unknown as typeof n.Tag; }
      }
      n.children.forEach(visit);
    };
    visit(root);
    return root;
  });
  return ast ? { ast, boxes, pivots } : null;
}

export type Puppet = {
  xf: Record<PartName, SharedValue<Xf>>;
  look: SharedValue<{ x: number; y: number; on: boolean }>;
  fx: { wave: SharedValue<number>; nod: SharedValue<number>; wiggle: SharedValue<number>; talk: SharedValue<number>; walk: SharedValue<number>; hop: SharedValue<number> };
};

/** All puppet state lives in shared values: gestures and effects write them, the frame callback composes poses on the UI thread. */
export function usePuppet(): Puppet {
  const xf = useMemo(() => Object.fromEntries(PART_NAMES.map((n) => [n, makeMutable<Xf>(REST)])) as unknown as Record<PartName, SharedValue<Xf>>, []);
  const look = useSharedValue({ x: 0, y: 0, on: false });
  const fx = { wave: useSharedValue(0), nod: useSharedValue(0), wiggle: useSharedValue(0), talk: useSharedValue(0), walk: useSharedValue(0), hop: useSharedValue(0) };
  return useMemo(() => ({ xf, look, fx }), [xf, look]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** One frame callback = the whole character's life: breathing, blink, ear/tail idle, look-at-finger (smoothed), reactions. Paused for Reduce Motion. */
export function useAlive(p: Puppet, rig: Rig | null) {
  const reduce = useReducedMotion();
  const sm = useSharedValue({ x: 0, y: 0 });
  const sides = useMemo(() => Object.fromEntries(PART_NAMES.map((n) => [n, (rig?.pivots[n]?.[0] ?? 50) < 50 ? -1 : 1])) as Record<PartName, number>, [rig]);
  useFrameCallback((fi) => {
    'worklet';
    const t = (fi.timeSinceFirstFrame ?? 0) / 1000;
    const l = p.look.get(); const s = sm.get();
    const nx = s.x + ((l.on ? l.x : 0) - s.x) * 0.12, ny = s.y + ((l.on ? l.y : 0) - s.y) * 0.12; // critically calm easing
    sm.set({ x: nx, y: ny });
    const k: PoseInput = { t, blink: blinkAt(t), lx: nx, ly: ny, wave: p.fx.wave.get(), nod: p.fx.nod.get(), wiggle: p.fx.wiggle.get(), talk: p.fx.talk.get(), walk: p.fx.walk.get() };
    for (const n of PART_NAMES) p.xf[n].set(partXf(n, sides[n], k));
  }, !reduce);
}

/** A reaction = ramp the effect up, hold, ease it back. Overlapping taps just restart it. */
export function play(sv: SharedValue<number>, ms = 1400) {
  'worklet';
  sv.set(withSequence(withTiming(1, { duration: 200, reduceMotion: ReduceMotion.System }), withTiming(1, { duration: ms }), withTiming(0, { duration: 400, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System })));
}
/** Squash and stretch hop for the wrapper: -1 = squash, +1 = stretch in the air. */
export function hop(sv: SharedValue<number>) {
  'worklet';
  sv.set(withSequence(withTiming(-0.8, { duration: 140 }), withSpring(1, { duration: 320, dampingRatio: 0.55, reduceMotion: ReduceMotion.System }), withSpring(0, { duration: 520, dampingRatio: 0.5, reduceMotion: ReduceMotion.System })));
}


/**
 * A living picture: the pk-* parts breathe, blink, wag; `look` glides around slowly so the eyes wander;
 * `poke` (a counter) makes it wiggle and hop once (a tap). No gestures here: the scene owns the touch.
 */
export function LivePuppet({ xml, size, poke, pad = 0.1 }: { xml: string; size: number; poke: number; pad?: number }) {
  const puppet = usePuppet();
  const reduce = useReducedMotion();
  const rig = useMemo(() => buildRig(xml.replace('viewBox="0 0 100 100"', 'viewBox="-10 -10 120 120"')), [xml]);
  useAlive(puppet, rig);
  const ctx = useMemo<Ctx>(() => ({ xf: puppet.xf, pivots: rig?.pivots ?? {} }), [puppet, rig]);
  // the eyes wander slowly (about 0.1 Hz): left, right, a little up, back
  useFrameCallback((fi) => {
    'worklet';
    const t = (fi.timeSinceFirstFrame ?? 0) / 1000;
    puppet.look.set({ x: Math.sin(t * 0.7) * 0.8, y: Math.sin(t * 0.45 + 1) * 0.35, on: true });
  }, !reduce);
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    play(puppet.fx.wiggle, 900);
    play(puppet.fx.nod, 700);
  }, [poke, puppet]);
  if (!rig) return null;
  const full = size * (1 + 2 * pad);
  return (
    <RigCtx.Provider value={ctx}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -size * pad, top: -size * pad, width: full, height: full }}>
        <SvgAst ast={rig.ast} width={full} height={full} />
      </Animated.View>
    </RigCtx.Provider>
  );
}

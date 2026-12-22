/**
 * The scene lives (Bob 2026-12-20): after a right answer something happens in the world, never the same thing twice,
 * and every half minute or so something quiet drifts by on its own.
 *   flowers      a patch of flowers sprouts on the meadow; touch one and it pops up into the air as a keepsake
 *   star         a shooting star draws a soft streak across the sky (Skia)
 *   butterflies  three butterflies flutter across the whole screen on wavy paths
 *   bees         two bees buzz a loop-the-loop over the meadow
 * Everything is slow (>= 0.5 s per move), nothing flashes, decorative parts ignore touches. Reduce Motion: no ambient.
 */
import { Canvas, Circle, Group, LinearGradient, Path, Skia, vec } from '@shopify/react-native-skia';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, type SharedValue, FadeOutUp, ReduceMotion, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';

import { Art, PaddedSvg } from '@/art/art';
import { partsOf } from '@/art/parted';
import { playSfx } from '@/audio/sound';
import { useQuality } from '@/perf';

export type LifeKind = 'flowers' | 'star' | 'butterflies' | 'bees';
export const LIFE_KINDS: LifeKind[] = ['flowers', 'star', 'butterflies', 'bees'];
export type LifeTrigger = { k: number; kind: LifeKind } | null;

const rnd = (i: number) => {
  const x = Math.sin(i * 17.13 + 3.3) * 43758.5453;
  return x - Math.floor(x);
};

function ShootingStar({ k }: { k: number }) {
  const { width: w, height: h } = useWindowDimensions();
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.System }));
  }, [p]);
  const sx = w * (0.1 + rnd(k) * 0.3);
  const sy = h * (0.08 + rnd(k + 7) * 0.12);
  const dx = w * 0.62;
  const dy = h * 0.2;
  const head = useDerivedValue(() => [{ translateX: sx + dx * p.value }, { translateY: sy + dy * p.value }]);
  const opacity = useDerivedValue(() => Math.sin(Math.PI * p.value));
  const tail = Skia.PathBuilder.Make().moveTo(0, 0).lineTo(-dx * 0.32, -dy * 0.32).build();
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Group transform={head} opacity={opacity}>
        <Path path={tail} style="stroke" strokeWidth={5} strokeCap="round">
          <LinearGradient start={vec(0, 0)} end={vec(-dx * 0.32, -dy * 0.32)} colors={['#FFF6CC', 'rgba(255,246,204,0)']} />
        </Path>
        <Circle cx={0} cy={0} r={9} color="#FFFFFF" />
        <Circle cx={0} cy={0} r={16} color="rgba(255,244,204,0.35)" />
      </Group>
    </Canvas>
  );
}

/** A butterfly or bee from the library whose wings really beat: the picture is split into its parts (`pk-arm-*` are the
 * wings); butterfly wings fold across the body (scaleX about the middle), bee wings whirr up and down about their root. */
function WingLayer({ xml, size, bee, left, flap }: { xml: string; size: number; bee: boolean; left: boolean; flap: SharedValue<number> }) {
  const style = useAnimatedStyle(() =>
    bee
      ? { transform: [{ rotate: `${(left ? -1 : 1) * flap.value * 38}deg` }], transformOrigin: left ? '48% 40%' : '66% 42%' }
      : { transform: [{ scaleX: 1 - flap.value * 0.82 }], transformOrigin: '50% 50%' },
  );
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <PaddedSvg xml={xml} size={size} />
    </Animated.View>
  );
}

function Critter({ slug, size, flap }: { slug: string; size: number; flap: SharedValue<number> }) {
  const layers = partsOf(slug);
  const bee = slug === 'bee';
  if (!layers) return <Art slug={slug} size={size} />;
  return (
    <View style={{ width: size, height: size }}>
      {layers.map((l, i) =>
        l.kind === 'arm' ? (
          <WingLayer key={i} xml={l.xml} size={size} bee={bee} left={l.xml.includes('arm-l')} flap={flap} />
        ) : (
          <PaddedSvg key={i} xml={l.xml} size={size} />
        ),
      )}
    </View>
  );
}

function Flyer({ bee, i, size, from, row, speed, wobble }: { bee: boolean; i: number; size: number; from: 'left' | 'right'; row: number; speed: number; wobble: number }) {
  const { width: w, height: h } = useWindowDimensions();
  const p = useSharedValue(0);
  const flap = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(i * 700, withTiming(1, { duration: speed, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System })));
    flap.set(withRepeat(withTiming(1, { duration: bee ? 90 : 190, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(flap);
  }, [p, flap, i, speed, bee]);
  const style = useAnimatedStyle(() => {
    const t = p.value;
    const x = from === 'left' ? -size + t * (w + size * 2) : w + size - t * (w + size * 2);
    const y = h * row + Math.sin(t * Math.PI * 2 * wobble + i) * h * 0.06 - t * h * 0.05;
    // the bee in the library faces left, the butterfly looks straight on
    const dir = bee ? (from === 'left' ? -1 : 1) : from === 'left' ? 1 : -1;
    return { opacity: t <= 0 || t >= 1 ? 0 : 1, transform: [{ translateX: x }, { translateY: y }, { scaleX: dir }, { rotate: `${Math.cos(t * Math.PI * 2 * wobble + i) * 10}deg` }] };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.flyer, { width: size, height: size }, style]}>
      <Critter slug={bee ? 'bee' : 'butterfly'} size={size} flap={flap} />
    </Animated.View>
  );
}

function FlowerPatch({ k }: { k: number }) {
  const { width: w, height: h } = useWindowDimensions();
  const [picked, setPicked] = useState<number[]>([]);
  const n = 7;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {Array.from({ length: n }, (_, i) => {
        if (picked.includes(i)) return null;
        const size = 58 + rnd(k + i * 3) * 26;
        const x = w * (0.08 + (i / (n - 1)) * 0.78) + (rnd(k + i) - 0.5) * 30;
        const y = h * (0.8 + rnd(k + i + 20) * 0.1);
        return (
          <Animated.View key={i} entering={ZoomIn.delay(150 + i * 140).springify().damping(10).mass(0.7)} exiting={FadeOutUp.duration(700)} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size }}>
            <Pressable
              hitSlop={14}
              accessibilityRole="button"
              accessibilityLabel="flower"
              onPress={() => {
                playSfx('sparkle');
                setPicked((a) => [...a, i]);
              }}
            >
              <Sway i={i}>
                <Art slug="flower" size={size} />
              </Sway>
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}

function Sway({ i, children }: { i: number; children: React.ReactNode }) {
  const s = useSharedValue(0);
  useEffect(() => {
    s.set(withDelay(i * 230, withRepeat(withSequence(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) }), withTiming(-1, { duration: 1500, easing: Easing.inOut(Easing.sin) })), -1, true)));
  }, [s, i]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${s.value * 6}deg` }], transformOrigin: '50% 100%' }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export function WorldLife({ trigger, quiet }: { trigger: LifeTrigger; /** no ambient events (e.g. at the end of a round) */ quiet?: boolean }) {
  const reduced = useReducedMotion();
  const lite = useQuality() === 'lite';
  const [events, setEvents] = useState<{ id: number; kind: LifeKind }[]>([]);
  const seq = useRef(0);
  const spawn = (kind: LifeKind) => {
    const id = ++seq.current;
    setEvents((e) => [...e.slice(-2), { id, kind }]);
    const life = kind === 'flowers' ? 20000 : 9000;
    setTimeout(() => setEvents((e) => e.filter((x) => x.id !== id)), life);
  };
  useEffect(() => {
    if (trigger) spawn(trigger.kind);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger?.k]);
  // something quiet drifts by every 25-45 s: a shooting star or butterflies
  useEffect(() => {
    if (reduced || quiet || lite) return;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => {
        spawn(Math.random() < 0.5 ? 'star' : 'butterflies');
        loop();
      }, 25000 + Math.random() * 20000);
    };
    loop();
    return () => clearTimeout(t);
  }, [reduced, quiet, lite]);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {events.map((e) => {
        switch (e.kind) {
          case 'flowers':
            return <FlowerPatch key={e.id} k={e.id} />;
          case 'star':
            return <ShootingStar key={e.id} k={e.id} />;
          case 'butterflies':
            return (
              <View key={e.id} style={StyleSheet.absoluteFill} pointerEvents="none">
                <Flyer bee={false} i={0} size={64} from="left" row={0.3} speed={7000} wobble={2} />
                <Flyer bee={false} i={1} size={52} from="left" row={0.42} speed={7600} wobble={2.5} />
                <Flyer bee={false} i={2} size={58} from="right" row={0.22} speed={8000} wobble={1.7} />
              </View>
            );
          default:
            return (
              <View key={e.id} style={StyleSheet.absoluteFill} pointerEvents="none">
                <Flyer bee i={0} size={56} from="right" row={0.6} speed={6000} wobble={3} />
                <Flyer bee i={1} size={46} from="right" row={0.7} speed={6400} wobble={3.5} />
              </View>
            );
        }
      })}
    </View>
  );
}

const styles = StyleSheet.create({ flyer: { position: 'absolute', left: 0, top: 0 } });

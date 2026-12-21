/**
 * Edyta's guide: three short steps (hello -> "I spy something red", the child touches the apple -> a word for the
 * grown-up). First launch, from the Start "?" and from the grown-ups' area; always skippable; marks `tutorialSeen`.
 *
 * Staging (after kolorowanki's tutorial): Edyta is BIG and centred for the hello, then settles to the bottom-left
 * corner while the little scene appears; her eyes follow what the child should touch; the speech bubble sits above her
 * with its tail pointing at her and a fixed height (it never jumps); a soft glow + pointing hand mark the apple, and if
 * nothing happens for a few seconds she gently asks again. Any touch on a thing is fine (it just reacts).
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { playSfx } from '@/audio/sound';
import { AppText } from '@/components/app-text';
import { Backdrop } from '@/components/backdrop';
import { useEdyta } from '@/components/bubble';
import { HandIcon } from '@/components/icons';
import { ItemView } from '@/components/item-view';
import { Sparkle, type Burst } from '@/components/sparkle';
import { Edyta } from '@/components/tutorial/edyta';
import { RADIUS, SHADOW, TONE } from '@/constants/ui';
import { ITEMS } from '@/game/items';
import { useEdytaMoves } from '@/game/use-edyta-moves';
import { sharedTilt } from '@/hooks/use-tilt';
import { useMusic } from '@/hooks/use-music';
import { useT } from '@/i18n';
import { updateSettings } from '@/storage/store';
import { say, stopVoice } from '@/voice';

const PALETTE = { skyTop: '#FDEBF1', skyBottom: '#FFF8EC', hillFar: '#AEDDB5', hillNear: '#8FCB93', ground: '#C8E6B8' };
const THINGS = [
  { item: 'banana', x: 0.2 },
  { item: 'apple', x: 0.5 },
  { item: 'ball', x: 0.8 },
];
const HINT_AFTER = 8000;
const STEPS = 3;
const E = Easing.inOut(Easing.sin);

export default function Tutorial() {
  const { t } = useT();
  useMusic(null);
  const { width, height } = useWindowDimensions();
  const edyta = useEdyta();
  const moves = useEdytaMoves(edyta);
  const [step, setStep] = useState(0);
  const [reacts, setReacts] = useState<Record<string, number>>({});
  const [burst, setBurst] = useState<Burst | null>(null);
  const [touches, setTouches] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [hintOn, setHintOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Edyta: big (hello) -> small in the corner (the rest). `settle` 0..1 drives position, scale, bubble tail.
  const big = Math.max(150, Math.min(width * 0.62, height * 0.32, 340));
  const small = Math.max(96, Math.min(width * 0.34, height * 0.2, 170));
  const k = small / big;
  const lift = Math.min(90, height * 0.12);
  const bottomRow = small + 28;
  const settle = useSharedValue(0);
  const hand = useSharedValue(0);
  const size = Math.min(150, width * 0.28);
  const rowW = Math.min(width - 32, 560);
  const rowH = size * 1.5;

  useEffect(() => {
    hand.set(withRepeat(withSequence(withTiming(1, { duration: 700, easing: E, reduceMotion: ReduceMotion.System }), withTiming(0, { duration: 700, easing: E, reduceMotion: ReduceMotion.System })), -1));
  }, [hand]);
  useEffect(() => {
    settle.set(withDelay(step === 0 ? 0 : 150, withTiming(step === 0 ? 0 : 1, { duration: 750, easing: E, reduceMotion: ReduceMotion.System })));
  }, [step, settle]);

  // what she says and does at each step (her eyes go where the child should look)
  useEffect(() => {
    if (step === 0) {
      edyta.lookX.set(withTiming(0, { duration: 500 }));
      edyta.lookY.set(withTiming(0.15, { duration: 500 }));
      const h = setTimeout(() => {
        moves.wave();
        moves.talk();
        say('guide.hello');
      }, 650);
      return () => clearTimeout(h);
    }
    if (step === 1) {
      edyta.lookX.set(withTiming(0.8, { duration: 500 }));
      edyta.lookY.set(withTiming(-0.45, { duration: 500 }));
      const h = setTimeout(() => {
        say('guide.ask');
        moves.talk();
      }, 900);
      return () => clearTimeout(h);
    }
    if (step === 2) {
      edyta.lookX.set(withTiming(0.3, { duration: 400 }));
      edyta.lookY.set(withTiming(0, { duration: 400 }));
    }
    if (step === 3) {
      edyta.lookX.set(withTiming(0, { duration: 500 }));
      edyta.lookY.set(withTiming(0.15, { duration: 500 }));
      say('guide.parent');
      moves.talk();
    }
  }, [step, moves, edyta]);

  // nobody touched anything for a while: she asks again, softly, and the apple glows
  useEffect(() => {
    if (step !== 1) return;
    const h = setTimeout(() => {
      setHintOn(true);
      say('guide.ask');
      moves.talk();
      moves.hop();
    }, HINT_AFTER);
    return () => clearTimeout(h);
  }, [step, touches, moves]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      stopVoice();
    },
    [],
  );

  const finish = () => {
    stopVoice();
    updateSettings({ tutorialSeen: true });
    router.back();
  };
  const replay = () => {
    const key = step === 0 ? 'guide.hello' : step === 1 ? 'guide.ask' : step === 2 ? 'guide.found' : 'guide.parent';
    say(key);
    moves.talk();
    if (step === 0) moves.wave();
  };

  const tap = (item: string, cx: number, cy: number) => {
    setReacts((r) => ({ ...r, [item]: (r[item] ?? 0) + 1 }));
    setTouches((n) => n + 1);
    setHintOn(false);
    if (step !== 1) return;
    if (item === 'apple') {
      setBurst({ k: 1, x: cx, y: cy });
      playSfx('correct');
      moves.hop();
      setStep(2);
      say('guide.found');
      timer.current = setTimeout(() => setStep(3), 2300);
    } else {
      playSfx('pop');
      // after a few other touches, the apple itself wiggles to show where to touch
      const n = wrong + 1;
      setWrong(n);
      if (n % 3 === 0) setReacts((r) => ({ ...r, apple: (r.apple ?? 0) + 1 }));
    }
  };

  const text = step === 0 ? t('guide.hello') : step === 1 ? t('guide.ask') : step === 2 ? t('guide.found') : t('guide.parent');
  const bubbleH = Math.round(Math.min(150, Math.max(108, height * 0.17)));

  const edytaStyle = useAnimatedStyle(() => ({
    transformOrigin: 'left bottom',
    transform: [
      { translateX: interpolate(settle.get(), [0, 1], [(width - big) / 2, 14]) },
      { translateY: interpolate(settle.get(), [0, 1], [-(bottomRow + lift - 28), 0]) },
      { scale: interpolate(settle.get(), [0, 1], [1, k]) },
    ],
  }));
  const tailStyle = useAnimatedStyle(() => ({ left: interpolate(settle.get(), [0, 1], [width / 2, 14 + small / 2]) - 16 - 14 }));
  const handStyle = useAnimatedStyle(() => ({ transform: [{ translateY: hand.get() * 14 }, { scale: 1 - hand.get() * 0.06 }], opacity: 0.95 }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: 0.55 - hand.get() * 0.4, transform: [{ scale: 0.9 + hand.get() * 0.35 }] }));

  return (
    <View style={styles.root}>
      <Backdrop tilt={sharedTilt()} palette={PALETTE} />
      <SafeAreaView style={styles.fill}>
        <View style={styles.top}>
          <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {Array.from({ length: STEPS }, (_, i) => (
              <View key={i} style={[styles.dot, i === Math.min(step, STEPS - 1) && styles.dotOn]} />
            ))}
          </View>
          <Pill label={t('guide.skip')} onPress={finish} quiet />
        </View>

        <Pressable onPress={replay} accessibilityRole="button" accessibilityLabel={text} style={[styles.bubble, { height: bubbleH }]}>
          <Animated.View key={text} entering={FadeIn.duration(280)} style={styles.bubbleIn}>
            <AppText style={styles.bubbleText} numberOfLines={4} adjustsFontSizeToFit minimumFontScale={0.6}>
              {text}
            </AppText>
          </Animated.View>
          <Animated.View style={[styles.tail, tailStyle]} />
        </Pressable>

        <View style={styles.stage}>
          {step > 0 ? (
            <Animated.View entering={FadeInDown.delay(500).duration(600)} style={{ width: rowW, height: rowH }}>
              {THINGS.map((th) => {
                const cx = th.x * rowW;
                const cy = size * 0.75;
                const target = th.item === 'apple' && step === 1;
                return (
                  <View key={th.item} style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size }}>
                    {target ? <Animated.View pointerEvents="none" style={[styles.ring, { left: -6, top: -6, width: size + 12, height: size + 12, borderRadius: (size + 12) / 2 }, ringStyle]} /> : null}
                    <ItemView slug={ITEMS[th.item].slug} size={size} reaction={ITEMS[th.item].reaction} react={reacts[th.item] ?? 0} hint={target && hintOn} label={th.item} onTap={() => tap(th.item, cx, cy)} />
                  </View>
                );
              })}
              {step === 1 ? (
                <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0.5 * rowW - 10, top: size * 1.05 }, handStyle]}>
                  <HandIcon size={64} />
                </Animated.View>
              ) : null}
              <Sparkle burst={burst} />
            </Animated.View>
          ) : null}
        </View>

        <View style={[styles.bottom, { height: bottomRow }]}>
          {step === 0 ? <Pill label={t('guide.next')} onPress={() => setStep(1)} wide /> : null}
          {step === 3 ? <Pill label={t('guide.go')} onPress={finish} wide /> : null}
        </View>

        <Animated.View pointerEvents="box-none" entering={FadeInDown.duration(700)} style={[styles.edyta, { width: big, height: big, bottom: 12 }, edytaStyle]}>
          <Pressable
            onPress={() => {
              moves.hop();
              moves.talk();
            }}
            accessibilityRole="button"
            accessibilityLabel={t('guide.hello')}
          >
            <Edyta size={big} mouth={edyta.mouth} hop={edyta.hop} tilt={edyta.tilt} look={{ x: edyta.lookX, y: edyta.lookY }} />
          </Pressable>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

function Pill({ label, onPress, quiet, wide }: { label: string; onPress: () => void; quiet?: boolean; wide?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.pill, quiet && styles.pillQuiet, wide && styles.pillWide, pressed && { transform: [{ scale: 0.97 }] }]}
    >
      <AppText style={[styles.pillText, quiet && styles.pillTextQuiet]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 6, minHeight: 56 },
  dots: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(75,68,83,0.25)' },
  dotOn: { width: 26, backgroundColor: TONE.leafDeep },
  bubble: { marginHorizontal: 16, marginTop: 6, backgroundColor: TONE.white, borderRadius: 30, paddingHorizontal: 22, justifyContent: 'center', boxShadow: SHADOW.lifted },
  bubbleIn: { justifyContent: 'center' },
  bubbleText: { fontSize: 26, lineHeight: 34, fontWeight: '800', textAlign: 'center', color: TONE.ink },
  tail: { position: 'absolute', bottom: -11, width: 28, height: 28, backgroundColor: TONE.white, transform: [{ rotate: '45deg' }], borderRadius: 6 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderWidth: 5, borderColor: TONE.sun },
  bottom: { alignItems: 'flex-end', justifyContent: 'center', paddingRight: 18 },
  edyta: { position: 'absolute', left: 0 },
  pill: { minHeight: 64, minWidth: 150, borderRadius: RADIUS.pill, backgroundColor: TONE.leafDeep, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, boxShadow: SHADOW.lifted },
  pillWide: { minWidth: 190 },
  pillQuiet: { minHeight: 48, minWidth: 0, backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 20 },
  pillText: { fontSize: 22, fontWeight: '800', color: TONE.white },
  pillTextQuiet: { fontSize: 17, fontWeight: '700', color: TONE.ink },
});

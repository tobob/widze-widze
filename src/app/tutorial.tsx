/**
 * Edyta's guide: 3 interactive steps on a mini scene (hello -> "I spy something red" with a pointing hand -> a word for
 * the grown-up). First launch, from the Start "?" and from the grown-ups' area; always skippable; marks `tutorialSeen`.
 * Pattern: kolorowanki src/app/tutorial.tsx.
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { playSfx } from '@/audio/sound';
import { AppText } from '@/components/app-text';
import { sharedTilt } from '@/hooks/use-tilt';
import { Backdrop } from '@/components/backdrop';
import { EdytaBubble, useEdyta } from '@/components/bubble';
import { HandIcon } from '@/components/icons';
import { ItemView } from '@/components/item-view';
import { Sparkle, type Burst } from '@/components/sparkle';
import { RADIUS, SHADOW, TONE } from '@/constants/ui';
import { ITEMS } from '@/game/items';
import { useEdytaMoves } from '@/game/use-edyta-moves';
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

export default function Tutorial() {
  const { t } = useT();
  useMusic(null);
  const { width } = useWindowDimensions();
  const edyta = useEdyta();
  const moves = useEdytaMoves(edyta);
  const [step, setStep] = useState(0);
  const [reacts, setReacts] = useState<Record<string, number>>({});
  const [burst, setBurst] = useState<Burst | null>(null);
  const [name, setName] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hand = useSharedValue(0);

  const size = Math.min(150, width * 0.28);
  const rowW = Math.min(width - 32, 560);

  useEffect(() => {
    hand.set(withRepeat(withSequence(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System }), withTiming(0, { duration: 700, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System })), -1));
  }, [hand]);
  const handStyle = useAnimatedStyle(() => ({ transform: [{ translateY: hand.value * 14 }, { scale: 1 - hand.value * 0.06 }], opacity: 0.95 }));

  useEffect(() => {
    if (step === 0) {
      moves.wave();
      say('guide.hello');
    }
    if (step === 1) {
      edyta.lookX.set(withTiming(0, { duration: 400 }));
      edyta.lookY.set(withTiming(1, { duration: 400 }));
      say('guide.ask');
      moves.talk();
    }
    if (step === 3) say('guide.parent');
  }, [step, moves, edyta]);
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

  const tap = (item: string, cx: number, cy: number) => {
    setReacts((r) => ({ ...r, [item]: (r[item] ?? 0) + 1 }));
    if (step !== 1) return;
    if (item === 'apple') {
      setBurst({ k: 1, x: cx, y: cy });
      playSfx('correct');
      moves.hop();
      setName(t('guide.found'));
      setStep(2);
      say('guide.found');
      timer.current = setTimeout(() => setStep(3), 2200);
    } else {
      playSfx('pop');
    }
  };

  const text = step === 0 ? t('guide.hello') : step === 1 ? t('guide.ask') : step === 2 ? (name ?? '') : t('guide.parent');

  return (
    <View style={styles.root}>
      <Backdrop tilt={sharedTilt()} palette={PALETTE} />
      <SafeAreaView style={styles.fill}>
        <View style={styles.top}>
          <View style={styles.bubble}>
            <EdytaBubble text={text} state={edyta} size={width > 700 ? 120 : 92} />
          </View>
          <Pill label={t('guide.skip')} onPress={finish} quiet />
        </View>
        <View style={styles.stage}>
          {step > 0 ? (
            <View style={{ width: rowW, height: size * 1.5 }}>
              {THINGS.map((th) => {
                const cx = th.x * rowW;
                const cy = size * 0.75;
                return (
                  <View key={th.item} style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size }}>
                    <ItemView slug={ITEMS[th.item].slug} size={size} reaction={ITEMS[th.item].reaction} react={reacts[th.item] ?? 0} hint={false} label={th.item} onTap={() => tap(th.item, cx, cy)} />
                  </View>
                );
              })}
              {step === 1 ? (
                <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0.5 * rowW - 10, top: size * 1.05 }, handStyle]}>
                  <HandIcon size={64} />
                </Animated.View>
              ) : null}
              <Sparkle burst={burst} />
            </View>
          ) : null}
        </View>
        <View style={styles.bottom}>
          {step === 0 ? <Pill label={t('guide.next')} onPress={() => setStep(1)} /> : null}
          {step === 3 ? <Pill label={t('guide.go')} onPress={finish} /> : null}
        </View>
      </SafeAreaView>
    </View>
  );
}

function Pill({ label, onPress, quiet }: { label: string; onPress: () => void; quiet?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.pill, quiet && styles.pillQuiet, pressed && { transform: [{ scale: 0.97 }] }]}>
      <AppText style={styles.pillText}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { paddingHorizontal: 14, paddingTop: 6, gap: 8, alignItems: 'flex-end' },
  bubble: { width: '100%' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bottom: { minHeight: 90, alignItems: 'center', justifyContent: 'center', paddingBottom: 20 },
  pill: { minHeight: 60, minWidth: 180, borderRadius: RADIUS.pill, backgroundColor: '#8FCB93', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, boxShadow: SHADOW.soft },
  pillQuiet: { minHeight: 44, minWidth: 0, backgroundColor: 'rgba(255,255,255,0.8)', paddingHorizontal: 18 },
  pillText: { fontSize: 19, fontWeight: '700' },
});

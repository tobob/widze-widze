import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeOut, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { namesOf } from '@/art/art';
import { playSfx } from '@/audio/sound';
import { Backdrop } from '@/components/backdrop';
import { EdytaBubble, useEdyta } from '@/components/bubble';
import { CountIcon, EyeIcon, GridIcon, HiddenIcon, HomeIcon, ReplayIcon, SwapIcon, WhereIcon } from '@/components/icons';
import { ItemView } from '@/components/item-view';
import { RoundButton } from '@/components/round-button';
import { Sparkle, type Burst } from '@/components/sparkle';
import { TONE } from '@/constants/ui';
import { ITEMS } from '@/game/items';
import { makeRound, swapDecoy } from '@/game/prompts';
import type { Mode, Prompt } from '@/game/types';
import { sceneById } from '@/game/scenes';
import { useEdytaMoves } from '@/game/use-edyta-moves';
import { useMusic } from '@/hooks/use-music';
import { itemName, promptText, useT, type Lang } from '@/i18n';
import { updateSettings, useSettings } from '@/storage/store';
import { say, sayPrompt, stopVoice } from '@/voice';

const FOUND_PAUSE_MS = 1800;
const NAME_MS = 1700;
const HINT_AFTER_MISSES = 3;

export default function SceneScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scene = sceneById(id);
  const { mode } = useSettings();
  if (!scene || !scene.ready) return null;
  // changing the mode starts a fresh round
  return <Play key={`${scene.id}.${mode}`} sceneId={scene.id} mode={mode} />;
}

const MODES: { id: Mode; icon: (p: { size: number }) => React.ReactElement }[] = [
  { id: 'spy', icon: (p) => <EyeIcon {...p} /> },
  { id: 'where', icon: (p) => <WhereIcon {...p} /> },
  { id: 'count', icon: (p) => <CountIcon {...p} /> },
  { id: 'hidden', icon: (p) => <HiddenIcon {...p} /> },
  { id: 'swap', icon: (p) => <SwapIcon {...p} /> },
];

/** Lower-case name for use inside a sentence ("Where is the cat?"). */
const nameInSentence = (slug: string, lang: Lang) => itemName(namesOf(slug), lang).toLocaleLowerCase(lang === 'tr' ? 'tr' : undefined);

function Play({ sceneId, mode }: { sceneId: string; mode: Mode }) {
  const scene = sceneById(sceneId)!;
  const { lang, t, tf } = useT();
  const { freeMode } = useSettings();
  useMusic('play_loop_calm');
  const { width } = useWindowDimensions();
  const edyta = useEdyta();
  const moves = useEdytaMoves(edyta);

  const [round, setRound] = useState(() => makeRound(scene, mode));
  const [idx, setIdx] = useState(0);
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<'ask' | 'found' | 'end'>('ask');
  const [counted, setCounted] = useState<string[]>([]);
  const [override, setOverride] = useState<string | null>(null);
  const [reacts, setReacts] = useState<Record<string, number>>({});
  const [burst, setBurst] = useState<Burst | null>(null);
  const [board, setBoard] = useState({ w: 0, h: 0 });
  const serial = useRef(0);
  /** set the moment a riddle is answered, so a double tap in the same frame cannot answer twice */
  const busy = useRef(false);
  const countedRef = useRef<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const night = useSharedValue(0);
  const nightStyle = useAnimatedStyle(() => ({ opacity: night.value }));

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const ts = timers.current;
    return () => {
      ts.forEach(clearTimeout);
      stopVoice();
    };
  }, []);

  const prompt = !freeMode && phase !== 'end' ? round[idx] : undefined;
  // say each new riddle once (voice only in pl/en, only if the parent left it on)
  useEffect(() => {
    if (!prompt || phase !== 'ask') return;
    const tm = setTimeout(() => {
      sayPrompt(prompt);
      moves.talk();
    }, 500);
    return () => clearTimeout(tm);
  }, [prompt, phase, moves]);

  const bubbleText = override ?? (phase === 'end' ? t('end.text') : prompt ? riddleText(prompt) : '');
  const hintItem = prompt && phase === 'ask' && prompt.kind !== 'swap' && misses >= HINT_AFTER_MISSES ? (prompt.targets.find((x) => !counted.includes(x)) ?? null) : null;
  const hiddenItem = prompt?.kind === 'hidden' && phase === 'ask' ? prompt.key : null;

  function riddleText(p: Prompt): string {
    switch (p.kind) {
      case 'where':
        return tf('frame.where', { x: nameInSentence(ITEMS[p.key].slug, lang) });
      case 'count':
        return tf('frame.count', { x: t(`group.${p.key}`) });
      case 'hidden':
        return t('frame.hidden');
      case 'swap':
        return t('frame.swap');
      default:
        return promptText(p.kind, p.key, lang);
    }
  }

  const showText = useCallback(
    (text: string, ms = NAME_MS) => {
      setOverride(text);
      later(() => setOverride(null), ms);
    },
    [later],
  );

  const next = useCallback(() => {
    busy.current = false;
    setMisses(0);
    countedRef.current = [];
    setCounted([]);
    setOverride(null);
    setPhase('ask');
    if (idx + 1 >= round.length) {
      // a calm end: the scene falls asleep, nothing starts by itself
      setPhase('end');
      night.set(withTiming(0.38, { duration: 1600 }));
      playSfx('world_complete');
      moves.wave();
    } else {
      setIdx(idx + 1);
    }
  }, [idx, round.length, night, moves]);

  const tapItem = (pl: (typeof scene.items)[number], px: number, cx: number, cy: number) => {
    if (phase === 'found' || busy.current) return;
    const item = ITEMS[pl.item];
    setReacts((r) => ({ ...r, [pl.item]: (r[pl.item] ?? 0) + 1 }));
    const celebrate = (text: string, voice?: string) => {
      busy.current = true;
      setPhase('found');
      serial.current += 1;
      setBurst({ k: serial.current, x: cx, y: cy });
      playSfx('correct');
      moves.hop();
      showText(text, FOUND_PAUSE_MS);
      if (voice) say(voice);
      later(next, FOUND_PAUSE_MS);
    };
    if (prompt?.kind === 'swap') {
      // Edyta guesses wrong first (gently funny), then right
      const wrong = swapDecoy(scene, pl.item);
      const wrongName = nameInSentence(ITEMS[wrong].slug, lang);
      busy.current = true;
      setPhase('found');
      moves.talk();
      showText(tf('swap.guess', { x: wrongName }), 1700);
      say('swap.guess');
      later(() => {
        setReacts((r) => ({ ...r, [pl.item]: (r[pl.item] ?? 0) + 1 }));
        serial.current += 1;
        setBurst({ k: serial.current, x: cx, y: cy });
        playSfx('correct');
        moves.hop();
        showText(tf('swap.right', { x: nameInSentence(item.slug, lang) }), FOUND_PAUSE_MS);
        say('swap.right');
        say(`item.${item.slug}`);
        later(next, FOUND_PAUSE_MS + 200);
      }, 1800);
      return;
    }
    if (prompt?.kind === 'count' && prompt.targets.includes(pl.item)) {
      if (countedRef.current.includes(pl.item)) return;
      const now = [...countedRef.current, pl.item];
      countedRef.current = now;
      setCounted(now);
      if (now.length < prompt.targets.length) {
        serial.current += 1;
        setBurst({ k: serial.current, x: cx, y: cy });
        playSfx('pop');
        say(`item.${item.slug}`);
        showText(String(now.length), 2400);
      } else {
        celebrate(tf('count.done', { n: String(now.length), x: t(`group.${prompt.key}`) }));
      }
      return;
    }
    const right = prompt && prompt.kind !== 'count' && prompt.targets.includes(pl.item);
    if (right) {
      if (prompt.kind === 'hidden') celebrate(tf('hidden.found', { x: nameInSentence(item.slug, lang) }), 'hidden.found');
      else celebrate(t(`praise.${(serial.current + 1) % 3}`), `praise.${(serial.current + 1) % 3}`);
      return;
    }
    playSfx('pop');
    say(`item.${item.slug}`);
    showText(itemName(namesOf(item.slug), lang));
    if (prompt && phase === 'ask') setMisses((m) => m + 1);
  };

  const again = () => {
    busy.current = false;
    stopVoice();
    timers.current.forEach(clearTimeout);
    night.set(withTiming(0, { duration: 600 }));
    setRound(makeRound(scene, mode));
    countedRef.current = [];
    setCounted([]);
    setIdx(0);
    setMisses(0);
    setOverride(null);
    setPhase('ask');
  };
  const repeat = () => {
    if (prompt) {
      sayPrompt(prompt);
      moves.talk();
    }
  };

  const bw = Math.min(board.w, board.h * scene.aspect);
  const bh = bw / scene.aspect;

  return (
    <View style={styles.root}>
      <Backdrop palette={scene.palette} />
      <SafeAreaView style={styles.fill} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.top}>
          <RoundButton label={t('ui.home')} onPress={() => router.replace('/')} size={48}>
            <HomeIcon />
          </RoundButton>
          <View style={styles.bubbleWrap}>
            <EdytaBubble text={bubbleText || t('ui.freeMode')} state={edyta} size={width > 700 ? 110 : 84} onPress={repeat} />
          </View>
          <RoundButton label={t('ui.freeMode')} onPress={() => updateSettings({ freeMode: !freeMode })} size={48} tint={freeMode ? TONE.sunSoft : TONE.white}>
            <EyeIcon off={freeMode} />
          </RoundButton>
        </View>
        <View style={styles.boardArea} onLayout={(e) => setBoard({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
          {bw > 0 ? (
            <View style={{ width: bw, height: bh }}>
              {scene.items.map((pl) => {
                const px = pl.size * bw;
                const cx = pl.x * bw;
                const cy = pl.y * bh;
                const item = ITEMS[pl.item];
                return (
                  <View key={pl.item} style={{ position: 'absolute', left: cx - px / 2, top: cy - px / 2, width: px, height: px }}>
                    <ItemView
                      slug={item.slug}
                      size={px}
                      reaction={item.reaction}
                      react={reacts[pl.item] ?? 0}
                      hint={hintItem === pl.item}
                      label={itemName(namesOf(item.slug), lang)}
                      onTap={() => tapItem(pl, px, cx, cy)}
                    />
                    {hiddenItem === pl.item ? (
                      <Animated.View exiting={FadeOut.duration(400)} pointerEvents="none" style={[styles.cover, { borderRadius: px * 0.3 }]} />
                    ) : null}
                  </View>
                );
              })}
              <Sparkle burst={burst} />
            </View>
          ) : null}
        </View>
        {phase !== 'end' ? (
          <View style={styles.modes}>
            {MODES.map((m) => (
              <RoundButton
                key={m.id}
                label={t(`mode.${m.id}`)}
                size={44}
                tint={!freeMode && mode === m.id ? TONE.sunSoft : TONE.white}
                onPress={() => updateSettings({ mode: m.id, freeMode: false })}
              >
                {m.icon({ size: 26 })}
              </RoundButton>
            ))}
          </View>
        ) : null}
      </SafeAreaView>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: TONE.night }, nightStyle]} />
      {phase === 'end' ? (
        <SafeAreaView style={styles.endBar} edges={['bottom']} pointerEvents="box-none">
          <RoundButton label={t('end.again')} onPress={again} size={84}>
            <ReplayIcon size={44} />
          </RoundButton>
          <RoundButton label={t('end.scenes')} onPress={() => router.replace('/')} size={84}>
            <GridIcon size={44} />
          </RoundButton>
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 4 },
  bubbleWrap: { flex: 1 },
  boardArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  modes: { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingBottom: 6 },
  cover: { position: 'absolute', left: '-8%', right: '-8%', bottom: '-4%', height: '66%', backgroundColor: TONE.leafSoft, borderWidth: 3, borderColor: TONE.leaf },
  endBar: { position: 'absolute', left: 0, right: 0, bottom: 24, flexDirection: 'row', justifyContent: 'center', gap: 28 },
});

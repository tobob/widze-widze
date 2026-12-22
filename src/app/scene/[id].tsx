import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { namesOf } from '@/art/art';
import type { SfxId } from '@/audio';
import { playSfx } from '@/audio/sound';
import { Backdrop } from '@/components/backdrop';
import { Cover, OUTDOOR_COVERS, ROOM_COVERS, type CoverKind } from '@/components/covers';
import { MIST_COVER_MS, RainbowMist } from '@/components/rainbow-sweep';
import { DEPTH, tiltShift, useTilt } from '@/hooks/use-tilt';
import { EdytaBubble, EdytaFace, SpeechBubble, useEdyta } from '@/components/bubble';
import { AppText } from '@/components/app-text';
import type { Badge } from '@/components/status-badge';
import { EyeIcon, GridIcon, HomeIcon, ReplayIcon } from '@/components/icons';
import { ModeButton } from '@/components/mode-button';
import { BigNumber, NumberBadge, type CountShow } from '@/components/count-number';
import { WorldLife } from '@/components/world-life';
import { LIBRARY } from '@/art/library/svgs';
import { FoundRing, type Ring } from '@/components/found-ring';
import { ItemView } from '@/components/item-view';
import { RoundButton } from '@/components/round-button';
import { Sparkle, type Burst } from '@/components/sparkle';
import { SHADOW, TONE } from '@/constants/ui';
import { ITEMS } from '@/game/items';
import { makeRound, swapDecoy } from '@/game/prompts';
import type { Mode, Prompt } from '@/game/types';
import { isOpen, sceneById } from '@/game/scenes';
import { useEdytaMoves } from '@/game/use-edyta-moves';
import { useMusic } from '@/hooks/use-music';
import { itemName, promptText, useT, type Lang } from '@/i18n';
import { settingsStore, updateSettings, useSettings } from '@/storage/store';
import { say, sayChain, sayPrompt, stopVoice } from '@/voice';

const FOUND_PAUSE_MS = 1800;
const NAME_MS = 1700;
const HINT_AFTER_MISSES = 3;

export default function SceneScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scene = sceneById(id);
  const { mode, unlockAll, done } = useSettings();
  // every visit starts with the classic "I spy" (a grown-up's last choice does not surprise the child); once per visit
  useEffect(() => {
    updateSettings({ mode: 'spy', freeMode: false });
  }, [id]);
  if (!scene || !isOpen(scene.id, done, unlockAll)) return <Redirect href="/" />; // a stale or locked deep link lands on Home, never a blank screen
  // changing the mode starts a fresh round
  return <Play key={`${scene.id}.${mode}`} sceneId={scene.id} mode={mode} />;
}

const MODES: Mode[] = ['spy', 'where', 'count', 'hidden', 'swap'];

/** Lower-case name for use inside a sentence ("Where is the cat?"). */
const nameInSentence = (slug: string, lang: Lang) => itemName(namesOf(slug), lang).toLocaleLowerCase(lang === 'tr' ? 'tr' : undefined);

function Play({ sceneId, mode }: { sceneId: string; mode: Mode }) {
  const scene = sceneById(sceneId)!;
  const { lang, t, tf } = useT();
  const { freeMode } = useSettings();
  useMusic('play_loop_calm');
  const { width } = useWindowDimensions();
  // small phones: the bubble gets its own full-width row under Edyta instead of a ~100 pt sliver
  const narrow = width < 430;
  const edyta = useEdyta();
  const { tilt, sensor } = useTilt();
  const boardShift = useAnimatedStyle(() => {
    const o = tiltShift(tilt.get(), DEPTH.items);
    return { transform: [{ translateX: o.x }, { translateY: o.y }] };
  });
  // hide and seek: 1 = the rainbow flies by and somebody gets ready, 2 = the bush is up, your turn
  const [readyKey, setReadyKey] = useState('');
  const [roundNo, setRoundNo] = useState(1);
  const moves = useEdytaMoves(edyta);

  const [round, setRound] = useState(() => makeRound(scene, mode));
  const [idx, setIdx] = useState(0);
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<'ask' | 'found' | 'end'>('ask');
  const [counted, setCounted] = useState<string[]>([]);
  const [override, setOverride] = useState<string | null>(null);
  const [reacts, setReacts] = useState<Record<string, number>>({});
  const [burst, setBurst] = useState<Burst | null>(null);
  const [ring, setRing] = useState<Ring | null>(null);
  const [tag, setTag] = useState<{ k: number; text: string; x: number; y: number } | null>(null);
  const [board, setBoard] = useState({ w: 0, h: 0, y: 0 });
  const serial = useRef(0);
  /** set the moment a riddle is answered, so a double tap in the same frame cannot answer twice */
  const busy = useRef(false);
  const [bigNum, setBigNum] = useState<CountShow>(null);
  // one picture at a time is awake (blinks, looks around, wags its tail); it changes every ~6 s, and a tapped one wakes up too
  const [awake, setAwake] = useState<string | null>(null);
  const [pokes, setPokes] = useState<Record<string, number>>({});
  const livable = useMemo(
    () => scene.items.map((p) => p.item).filter((id) => ((LIBRARY as Record<string, { svg: string }>)[ITEMS[id].slug]?.svg ?? '').includes('id="pk-eye')),
    [scene],
  );
  useEffect(() => {
    if (!livable.length) return;
    let i = Math.floor(Math.random() * livable.length);
    const next = () => {
      i = (i + 1 + Math.floor(Math.random() * (livable.length - 1 || 1))) % livable.length;
      setAwake(livable[i]);
    };
    const first = setTimeout(next, 1500);
    const every = setInterval(next, 6500);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, [livable]);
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

  // every hide and seek riddle opens the same way: a rainbow floats across the screen, then the hider ducks behind a bush
  const bubbleText = override ?? (phase === 'end' ? t('end.text') : prompt ? riddleText(prompt) : '');
  const badge: Badge = !prompt || prompt.kind === 'swap' ? null : phase === 'found' ? 'found' : 'search';
  const hintItem = prompt && phase === 'ask' && prompt.kind !== 'swap' && misses >= HINT_AFTER_MISSES ? (prompt.targets.find((x) => !counted.includes(x)) ?? null) : null;
  const hideKey = prompt?.kind === 'hidden' ? `${roundNo}.${idx}` : null;
  const covers = scene.palette.room ? ROOM_COVERS : OUTDOOR_COVERS;
  // a different hiding place every round (never the same twice in a row)
  const [coverKind, setCoverKind] = useState<CoverKind>(covers[0]);
  const stage = hideKey === null || readyKey === hideKey ? 2 : 1;
  const hiddenItem = prompt?.kind === 'hidden' && phase === 'ask' && stage >= 2 ? prompt.key : null;

  // every hide and seek riddle opens the same way: a rainbow floats across the screen, then the hider ducks behind a bush
  useEffect(() => {
    if (hideKey === null || !prompt) return;
    const who = prompt.key;
    playSfx('rainbow');
    const a = setTimeout(() => {
      setReacts((r) => ({ ...r, [who]: (r[who] ?? 0) + 1 }));
      // a new hiding place each round, never the same twice in a row (picked while the mist hides the scene)
      setCoverKind((last) => {
        const pool = covers.filter((c) => c !== last);
        return pool[Math.floor(Math.random() * pool.length)];
      });
      setReadyKey(hideKey);
    }, MIST_COVER_MS);
    return () => clearTimeout(a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hideKey]);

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
    setTag(null);
    setPhase('ask');
    if (idx + 1 >= round.length) {
      // a calm end: the scene falls asleep, nothing starts by itself
      setPhase('end');
      if (!settingsStore.get().done.includes(sceneId)) updateSettings({ done: [...settingsStore.get().done, sceneId] });
      night.set(withTiming(0.38, { duration: 1600 }));
      playSfx('world_complete');
      moves.wave();
    } else {
      setIdx(idx + 1);
    }
  }, [idx, round.length, night, moves, sceneId]);

  const tapItem = (pl: (typeof scene.items)[number], px: number, cx: number, cy: number) => {
    setAwake(pl.item);
    if (!settingsStore.get().found.includes(pl.item)) updateSettings({ found: [...settingsStore.get().found, pl.item] });
    setPokes((p) => ({ ...p, [pl.item]: (p[pl.item] ?? 0) + 1 }));
    if (phase === 'found' || busy.current || (mode === 'hidden' && stage < 2)) return;
    const item = ITEMS[pl.item];
    setReacts((r) => ({ ...r, [pl.item]: (r[pl.item] ?? 0) + 1 }));
    const celebrate = (text: string, voice?: string) => {
      busy.current = true;
      setRing({ k: serial.current + 1, x: cx, y: cy, size: px });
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
      const guessMs = Math.max(1700, sayChain(['swap.guess', `item.${ITEMS[wrong].slug}`]));
      showText(tf('swap.guess', { x: wrongName }), guessMs);
      later(() => {
        setReacts((r) => ({ ...r, [pl.item]: (r[pl.item] ?? 0) + 1 }));
        serial.current += 1;
        setBurst({ k: serial.current, x: cx, y: cy });
        setRing({ k: serial.current, x: cx, y: cy, size: px });
        playSfx('correct');
        moves.hop();
        const rightMs = Math.max(FOUND_PAUSE_MS, sayChain(['swap.right', `item.${item.slug}`]));
        showText(tf('swap.right', { x: nameInSentence(item.slug, lang) }), rightMs);
        later(next, rightMs + 300);
      }, guessMs + 350);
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
        setBigNum({ k: serial.current, n: now.length, last: false });
        say(`item.${item.slug}`);
        showText(String(now.length), 2400);
      } else {
        serial.current += 1;
        setBigNum({ k: serial.current, n: now.length, last: true });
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
    playSfx(`r_${item.reaction}` as SfxId);
    say(`item.${item.slug}`);
    if (prompt && phase === 'ask') {
      // the riddle stays in Edyta's bubble (we are still searching); the touched thing's name floats next to it
      serial.current += 1;
      const k = serial.current;
      setTag({ k, text: itemName(namesOf(item.slug), lang), x: cx, y: cy - px / 2 - 34 });
      later(() => setTag((cur) => (cur && cur.k === k ? null : cur)), NAME_MS);
      setMisses((m) => m + 1);
    } else {
      showText(itemName(namesOf(item.slug), lang));
    }
  };

  const again = () => {
    setRoundNo((n) => n + 1);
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

  // five buttons (and the 1.16x growth of the chosen one) always fit the width
  const modeSize = Math.min(width >= 700 ? 104 : 76, Math.floor((width - 24 - 4 * 8) / 5 / 1.12));
  const bw = Math.min(board.w, board.h * scene.aspect);
  const bh = bw / scene.aspect;

  return (
    <View style={styles.root}>
      <Backdrop palette={scene.palette} tilt={tilt} ground={bw > 0 ? { top: board.y + (board.h - bh) / 2, height: bh } : undefined} />
      {sensor}
      <SafeAreaView style={styles.fill} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.top}>
          <RoundButton label={t('ui.home')} onPress={() => router.replace('/')} size={60}>
            <HomeIcon />
          </RoundButton>
          <View style={styles.bubbleWrap}>
            {narrow ? (
              <View style={styles.faceOnly}>
                <EdytaFace state={edyta} size={72} label={bubbleText || t('ui.freeMode')} onPress={repeat} />
              </View>
            ) : (
              <EdytaBubble text={bubbleText || t('ui.freeMode')} state={edyta} size={width > 700 ? 110 : 84} lines={width > 700 ? 2 : 3} onPress={repeat} badge={badge} />
            )}
          </View>
          <RoundButton label={t('ui.freeMode')} onPress={() => updateSettings({ freeMode: !freeMode })} size={60} tint={freeMode ? TONE.sunSoft : TONE.white}>
            <EyeIcon off={freeMode} />
          </RoundButton>
        </View>
        {narrow ? (
          <View style={styles.narrowBubble}>
            <SpeechBubble text={bubbleText || t('ui.freeMode')} lines={3} onPress={repeat} badge={badge} />
          </View>
        ) : null}
        <View style={styles.boardArea} onLayout={(e) => setBoard({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height, y: e.nativeEvent.layout.y })}>
          {bw > 0 ? (
            <Animated.View style={[{ width: bw, height: bh }, boardShift]}>
              {scene.items.map((pl, i) => {
                const px = pl.size * bw;
                const cx = pl.x * bw;
                const cy = pl.y * bh;
                const item = ITEMS[pl.item];
                return (
                  <Animated.View key={pl.item} entering={ZoomIn.delay(120 + i * 80).springify().damping(13).mass(0.8)} style={{ position: 'absolute', left: cx - px / 2, top: cy - px / 2, width: px, height: px }}>
                    {item.floats ? null : <View pointerEvents="none" style={[styles.shadow, { width: px * 0.62, height: px * 0.1, borderRadius: px * 0.05, left: px * 0.19, bottom: px * 0.02 }]} />}
                    <ItemView
                      slug={item.slug}
                      size={px}
                      reaction={item.reaction}
                      react={reacts[pl.item] ?? 0}
                      hint={hintItem === pl.item}
                      awake={awake === pl.item}
                      poke={pokes[pl.item] ?? 0}
                      label={itemName(namesOf(item.slug), lang)}
                      onTap={() => tapItem(pl, px, cx, cy)}
                    />
                    {prompt?.kind === 'count' && counted.includes(pl.item) ? <NumberBadge n={counted.indexOf(pl.item) + 1} size={px} /> : null}
                    {hiddenItem === pl.item ? <Cover kind={coverKind} width={px} height={px} /> : null}
                  </Animated.View>
                );
              })}
              {tag ? (
                <Animated.View key={tag.k} pointerEvents="none" entering={FadeIn.duration(160)} exiting={FadeOut.duration(300)} style={[styles.nameTag, { left: Math.min(Math.max(tag.x - 90, 0), Math.max(0, bw - 180)), top: Math.max(0, tag.y) }]}>
                  <AppText style={styles.nameTagText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                    {tag.text}
                  </AppText>
                </Animated.View>
              ) : null}
              <FoundRing ring={ring} />
              <Sparkle burst={burst} />
            </Animated.View>
          ) : null}
        </View>
        {phase !== 'end' ? (
          <View style={[styles.modes, width > 700 && { gap: 16 }]}>
            {MODES.map((m) => (
              <ModeButton key={m} size={modeSize} mode={m} label={t(`mode.${m}`)} selected={!freeMode && mode === m} onPress={() => updateSettings({ mode: m, freeMode: false })} />
            ))}
          </View>
        ) : null}
      </SafeAreaView>
      <WorldLife trigger={null} quiet={phase === 'end' || mode === 'hidden' && stage < 2} />
      <BigNumber show={bigNum} />
      <RainbowMist k={hideKey === null ? 0 : roundNo * 100 + idx + 1} />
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
  faceOnly: { alignItems: 'center' },
  narrowBubble: { paddingHorizontal: 16, paddingTop: 6 },
  boardArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  shadow: { position: 'absolute', backgroundColor: 'rgba(54,80,66,0.16)' },
  nameTag: { position: 'absolute', width: 180, minHeight: 40, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW.soft },
  nameTagText: { fontSize: 20, fontWeight: '800', color: TONE.ink, textAlign: 'center' },
  modes: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingBottom: 10, paddingTop: 14 },
  endBar: { position: 'absolute', left: 0, right: 0, bottom: 24, flexDirection: 'row', justifyContent: 'center', gap: 28 },
});

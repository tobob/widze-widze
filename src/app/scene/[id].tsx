import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { namesOf } from '@/art/art';
import { playSfx } from '@/audio/sound';
import { Backdrop } from '@/components/backdrop';
import { EdytaBubble, useEdyta } from '@/components/bubble';
import { EyeIcon, GridIcon, HomeIcon, ReplayIcon } from '@/components/icons';
import { ItemView } from '@/components/item-view';
import { RoundButton } from '@/components/round-button';
import { Sparkle, type Burst } from '@/components/sparkle';
import { TONE } from '@/constants/ui';
import { ITEMS } from '@/game/items';
import { makeRound } from '@/game/prompts';
import { sceneById } from '@/game/scenes';
import { useEdytaMoves } from '@/game/use-edyta-moves';
import { useMusic } from '@/hooks/use-music';
import { itemName, promptText, useT } from '@/i18n';
import { updateSettings, useSettings } from '@/storage/store';
import { say, sayPrompt, stopVoice } from '@/voice';

const FOUND_PAUSE_MS = 1800;
const NAME_MS = 1700;
const HINT_AFTER_MISSES = 3;

export default function SceneScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scene = sceneById(id);
  if (!scene || !scene.ready) return null;
  return <Play key={scene.id} sceneId={scene.id} />;
}

function Play({ sceneId }: { sceneId: string }) {
  const scene = sceneById(sceneId)!;
  const { lang, t } = useT();
  const { freeMode } = useSettings();
  useMusic('play_loop_calm');
  const { width } = useWindowDimensions();
  const edyta = useEdyta();
  const moves = useEdytaMoves(edyta);

  const [round, setRound] = useState(() => makeRound(scene));
  const [idx, setIdx] = useState(0);
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<'ask' | 'found' | 'end'>('ask');
  const [override, setOverride] = useState<string | null>(null);
  const [reacts, setReacts] = useState<Record<string, number>>({});
  const [burst, setBurst] = useState<Burst | null>(null);
  const [board, setBoard] = useState({ w: 0, h: 0 });
  const serial = useRef(0);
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

  const bubbleText = override ?? (phase === 'end' ? t('end.text') : prompt ? promptText(prompt.kind, prompt.key, lang) : '');
  const hintItem = prompt && phase === 'ask' && misses >= HINT_AFTER_MISSES ? prompt.targets[0] : null;

  const showText = useCallback(
    (text: string, ms = NAME_MS) => {
      setOverride(text);
      later(() => setOverride(null), ms);
    },
    [later],
  );

  const next = useCallback(() => {
    setMisses(0);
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
    if (phase === 'found') return;
    const item = ITEMS[pl.item];
    setReacts((r) => ({ ...r, [pl.item]: (r[pl.item] ?? 0) + 1 }));
    const right = prompt && prompt.targets.includes(pl.item);
    if (right) {
      setPhase('found');
      serial.current += 1;
      setBurst({ k: serial.current, x: cx, y: cy });
      playSfx('correct');
      moves.hop();
      const n = serial.current % 3;
      showText(t(`praise.${n}`), FOUND_PAUSE_MS);
      say(`praise.${n}`);
      later(next, FOUND_PAUSE_MS);
      return;
    }
    playSfx('pop');
    say(`item.${item.slug}`);
    showText(itemName(namesOf(item.slug), lang));
    if (prompt && phase === 'ask') setMisses((m) => m + 1);
  };

  const again = () => {
    stopVoice();
    timers.current.forEach(clearTimeout);
    night.set(withTiming(0, { duration: 600 }));
    setRound(makeRound(scene));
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
                  </View>
                );
              })}
              <Sparkle burst={burst} />
            </View>
          ) : null}
        </View>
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
  endBar: { position: 'absolute', left: 0, right: 0, bottom: 24, flexDirection: 'row', justifyContent: 'center', gap: 28 },
});

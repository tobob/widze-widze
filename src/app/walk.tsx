/**
 * "A colourful walk": five things to spot outside or from the window, ticked by a grown-up. The set follows the
 * season (from the month on the device). Nothing is stored; a new visit shows the next five.
 */
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { playSfx } from '@/audio/sound';
import { Art, namesOf } from '@/art/art';
import { AppText } from '@/components/app-text';
import { Backdrop } from '@/components/backdrop';
import { EdytaBubble, useEdyta } from '@/components/bubble';
import { HomeIcon } from '@/components/icons';
import { RoundButton } from '@/components/round-button';
import { SHADOW, TONE } from '@/constants/ui';
import { ITEMS } from '@/game/items';
import { SCENES } from '@/game/scenes';
import { season, type Season } from '@/game/season';
import { useEdytaMoves } from '@/game/use-edyta-moves';
import { Sparkle, type Burst } from '@/components/sparkle';
import { say } from '@/voice';
import { useMusic } from '@/hooks/use-music';
import { useTilt } from '@/hooks/use-tilt';
import { itemName, useT } from '@/i18n';

const EVERYDAY = ['dog', 'cat', 'tree', 'cloud', 'sun'];
const BY_SEASON: Record<Season, string[]> = {
  winter: ['sikora-bogatka', 'snowflake', 'fox', 'squirrel'],
  spring: ['bee', 'butterfly', 'chick', 'tulipan', 'stokrotka'],
  summer: ['bee', 'butterfly', 'ladybug', 'snail', 'duck'],
  autumn: ['kasztan', 'acorn', 'hedgehog', 'squirrel', 'pumpkin'],
};

export default function Walk() {
  const { t, lang } = useT();
  const edyta = useEdyta();
  useMusic('play_loop_calm');
  const { tilt, sensor } = useTilt();
  const moves = useEdytaMoves(edyta);
  const { width, height } = useWindowDimensions();
  const [round, setRound] = useState(0);
  const [praise, setPraise] = useState<number | null>(null);
  const [burst, setBurst] = useState<Burst | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const list = useMemo(() => {
    const pool = BY_SEASON[season(new Date().getMonth())].filter((id) => ITEMS[id]);
    const every = EVERYDAY.filter((id) => ITEMS[id]);
    const day = new Date().getDate() + round * 3;
    return [
      every[day % every.length],
      pool[day % pool.length],
      every[(day + 2) % every.length],
      pool[(day + 1) % pool.length],
      every[(day + 4) % every.length],
    ].filter((v, i, a) => a.indexOf(v) === i);
  }, [round]);
  const [seen, setSeen] = useState<string[]>([]);
  const toggle = (id: string) => {
    if (praise !== null) return;
    playSfx('pop');
    const on = seen.includes(id);
    const next = on ? seen.filter((x) => x !== id) : [...seen, id];
    setSeen(next);
    if (on) return;
    if (next.length === list.length) {
      // all spotted: Edyta praises, a few sparkles, then a fresh five (the walk never ends in a dead screen)
      const k = round % 3;
      setPraise(k);
      say(`praise.${k}`);
      moves.hop();
      moves.talk();
      setBurst({ k: round + 1, x: width / 2, y: height * 0.45 });
      timer.current = setTimeout(() => {
        setRound((r) => r + 1);
        setSeen([]);
        setPraise(null);
      }, 3200);
    } else {
      say(`item.${ITEMS[id].slug}`);
      moves.talk();
    }
  };
  return (
    <View style={styles.root}>
      {sensor}
      <Backdrop palette={SCENES[0].palette} tilt={tilt} />
      <SafeAreaView style={styles.fill}>
        <View style={styles.top}>
          <RoundButton label={t('ui.home')} onPress={() => router.back()} size={60}>
            <HomeIcon />
          </RoundButton>
        </View>
        <View style={styles.bubble}>
          <EdytaBubble text={praise !== null ? t(`praise.${praise}`) : t('walk.hint')} state={edyta} size={96} />
        </View>
        <View style={styles.list}>
          {list.map((id, n) => {
            const item = ITEMS[id];
            const name = itemName(namesOf(item.slug), lang);
            const on = seen.includes(id);
            return (
              <Animated.View key={`${round}-${id}`} entering={FadeInDown.delay(150 * n).duration(500)}>
                <Pressable
                  onPress={() => toggle(id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={name}
                  style={[styles.card, on && styles.cardOn]}
                >
                  <Art slug={item.slug} size={92} />
                  <AppText style={styles.name}>{name}</AppText>
                  <View style={[styles.tick, on && styles.tickOn]}>{on ? <AppText style={styles.tickText}>✓</AppText> : null}</View>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </SafeAreaView>
      <Sparkle burst={burst} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { paddingHorizontal: 16, paddingTop: 4 },
  bubble: { paddingHorizontal: 16, paddingTop: 8 },
  list: { flex: 1, justifyContent: 'center', gap: 14, paddingHorizontal: 24 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    minHeight: 112,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 18,
    boxShadow: SHADOW.soft,
  },
  cardOn: { backgroundColor: TONE.leafTint },
  name: { flex: 1, fontSize: 30, fontWeight: '800', color: TONE.ink },
  tick: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
    borderColor: TONE.inkSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickOn: { backgroundColor: TONE.leaf, borderColor: TONE.leafDeep },
  tickText: { fontSize: 32, fontWeight: '900', color: TONE.white },
});

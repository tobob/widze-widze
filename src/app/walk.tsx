/**
 * "A colourful walk": five things to spot outside or from the window, ticked by a grown-up. The set follows the
 * season (from the month on the device). Nothing is stored; a new visit shows the next five.
 */
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import Svg, { Circle, Rect } from "react-native-svg";

import { playSfx } from "@/audio/sound";
import { Art, namesOf } from "@/art/art";
import { AppText } from "@/components/app-text";
import { EdytaBubble, useEdyta } from "@/components/bubble";
import { HEADROOM, ModeScreen } from "@/components/mode-screen";
import { SHADOW, TONE } from "@/constants/ui";
import { ITEMS } from "@/game/items";
import { settingsStore, updateSettings } from "@/storage/store";
import { seededPick } from "@/game/shuffle";
import { season, type Season } from "@/game/season";
import { useEdytaMoves } from "@/game/use-edyta-moves";
import { Sparkle, type Burst } from "@/components/sparkle";
import { say } from "@/voice";
import { itemName, useT } from "@/i18n";

const EVERYDAY = ["dog", "cat", "tree", "cloud", "sun", "car", "bicycle", "autobus", "lawka", "golab", "wrobel", "flower", "blok", "hulajnoga", "zjezdzalnia", "bee"];
const BY_SEASON: Record<Season, string[]> = {
  winter: ["sikora-bogatka", "snowflake", "fox", "squirrel", "sanki", "mitten", "scarf", "sople"],
  spring: ["bee", "butterfly", "chick", "tulipan", "stokrotka", "krokus", "bocian", "wazka"],
  summer: ["bee", "butterfly", "ladybug", "snail", "duck", "slonecznik", "dmuchawiec", "frog"],
  autumn: ["kasztan", "acorn", "hedgehog", "squirrel", "pumpkin", "mushroom", "umbrella", "boot"],
};

/** Five things: two from the season, three from everyday life, in a seeded order. */
function makeWalkList(seed: number): string[] {
  const pool = BY_SEASON[season(new Date().getMonth())].filter((id) => ITEMS[id]);
  const every = EVERYDAY.filter((id) => ITEMS[id]);
  const mix = [...seededPick(pool, 2, seed), ...seededPick(every, 3, seed + 1)];
  return seededPick(mix, mix.length, seed + 2);
}

export default function Walk() {
  const { t, lang } = useT();
  const edyta = useEdyta();
  const moves = useEdytaMoves(edyta);
  const { width, height } = useWindowDimensions();
  const [round, setRound] = useState(0);
  const [praise, setPraise] = useState<number | null>(null);
  const [burst, setBurst] = useState<Burst | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  // the list is kept on the device until a grown-up picks new things (the walk may be long, the app closed in between)
  const [list, setList] = useState<string[]>(() => {
    const saved = settingsStore.get().walk;
    const ok = saved?.ids.filter((id) => ITEMS[id]) ?? [];
    return saved && ok.length === saved.ids.length && ok.length > 0 ? ok : makeWalkList(new Date().getTime());
  });
  const [seen, setSeen] = useState<string[]>(() => {
    const saved = settingsStore.get().walk;
    return saved ? saved.seen.filter((id) => saved.ids.includes(id)) : [];
  });
  useEffect(() => {
    if (!settingsStore.get().walk) updateSettings({ walk: { ids: list, seen } });
    // only the first save of a fresh list; later changes are saved where they happen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pickNew = () => {
    if (praise !== null) return;
    playSfx("pop");
    const ids = makeWalkList(new Date().getTime());
    setList(ids);
    setSeen([]);
    setRound((r) => r + 1);
    updateSettings({ walk: { ids, seen: [] } });
  };
  const toggle = (id: string) => {
    if (praise !== null) return;
    playSfx("pop");
    const on = seen.includes(id);
    const next = on ? seen.filter((x) => x !== id) : [...seen, id];
    setSeen(next);
    updateSettings({ walk: { ids: list, seen: next } });
    if (on) return;
    if (next.length === list.length) {
      // all spotted: Edyta praises and a few sparkles; the list stays (ticked) until a grown-up picks new things
      const k = round % 3;
      setPraise(k);
      say(`praise.${k}`);
      moves.hop();
      moves.talk();
      setBurst({ k: round + 1, x: width / 2, y: height * 0.45 });
      timer.current = setTimeout(() => setPraise(null), 3200);
    } else {
      say(`item.${ITEMS[id].slug}`);
      moves.talk();
    }
  };
  return (
    <ModeScreen scene={0} overlay={<Sparkle burst={burst} />}>
      <View style={styles.bubble}>
        <EdytaBubble
          text={praise !== null ? t(`praise.${praise}`) : t("walk.hint")}
          state={edyta}
          size={96}
          headroom={HEADROOM}
        />
      </View>
      <ScrollView style={styles.listScroll} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {list.map((id, n) => {
          const item = ITEMS[id];
          const name = itemName(namesOf(item.slug), lang);
          const on = seen.includes(id);
          return (
            <Animated.View
              key={`${round}-${id}`}
              entering={FadeInDown.delay(150 * n).duration(500)}
            >
              <Pressable
                onPress={() => toggle(id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={name}
                style={[styles.card, on && styles.cardOn]}
              >
                <Art slug={item.slug} size={92} />
                {/* one word shrinks to fit instead of breaking in the middle */}
                <AppText style={styles.name} numberOfLines={name.includes(" ") ? 2 : 1} adjustsFontSizeToFit minimumFontScale={0.6}>
                  {name}
                </AppText>
                <View style={[styles.tick, on && styles.tickOn]}>
                  {on ? <AppText style={styles.tickText}>✓</AppText> : null}
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
      </ScrollView>
      <View style={styles.shuffleRow}>
        <Pressable
          onPress={pickNew}
          accessibilityRole="button"
          accessibilityLabel={t("walk.shuffle")}
          style={({ pressed }) => [styles.shuffle, pressed && { opacity: 0.85 }]}
        >
          <Svg width={30} height={30} viewBox="0 0 48 48">
            <Rect x={7} y={7} width={34} height={34} rx={9} fill="#FFFFFF" stroke={TONE.ink} strokeWidth={3} strokeLinejoin="round" />
            <Circle cx={17} cy={17} r={3} fill={TONE.ink} />
            <Circle cx={24} cy={24} r={3} fill={TONE.ink} />
            <Circle cx={31} cy={31} r={3} fill={TONE.ink} />
          </Svg>
          <AppText style={styles.shuffleText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {t("walk.shuffle")}
          </AppText>
        </Pressable>
      </View>
    </ModeScreen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { paddingHorizontal: 16, paddingTop: 4 },
  bubble: { paddingHorizontal: 16, paddingTop: 8 },
  listScroll: { flex: 1 },
  list: { flexGrow: 1, justifyContent: "center", gap: 14, paddingHorizontal: 24, paddingVertical: 12 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    minHeight: 112,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 18,
    boxShadow: SHADOW.soft,
  },
  shuffleRow: { alignItems: "center", paddingTop: 6, paddingBottom: 18 },
  shuffle: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 60, maxWidth: "88%", paddingHorizontal: 26, borderRadius: 30, backgroundColor: "rgba(255,255,255,0.95)", boxShadow: SHADOW.soft },
  shuffleText: { fontSize: 20, fontWeight: "800", color: TONE.ink, flexShrink: 1 },
  cardOn: { backgroundColor: TONE.leafTint },
  name: { flex: 1, fontSize: 30, fontWeight: "800", color: TONE.ink },
  tick: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
    borderColor: TONE.inkSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  tickOn: { backgroundColor: TONE.leaf, borderColor: TONE.leafDeep },
  tickText: { fontSize: 32, fontWeight: "900", color: TONE.white },
});

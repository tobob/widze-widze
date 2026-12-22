/**
 * "Find it in your room": Edyta asks for something of one colour, the phone waits (no camera, no photos, no timer),
 * and a grown-up taps "We found it!". Put the phone down and look around together.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";

import { playSfx } from "@/audio/sound";
import { Art } from "@/art/art";
import { AppText } from "@/components/app-text";
import { EdytaBubble, useEdyta } from "@/components/bubble";
import { HEADROOM, ModeScreen } from "@/components/mode-screen";
import { SHADOW, TONE } from "@/constants/ui";
import { ITEMS } from "@/game/items";
import { PICTURE, PICTURE_GAP, PICTURE_PAD, pictureSize } from "@/game/room-layout";
import type { ColourId } from "@/game/types";
import { useEdytaMoves } from "@/game/use-edyta-moves";
import { sayChain, stopVoice } from "@/voice";
import { useT } from "@/i18n";

export const COLOUR_HEX: Record<ColourId, string> = {
  red: "#E5534B",
  yellow: "#F6C945",
  blue: "#4A90D9",
  green: "#5BB36A",
  orange: "#F28C38",
  purple: "#9B6BC9",
  pink: "#F29BB8",
  brown: "#9C6B4A",
  white: "#FFFFFF",
  black: "#4B4453",
};
const ASK: ColourId[] = [
  "red",
  "yellow",
  "blue",
  "green",
  "orange",
  "purple",
  "pink",
  "brown",
  "white",
];

/** Things to look for besides colours: shapes, sizes, materials and a few "something that..." (text keys room.q.<id>). */
const OTHER = ["round", "wood", "square", "plush", "triangle", "metal", "big", "rolls", "tiny", "glass", "long", "cloth", "sound", "warm", "buttons"] as const;
type OtherId = (typeof OTHER)[number];
type Challenge = { kind: "colour"; id: ColourId } | { kind: "other"; id: OtherId };
const INK = TONE.ink;
const st = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** A simple big picture for a challenge that is not a colour. */
function Glyph({ id, size }: { id: OtherId; size: number }) {
  if (id === "plush") return <Art slug={ITEMS.teddy.slug} size={size} />;
  if (id === "rolls") return <Art slug={ITEMS.ball.slug} size={size} />;
  if (id === "warm") return <Art slug={ITEMS.sun.slug} size={size} />;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {id === "round" ? <Circle cx={50} cy={50} r={36} fill="#F6C945" {...st} /> : null}
      {id === "square" ? <Rect x={16} y={16} width={68} height={68} rx={8} fill="#4A90D9" {...st} /> : null}
      {id === "triangle" ? <Path d="M50 14 L88 82 L12 82 Z" fill="#F29BB8" {...st} /> : null}
      {id === "long" ? <Rect x={6} y={40} width={88} height={20} rx={10} fill="#5BB36A" {...st} /> : null}
      {id === "big" ? <Circle cx={50} cy={50} r={44} fill="#9B6BC9" {...st} /> : null}
      {id === "tiny" ? <Circle cx={50} cy={50} r={9} fill="#9B6BC9" {...st} /> : null}
      {id === "wood" ? (
        <G>
          <Rect x={12} y={22} width={76} height={56} rx={10} fill="#C68E5B" {...st} />
          <Path d="M24 40 C40 34 58 46 76 38 M24 52 C42 48 56 58 76 52 M24 64 C40 60 58 68 76 62" fill="none" stroke="#8A5A33" strokeWidth={3.5} strokeLinecap="round" />
        </G>
      ) : null}
      {id === "metal" ? (
        <G>
          <Rect x={14} y={24} width={72} height={52} rx={12} fill="#B9C2CC" {...st} />
          <Path d="M24 34 L44 34 M24 44 L34 44" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
        </G>
      ) : null}
      {id === "glass" ? (
        <G>
          <Path d="M30 14 H70 L66 84 H34 Z" fill="#CDE9F8" {...st} />
          <Path d="M40 24 L42 70" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
        </G>
      ) : null}
      {id === "cloth" ? (
        <G>
          <Rect x={14} y={14} width={72} height={72} rx={8} fill="#F29BB8" {...st} />
          <Path d="M14 38 H86 M14 62 H86 M38 14 V86 M62 14 V86" stroke="#FFFFFF" strokeWidth={3.5} />
        </G>
      ) : null}
      {id === "sound" ? (
        <G>
          <Path d="M16 40 H32 L52 22 V78 L32 60 H16 Z" fill="#F6C945" {...st} />
          <Path d="M64 38 C72 46 72 54 64 62 M72 28 C86 42 86 58 72 72" fill="none" {...st} strokeWidth={5} />
        </G>
      ) : null}
      {id === "buttons" ? (
        <G>
          <Circle cx={50} cy={50} r={38} fill="#E5534B" {...st} />
          <Circle cx={39} cy={42} r={5} fill={INK} />
          <Circle cx={61} cy={42} r={5} fill={INK} />
          <Circle cx={39} cy={60} r={5} fill={INK} />
          <Circle cx={61} cy={60} r={5} fill={INK} />
        </G>
      ) : null}
    </Svg>
  );
}

export default function Room() {
  const { t } = useT();
  const edyta = useEdyta();
  const [i, setI] = useState(0);
  // colours and other things take turns; each visit starts somewhere else
  const order = useMemo<Challenge[]>(() => {
    const start = new Date().getDate();
    const out: Challenge[] = [];
    for (let n = 0; n < Math.max(ASK.length, OTHER.length); n++) {
      out.push({ kind: "colour", id: ASK[(start + n) % ASK.length] });
      out.push({ kind: "other", id: OTHER[(start + n * 4) % OTHER.length] });
    }
    return out;
  }, []);
  const ch = order[i % order.length];
  const moves = useEdytaMoves(edyta);
  // large system text: the picture shrinks first, then the middle scrolls; nothing is ever drawn over the texts
  const [area, setArea] = useState(0);
  const [hint, setHint] = useState(0);
  const size = pictureSize(area, hint);
  const round = { width: size, height: size, borderRadius: size / 2 };
  const scroll = useRef<ScrollViewInstance>(null);
  useEffect(() => scroll.current?.scrollTo({ y: 0, animated: false }), [i]);
  // Edyta asks aloud for the new thing (after the praise, so neither cuts the other off)
  const [praise, setPraise] = useState<string | null>(null);
  useEffect(() => {
    const ids = [...(praise ? [praise] : []), ...(ch.kind === "other" ? [`room.q.${ch.id}`] : [])];
    const tm = setTimeout(() => sayChain(ids), praise ? 0 : 500);
    return () => clearTimeout(tm);
  }, [i, ch, praise]);
  useEffect(() => stopVoice, []);
  const next = () => {
    playSfx("correct");
    setPraise(`praise.${i % 3}`);
    moves.hop();
    setI((n) => n + 1);
  };
  return (
    <ModeScreen scene={2}>
      <View style={styles.bubble}>
        <EdytaBubble
          text={ch.kind === "colour" ? t("room.ask").replace("{x}", t(`colour.${ch.id}`)) : t(`room.q.${ch.id}`)}
          state={edyta}
          size={96}
          headroom={HEADROOM}
        />
      </View>
      <ScrollView
        ref={scroll}
        style={styles.middle}
        contentContainerStyle={styles.centre}
        alwaysBounceVertical={false}
        onLayout={(e) => setArea(e.nativeEvent.layout.height)}
      >
        {ch.kind === "colour" ? (
          <Animated.View key={`c-${ch.id}-${i}`} entering={ZoomIn.duration(600)} style={[styles.swatch, round, { backgroundColor: COLOUR_HEX[ch.id] }]} />
        ) : (
          <Animated.View key={`o-${ch.id}-${i}`} entering={ZoomIn.duration(600)} style={[styles.glyphCard, round]}>
            <Glyph id={ch.id} size={Math.round((size * 170) / PICTURE)} />
          </Animated.View>
        )}
        <Animated.View entering={FadeIn.delay(600)} onLayout={(e) => setHint(e.nativeEvent.layout.height)}>
          <AppText style={styles.hint}>{t("room.hint")}</AppText>
        </Animated.View>
      </ScrollView>
      <View style={styles.bottom}>
        <Pressable
          onPress={next}
          accessibilityRole="button"
          accessibilityLabel={t("room.found")}
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
        >
          <AppText style={styles.btnText}>{t("room.found")}</AppText>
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
  middle: { flex: 1 },
  centre: { flexGrow: 1, alignItems: "center", justifyContent: "center", gap: PICTURE_GAP, paddingVertical: PICTURE_PAD },
  swatch: {
    borderWidth: 8,
    borderColor: TONE.ink,
    boxShadow: SHADOW.lifted,
  },
  glyphCard: { backgroundColor: "rgba(255,255,255,0.95)", alignItems: "center", justifyContent: "center", boxShadow: SHADOW.lifted },
  hint: {
    fontSize: 24,
    fontWeight: "700",
    color: TONE.ink,
    textAlign: "center",
    marginHorizontal: 24,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 26,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  bottom: { alignItems: "center", paddingTop: 8, paddingBottom: 28 },
  btn: {
    minWidth: 280,
    minHeight: 84,
    borderRadius: 42,
    backgroundColor: TONE.leaf,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    boxShadow: SHADOW.lifted,
  },
  btnText: { fontSize: 28, fontWeight: "800", color: TONE.white },
});

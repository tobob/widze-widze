/**
 * Album: a quiet picture book of the things the child has found in scenes. No counts, no percentages, no
 * "collect them all", nothing locked. Tap a picture: its name is spoken and it moves the way it does in the game.
 */
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { namesOf } from "@/art/art";
import { AppText } from "@/components/app-text";
import { EdytaBubble, useEdyta } from "@/components/bubble";
import { HEADROOM, ModeScreen } from "@/components/mode-screen";
import { ItemView } from "@/components/item-view";
import { SHADOW, TONE } from "@/constants/ui";
import { ITEMS } from "@/game/items";
import { itemName, useT } from "@/i18n";
import { useSettings } from "@/storage/store";
import { say } from "@/voice";

export default function Album() {
  const { t, lang } = useT();
  const edyta = useEdyta();
  const { found } = useSettings();
  const [react, setReact] = useState<Record<string, number>>({});
  const ids = found.filter((id) => ITEMS[id]);
  return (
    <ModeScreen scene={0} music="menu_loop">
      {ids.length === 0 ? (
        <View style={styles.bubble}>
          <EdytaBubble text={t("album.empty")} state={edyta} size={110} headroom={HEADROOM} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.grid}>
            <View style={styles.head}>
              <EdytaBubble text={t('mode.album')} state={edyta} size={84} headroom={0} />
            </View>
          {ids.map((id) => {
            const item = ITEMS[id];
            const name = itemName(namesOf(item.slug), lang);
            return (
              <View key={id} style={styles.cell}>
                <View style={styles.pic}>
                  <ItemView
                    slug={item.slug}
                    size={110}
                    reaction={item.reaction}
                    react={react[id] ?? 0}
                    hint={false}
                    label={name}
                    onTap={() => {
                      say(`item.${item.slug}`);
                      setReact((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 }));
                    }}
                  />
                </View>
                <AppText style={styles.name}>{name}</AppText>
              </View>
            );
          })}
        </ScrollView>
      )}
    </ModeScreen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { paddingHorizontal: 16, paddingTop: 4 },
  bubble: { paddingHorizontal: 16, paddingTop: 24 },
  head: { width: '100%', paddingHorizontal: 6 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 14,
    padding: 18,
  },
  cell: {
    width: 150,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 26,
    paddingVertical: 10,
    boxShadow: SHADOW.soft,
  },
  pic: { width: 110, height: 110 },
  name: {
    fontSize: 18,
    fontWeight: "800",
    color: TONE.ink,
    textAlign: "center",
    paddingHorizontal: 6,
    marginTop: 6,
  },
});

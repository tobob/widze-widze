import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { HomeIcon } from '@/components/icons';
import { ParentalGate } from '@/components/parental-gate';
import { RoundButton } from '@/components/round-button';
import { RADIUS, TONE } from '@/constants/ui';
import { appPageUrl, feedbackUrl, openExternal, siteUrl } from '@/feedback';
import { useMusic } from '@/hooks/use-music';
import { hasVoice, LANGS, languageName, setLanguage, trf, useT } from '@/i18n';
import { updateSettings, useSettings, type Settings } from '@/storage/store';

function Row({ label, detail, k }: { label: string; detail?: string; k: keyof Pick<Settings, 'music' | 'edytaReads' | 'freeMode' | 'unlockAll'> }) {
  const settings = useSettings();
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <AppText style={styles.rowLabel}>{label}</AppText>
        {detail ? <AppText style={styles.rowDetail}>{detail}</AppText> : null}
      </View>
      <Switch value={settings[k]} onValueChange={(v) => updateSettings({ [k]: v })} trackColor={{ true: '#8FCB93' }} />
    </View>
  );
}

function Pill({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
      <AppText style={styles.pillText}>{label}</AppText>
    </Pressable>
  );
}

/** Grown-ups' area, behind the parental gate (hold 3 s, then a multiplication in words). */
export default function Parents() {
  const { lang, t } = useT();
  const [passed, setPassed] = useState(false);
  const { perfMode } = useSettings();
  const [leave, setLeave] = useState<string | null>(null);
  useMusic(null);
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.fill}>
        <View style={styles.top}>
          <RoundButton label={t('ui.home')} onPress={() => router.back()} size={60}>
            <HomeIcon />
          </RoundButton>
        </View>
        {!passed ? (
          <View style={styles.gate}>
            <ParentalGate onPass={() => setPassed(true)} onFail={() => router.back()} />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            <AppText style={styles.h1}>{t('ui.parents')}</AppText>
            <View style={styles.card}>
              {hasVoice(lang) ? <Row label={t('ui.edytaReads')} detail={t('ui.edytaReadsDetail')} k="edytaReads" /> : null}
              <Row label={t('ui.freeMode')} detail={t('ui.freeModeDetail')} k="freeMode" />
              <Row label={t('ui.music')} k="music" />
              <View style={styles.rowText}>
                <AppText style={styles.rowLabel}>{t('ui.liteMode')}</AppText>
                <AppText style={styles.rowDetail}>{t('ui.liteModeDetail')}</AppText>
              </View>
              <View style={styles.langs}>
                {(['auto', 'lite'] as const).map((m) => (
                  <Pressable
                    key={m}
                    // back to Auto forgets what was measured before, so the next start looks again
                    onPress={() => updateSettings(m === 'auto' && perfMode === 'lite' ? { perfMode: m, autoLite: false } : { perfMode: m })}
                    accessibilityRole="button"
                    accessibilityState={{ selected: m === perfMode }}
                    style={[styles.lang, m === perfMode && styles.langOn]}
                  >
                    <AppText style={[styles.langText, m === perfMode && styles.langTextOn]}>{t(m === 'auto' ? 'ui.liteAuto' : 'ui.liteOn')}</AppText>
                  </Pressable>
                ))}
              </View>
              <Row label={t('ui.unlockAll')} detail={t('ui.unlockAllDetail')} k="unlockAll" />
              <Pill label={t('ui.clearAlbum')} onPress={() => updateSettings({ found: [] })} />
              <Pill
                label={t('ui.guideAgain')}
                onPress={() => {
                  router.back();
                  setTimeout(() => router.push('/tutorial'), 450);
                }}
              />
            </View>
            <View style={styles.card}>
              <AppText style={styles.h2}>{t('ui.languageTitle')}</AppText>
              <View style={styles.langs}>
                {LANGS.map((code) => (
                  <Pressable key={code} onPress={() => setLanguage(code)} accessibilityRole="button" accessibilityState={{ selected: code === lang }} style={[styles.lang, code === lang && styles.langOn]}>
                    <AppText style={[styles.langText, code === lang && styles.langTextOn]}>{languageName(code)}</AppText>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.card}>
              <AppText style={styles.h2}>{t('ui.aboutTitle')}</AppText>
              <AppText style={styles.p}>{t('ui.about')}</AppText>
              <AppText style={styles.h2}>{t('ui.safetyTitle')}</AppText>
              <AppText style={styles.p}>{t('ui.safety')}</AppText>
              <AppText style={styles.rowDetail}>
                {t('ui.version')} {version}
              </AppText>
            </View>
            <View style={styles.card}>
              <AppText style={styles.h2}>{t('ui.siteTitle')}</AppText>
              <Pill label={t('ui.siteSupport')} onPress={() => setLeave(appPageUrl('support'))} />
              <Pill label={t('ui.sitePrivacy')} onPress={() => setLeave(appPageUrl('privacy'))} />
              <Pill label={t('ui.siteTerms')} onPress={() => setLeave(appPageUrl('terms'))} />
              <Pill label={t('ui.feedback')} onPress={() => setLeave(feedbackUrl())} />
            </View>
            <View style={styles.card}>
              <AppText style={styles.h2}>{t('ui.moreTitle')}</AppText>
              <Pill label={t('ui.moreSite')} onPress={() => setLeave(siteUrl())} />
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
      {leave ? (
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <AppText style={styles.h1}>{t('ui.leaveTitle')}</AppText>
            <AppText style={styles.p}>{trf(Platform.OS === 'ios' ? 'ui.leave' : 'ui.leaveAndroid', { url: leave.replace(/^https?:\/\//, '').replace(/[?#].*$/, '') })}</AppText>
            <Pill
              label={t('ui.open')}
              onPress={() => {
                const url = leave;
                setLeave(null);
                setTimeout(() => openExternal(url), 350);
              }}
            />
            <Pill label={t('ui.cancel')} onPress={() => setLeave(null)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.plumTint },
  fill: { flex: 1 },
  top: { paddingHorizontal: 16, paddingTop: 4, alignItems: 'flex-start' },
  gate: { flex: 1, justifyContent: 'center', paddingBottom: 60 },
  content: { padding: 20, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  h1: { fontSize: 26, fontWeight: '700', textAlign: 'center' },
  h2: { fontSize: 19, fontWeight: '700', marginTop: 4 },
  p: { fontSize: 16, lineHeight: 23 },
  card: { backgroundColor: TONE.white, borderRadius: RADIUS.card, padding: 18, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 18 },
  rowDetail: { fontSize: 14, color: TONE.inkSoft },
  pill: { minHeight: 52, borderRadius: RADIUS.pill, backgroundColor: TONE.plumTint, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  pillText: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  pressed: { transform: [{ scale: 0.97 }] },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  lang: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.pill, backgroundColor: TONE.plumTint },
  langOn: { backgroundColor: '#8FCB93' },
  langText: { fontSize: 16 },
  langTextOn: { color: TONE.white, fontWeight: '700' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(75, 68, 83, 0.28)', justifyContent: 'center', padding: 20 },
  dialog: { backgroundColor: TONE.white, borderRadius: RADIUS.card, padding: 22, gap: 14, maxWidth: 520, width: '100%', alignSelf: 'center' },
});

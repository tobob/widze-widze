/** Links in the grown-ups' area (behind the parental gate). The app itself makes no network requests. */
import { Linking } from 'react-native';

import { getLang } from '@/i18n';

/** Languages of the pastelki.club site (17); anything else gets the English page. */
const SITE_LANGS = ['pl', 'en', 'de', 'fr', 'it', 'es', 'pt', 'nl', 'cs', 'sk', 'hu', 'ro', 'sv', 'tr', 'uk', 'ja', 'zh'];
const lang = () => (SITE_LANGS.includes(getLang()) ? getLang() : 'en');

export const APP_SLUG = 'widze-widze';
/** Support, privacy and terms live on pastelki.club (pl/en; other languages redirect to en). */
export const appPageUrl = (page: 'support' | 'privacy' | 'terms') => `https://pastelki.club/${lang()}/apps/${APP_SLUG}/${page}`;
export const feedbackUrl = () => `https://pastelki.club/${lang()}/feedback?app=${APP_SLUG}&utm_source=${APP_SLUG}&utm_medium=app`;
export const siteUrl = () => `https://pastelki.club/${lang()}/?utm_source=${APP_SLUG}`;

export async function openExternal(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    // the grown-up can try again
  }
}

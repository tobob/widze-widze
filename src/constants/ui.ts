import { Platform } from 'react-native';

/** Pastelki tokens (pastelki/frontend/src/brand/tokens.ts): copied, never invented. */
export const TONE = {
  ink: '#4B4453',
  inkSoft: '#6E6677',
  cream: '#FFF8EC',
  cream200: '#FDEFD7',
  white: '#FFFFFF',
  night: '#2E2A3F',
  berry: '#E5534B', berryDeep: '#C23A33', berryTint: '#FDE7E4',
  sun: '#F6C945', sunSoft: '#FBE59E', sunTint: '#FEF6D8',
  sky: '#4A90D9', skySoft: '#A9CDF1', skyTint: '#E3F0FC',
  leaf: '#5BB36A', leafDeep: '#367842', leafSoft: '#AEDDB5', leafTint: '#E3F4E5',
  peach: '#F28C38', peachSoft: '#F9C79A', peachTint: '#FDEBDB',
  plum: '#9B6BC9', plumTint: '#F0E8F8',
  rose: '#F29BB8', roseTint: '#FDEBF1',
} as const;

export const FONT = Platform.select({ ios: 'ui-rounded', default: undefined });
export const RADIUS = { card: 28, pill: 999 } as const;
export const SHADOW = { soft: '0px 4px 14px rgba(75, 68, 83, 0.10)', lifted: '0px 10px 24px rgba(75, 68, 83, 0.16)' } as const;
/** Calm motion: every UI move 250-600 ms, nothing faster than 2 Hz. */
export const MOTION = { fast: 250, base: 400, slow: 600, react: 700 } as const;

import { SvgXml } from 'react-native-svg';

import { LIBRARY } from './library/svgs';

/** A Pastelki picture by slug (synced by tools/pastelki/sync.ts). Renders nothing if the slug was not synced. */
export function Art({ slug, size }: { slug: string; size: number }) {
  const e = (LIBRARY as Record<string, { svg: string }>)[slug];
  return e ? <SvgXml xml={e.svg} width={size} height={size} /> : null;
}

export const namesOf = (slug: string) => (LIBRARY as Record<string, { names: Record<string, string> }>)[slug]?.names;

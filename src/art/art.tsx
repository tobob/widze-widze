import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { LIBRARY } from './library/svgs';

/** A Pastelki picture by slug (overflow visible: some library pictures, e.g. the cow's ear, reach past the 100x100 box) (synced by tools/pastelki/sync.ts). Renders nothing if the slug was not synced. */
/** Library pictures are drawn in a 100x100 box but some parts reach outside it (the cow's ear, a tail tip): the box is
 * widened by 10 % on every side so nothing is cut, and the picture is drawn 1.2x larger, shifted back to its place. */
export const PAD = 0.1;
export const padded = (xml: string) => xml.replace(/viewBox="0 0 100 100"/, 'viewBox="-10 -10 120 120"');
export function PaddedSvg({ xml, size }: { xml: string; size: number }) {
  const full = size * (1 + 2 * PAD);
  return <SvgXml xml={padded(xml)} width={full} height={full} style={{ position: 'absolute', left: -size * PAD, top: -size * PAD }} />;
}

export function Art({ slug, size }: { slug: string; size: number }) {
  const e = (LIBRARY as Record<string, { svg: string }>)[slug];
  return e ? (
    <View style={{ width: size, height: size }}>
      <PaddedSvg xml={e.svg} size={size} />
    </View>
  ) : null;
}

export const namesOf = (slug: string) => (LIBRARY as Record<string, { names: Record<string, string> }>)[slug]?.names;


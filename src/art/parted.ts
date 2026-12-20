/**
 * Splits a Pastelki picture into layers so its parts can move on their own (breathing animals).
 * Library pictures are flat SVGs whose movable parts are top-level groups with ids `pk-head`, `pk-tail`, `pk-arm-*`,
 * `pk-ear-*`...; everything else is the body. Result: z-ordered layers, each a complete SVG document (the shared
 * <defs> are copied into every layer so clip paths keep working). Cached per slug.
 */
import { LIBRARY } from './library/svgs';

export type LayerKind = 'body' | 'head' | 'tail' | 'arm';
export type Layer = { kind: LayerKind; xml: string; /** pivot in 0..100 picture units (tail, arm) */ pivot: { x: number; y: number } };

const cache = new Map<string, Layer[] | null>();

function kindOf(id: string | undefined): LayerKind {
  if (!id) return 'body';
  if (id.startsWith('pk-head')) return 'head';
  if (id.startsWith('pk-tail')) return 'tail';
  if (id.startsWith('pk-arm') || id.startsWith('pk-wing')) return 'arm';
  return 'body';
}

/** Where a tail or an arm hangs from the body: of all coordinate pairs in the chunk, the one nearest the middle of the
 * picture (the free end of a tail is far from the middle, its root is close), so the part swings about its root. */
function pivotOf(xml: string): { x: number; y: number } {
  const pts: { x: number; y: number }[] = [];
  for (const m of xml.matchAll(/(-?\d+(?:\.\d+)?)[ ,]+(-?\d+(?:\.\d+)?)/g)) pts.push({ x: Number(m[1]), y: Number(m[2]) });
  for (const m of xml.matchAll(/\bcx="(-?\d+(?:\.\d+)?)"\s+cy="(-?\d+(?:\.\d+)?)"/g)) pts.push({ x: Number(m[1]), y: Number(m[2]) });
  const inBox = pts.filter((p) => p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100);
  if (!inBox.length) return { x: 50, y: 50 };
  return inBox.reduce((best, p) => (Math.hypot(p.x - 55, p.y - 58) < Math.hypot(best.x - 55, best.y - 58) ? p : best));
}

/** Layers of a picture, or null when it has no movable parts (then it is drawn whole). */
export function partsOf(slug: string): Layer[] | null {
  if (cache.has(slug)) return cache.get(slug)!;
  const svg = (LIBRARY as Record<string, { svg: string }>)[slug]?.svg;
  let out: Layer[] | null = null;
  if (svg) {
    const open = svg.match(/^<svg[^>]*>/)?.[0];
    const inner = open ? svg.slice(open.length, svg.lastIndexOf('</svg>')) : '';
    const defs = inner.match(/<defs>[\s\S]*?<\/defs>/)?.[0] ?? '';
    const body = inner.replace(defs, '');
    const chunks: string[] = [];
    const re = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g;
    let depth = 0;
    let startIdx = -1;
    let m: RegExpExecArray | null;
    while ((m = re.exec(body))) {
      const closing = m[1] === '/';
      const selfClosing = m[4] === '/';
      if (!closing && depth === 0) startIdx = m.index;
      if (!closing && !selfClosing) depth++;
      if (closing) depth--;
      if (depth === 0 && (selfClosing || closing)) chunks.push(body.slice(startIdx, re.lastIndex));
    }
    const layers: Layer[] = [];
    let run = '';
    const flush = () => {
      if (run) layers.push({ kind: 'body', xml: run, pivot: { x: 50, y: 90 } });
      run = '';
    };
    for (const c of chunks) {
      const id = c.match(/^<[a-zA-Z]+[^>]*\sid="([^"]+)"/)?.[1];
      const k = kindOf(id);
      if (k === 'body') run += c;
      else {
        flush();
        layers.push({ kind: k, xml: c, pivot: pivotOf(c) });
      }
    }
    flush();
    if (layers.some((l) => l.kind !== 'body') && layers.length <= 12) {
      out = layers.map((l) => ({ ...l, xml: `${open}${defs}${l.xml}</svg>` }));
    }
  }
  cache.set(slug, out);
  return out;
}

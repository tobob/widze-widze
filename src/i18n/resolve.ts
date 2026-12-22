/** The language to show: the one picked in the app, else the first supported phone language, else English. */
export function resolveLang<L extends string>(langs: readonly L[], picked: string | null | undefined, device: (string | null | undefined)[]): L | 'en' {
  for (const x of [picked, ...device]) {
    const code = x?.toLowerCase();
    const hit = langs.find((l) => l === code);
    if (hit) return hit;
  }
  return 'en';
}

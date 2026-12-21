/** A small seeded shuffle (the same seed gives the same order), so "a walk" can vary by date and round without Math.random in render. */
export function seededPick<T>(arr: readonly T[], n: number, seed: number): T[] {
  let s = (seed >>> 0) || 1;
  const rnd = () => {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

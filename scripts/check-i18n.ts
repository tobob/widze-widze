/** Every language has every key of the English source, with the same {slots}, no em dash, nothing left empty. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const S: Record<string, Record<string, string>> = JSON.parse(readFileSync(join(__dirname, '../src/i18n/strings.json'), 'utf8'));
const slots = (s: string) => [...new Set(s.match(/\{[a-z]+\}/g) ?? [])].sort().join();
const errors: string[] = [];
for (const [lang, table] of Object.entries(S)) {
  for (const [k, v] of Object.entries(S.en)) {
    const x = table[k];
    if (!x?.trim()) errors.push(`${lang}.${k}: missing`);
    else {
      if (slots(x) !== slots(v)) errors.push(`${lang}.${k}: slots ${slots(x)} vs ${slots(v)}`);
      if (/—/.test(x)) errors.push(`${lang}.${k}: em dash`);
    }
  }
  for (let i = 0; i < 10; i++) if (!table[`num.${i}`]) errors.push(`${lang}.num.${i}: missing`);
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`i18n ok: ${Object.keys(S).length} languages, ${Object.keys(S.en).length} keys`);

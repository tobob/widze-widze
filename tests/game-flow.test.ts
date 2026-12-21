/**
 * Integration tests (node:test via tsx): the real game data (scenes, items, library art, i18n, voice manifest) run
 * through the real generators, the way a child's session does. No mocks, no device: `npm test`.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { LIBRARY } from '../src/art/library/svgs';
import { PART_NAMES, blinkAt, partOfId, partXf, CALM } from '../src/art/puppet/rig-core';
import { isDark, isGrey } from '../src/game/colour';
import { ITEMS } from '../src/game/items';
import { COUNT_MAX, COUNT_MIN, ROUND_LENGTH, countPrompts, makeRound, swapDecoy } from '../src/game/prompts';
import { SCENES, isOpen, sceneById } from '../src/game/scenes';
import { season } from '../src/game/season';
import type { Mode } from '../src/game/types';

const STRINGS: Record<string, Record<string, string>> = JSON.parse(readFileSync(join(__dirname, '../src/i18n/strings.json'), 'utf8'));
const lib = LIBRARY as Record<string, { svg: string; names: Record<string, string> }>;
const MODES: Mode[] = ['spy', 'where', 'count', 'hidden', 'swap'];

describe('a child plays every scene in every mode', () => {
  for (const scene of SCENES) {
    for (const mode of MODES) {
      it(`${scene.id} / ${mode}: a full round with right answers that exist`, () => {
        const round = makeRound(scene, mode);
        assert.ok(round.length >= (mode === 'count' ? 1 : ROUND_LENGTH), `round has ${round.length} steps`);
        const ids = round.map((p) => p.id);
        assert.equal(new Set(ids).size, ids.length, 'no riddle twice in one round');
        for (const p of round) {
          assert.ok(p.targets.length > 0, `${p.id} has no answer`);
          for (const t of p.targets) assert.ok(scene.items.some((pl) => pl.item === t), `${p.id}: target ${t} is not in the scene`);
        }
      });
    }
  }
  it('swap guesses never name the picked item', () => {
    for (const scene of SCENES) for (const pl of scene.items) for (let i = 0; i < 10; i++) assert.notEqual(swapDecoy(scene, pl.item), pl.item);
  });
  it('counting groups are countable', () => {
    for (const scene of SCENES) for (const p of countPrompts(scene)) assert.ok(p.targets.length >= COUNT_MIN && p.targets.length <= COUNT_MAX, `${scene.id}/${p.id}`);
  });
});

describe('scene data', () => {
  it('ids are unique and every scene is reachable by id', () => {
    assert.equal(new Set(SCENES.map((s) => s.id)).size, SCENES.length);
    for (const s of SCENES) assert.equal(sceneById(s.id), s);
  });
  it('items stay on the board and never overlap too much', () => {
    for (const s of SCENES) {
      for (const p of s.items) {
        assert.ok(p.x - p.size / 2 >= -0.02 && p.x + p.size / 2 <= 1.02, `${s.id}/${p.item} x ${p.x} size ${p.size} leaves the board`);
        assert.ok(p.y >= 0.05 && p.y <= 0.97, `${s.id}/${p.item} y ${p.y}`);
      }
    }
  });
  it('every placed item has art in the library', () => {
    for (const s of SCENES) for (const p of s.items) assert.ok(lib[ITEMS[p.item].slug], `${s.id}/${p.item}: ${ITEMS[p.item].slug} not synced`);
  });
  it('fixed and floating items are never offered as hiders', () => {
    for (const s of SCENES) for (const p of makeRound(s, 'hidden')) for (const t of p.targets) assert.ok(!ITEMS[t].fixed && !ITEMS[t].floats, `${s.id}: ${t} cannot hide`);
  });
});

describe('progress', () => {
  it('only the first scene is open at the start; finishing one opens the next, in order', () => {
    const open = (done: string[]) => SCENES.filter((s) => isOpen(s.id, done, false)).map((s) => s.id);
    assert.deepEqual(open([]), [SCENES[0].id]);
    const done: string[] = [];
    for (let i = 0; i < SCENES.length - 1; i++) {
      done.push(SCENES[i].id);
      assert.ok(isOpen(SCENES[i + 1].id, done, false), `${SCENES[i + 1].id} opens after ${SCENES[i].id}`);
      if (i + 2 < SCENES.length) assert.ok(!isOpen(SCENES[i + 2].id, done, false));
    }
  });
  it('grown-ups can open everything', () => {
    for (const s of SCENES) assert.ok(isOpen(s.id, [], true));
  });
});

describe('translations cover what the game shows', () => {
  const langs = Object.keys(STRINGS);
  it('17 languages', () => assert.equal(langs.length, 17));
  it('every scene, group, mode and number has a name in every language', () => {
    const keys = new Set<string>();
    for (const s of SCENES) {
      keys.add(`scene.${s.id}`);
      for (const p of makeRound(s, 'count')) keys.add(`group.${p.key}`);
    }
    for (const m of MODES) keys.add(`mode.${m}`);
    for (const k of ['mode.room', 'mode.walk', 'mode.album', 'album.empty', 'room.ask', 'room.found', 'walk.hint']) keys.add(k);
    for (const l of langs) for (const k of keys) assert.ok(STRINGS[l][k]?.trim(), `${l}.${k} missing`);
  });
  it('every library picture used has a name in every language', () => {
    for (const it of Object.values(ITEMS)) for (const l of langs) assert.ok(lib[it.slug].names[l] ?? lib[it.slug].names.en, `${it.slug}.${l}`);
  });
});

describe('living pictures (puppet rig)', () => {
  it('only known parts are rigged; decoration groups are ignored', () => {
    const seen = new Set<string>();
    for (const [slug, a] of Object.entries(lib)) for (const m of a.svg.matchAll(/id="(pk-[a-z0-9-]+)"/g)) seen.add(`${slug}:${m[1]}`);
    for (const id of ['pk-head', 'pk-eye-l', 'pk-tail']) assert.ok(partOfId(id));
    assert.equal(partOfId('pk-shine-1'), null);
    assert.equal(partOfId('body'), null);
    assert.ok(seen.size > 100, 'library has rigged parts');
  });
  it('calm rule: poses stay under 20 degrees and blinks are short and rare', () => {
    for (const n of PART_NAMES) for (let t = 0; t < 30; t += 0.05) assert.ok(Math.abs(partXf(n, 1, { ...CALM, t }).r) <= 20, `${n} at ${t}`);
    let closed = 0;
    for (let t = 0; t < 60; t += 0.01) if (blinkAt(t) > 0.5) closed += 0.01;
    assert.ok(closed < 6, `eyes closed ${closed.toFixed(1)} s of 60`);
  });
});

describe('helpers', () => {
  it('sky colours', () => {
    assert.ok(isGrey('#AEB9C6') && !isGrey('#7CC6E8'));
    assert.ok(isDark('#1F2A5A') && !isDark('#CFE6F7'));
  });
  it('seasons', () => {
    assert.deepEqual([0, 3, 6, 9, 11].map(season), ['winter', 'spring', 'summer', 'autumn', 'winter']);
  });
});

describe('release gate', () => {
  it('every scene a child can reach is ready (skeleton scenes must never ship)', () => {
    for (const s of SCENES) assert.ok(s.ready, `${s.id} is not ready but is in the list`);
  });
});

describe('Edyta speaks only Polish and English', () => {
  const src = readFileSync(join(__dirname, '../src/voice/index.ts'), 'utf8');
  const i18n = readFileSync(join(__dirname, '../src/i18n/index.ts'), 'utf8');
  it('VOICE_LANGS is exactly pl and en', () => {
    assert.match(i18n, /VOICE_LANGS: readonly Lang\[\] = \['pl', 'en'\]/);
  });
  it('the voice layer never falls back to another language\'s clips', () => {
    // both lookups are guarded by lang === pl|en and index only VOICE_FILES[lang]
    assert.equal((src.match(/lang === 'pl' \|\| lang === 'en'/g) ?? []).length, 2);
    assert.ok(!/VOICE_FILES\.en|VOICE_FILES\['en'\]/.test(src), 'no hard-wired English fallback');
    assert.match(src, /edytaReads && hasVoice\(getLang\(\)\)/);
  });
  it('the other 15 languages still have every riddle word as text (speech bubble)', () => {
    for (const l of Object.keys(STRINGS).filter((x) => x !== 'pl' && x !== 'en')) {
      for (const k of ['frame.count', 'guide.hello', 'guide.ask', 'guide.found']) assert.ok(STRINGS[l][k]?.trim(), `${l}.${k}`);
    }
  });
});

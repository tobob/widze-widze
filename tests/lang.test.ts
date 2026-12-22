/** The game follows the phone's language until a grown-up picks one in the app. */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { resolveLang } from '../src/i18n/resolve';

const LANGS = ['pl', 'en', 'sk'] as const;

describe('resolveLang', () => {
  it('follows the phone when nothing was picked in the app', () => {
    assert.equal(resolveLang(LANGS, null, ['sk']), 'sk');
    assert.equal(resolveLang(LANGS, null, ['en', 'sk']), 'en');
  });
  it('keeps the language picked in the app, whatever the phone says', () => assert.equal(resolveLang(LANGS, 'en', ['sk']), 'en'));
  it('takes the next phone language when the first is not supported', () => assert.equal(resolveLang(LANGS, null, ['ko', 'PL']), 'pl'));
  it('falls back to English', () => assert.equal(resolveLang(LANGS, 'xx', [null, 'ko']), 'en'));
});

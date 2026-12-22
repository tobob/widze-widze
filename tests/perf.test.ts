import assert from 'node:assert/strict';
import { test } from 'node:test';

import { framesAreSlow, hardwareIsWeak, qualityFor } from '../src/perf/tier';

test('2 GB or old Android starts in lite, a modern phone does not', () => {
  assert.equal(hardwareIsWeak({ totalMemory: 2e9, androidApi: 33 }), true);
  assert.equal(hardwareIsWeak({ totalMemory: 8e9, androidApi: 27 }), true);
  assert.equal(hardwareIsWeak({ totalMemory: 8e9, androidApi: null }), false);
  assert.equal(hardwareIsWeak({ totalMemory: null, androidApi: null }), false);
});

test('the frame guard trips under 40 fps only', () => {
  assert.equal(framesAreSlow(100, 4000), true);
  assert.equal(framesAreSlow(230, 4000), false);
});

test('the grown-ups switch and a remembered verdict both mean lite', () => {
  assert.equal(qualityFor('auto', false, false), 'full');
  assert.equal(qualityFor('lite', false, false), 'lite');
  assert.equal(qualityFor('auto', true, false), 'lite');
});

/** "In your room": the big picture takes only the height that the texts leave, so nothing overlaps at large text sizes. */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { pictureSize } from '../src/game/room-layout';

describe('pictureSize', () => {
  it('is full size when there is room', () => assert.equal(pictureSize(500, 130), 230));
  it('shrinks so picture, gap and hint fit', () => assert.equal(pictureSize(340, 140), 340 - 140 - 16 - 24));
  it('never gets too small to see (the screen scrolls instead)', () => assert.equal(pictureSize(200, 180), 120));
  it('is full size before the first layout', () => assert.equal(pictureSize(0, 0), 230));
});

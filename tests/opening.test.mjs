import { test } from 'node:test';
import assert from 'node:assert/strict';
import { depNodes, layoutTiles } from '../src/lib/opening.ts';

test('four tiles form two rows', () => {
  const l = layoutTiles(4);
  assert.equal(l.height, 336);
  assert.deepEqual([l.tiles[0].x, l.tiles[0].y, l.tiles[3].x, l.tiles[3].y], [28, 190, 188, 264]);
});
test('more products add rows without overlap, inside the frame', () => {
  for (const n of [3, 4, 5, 6, 7]) {
    const { tiles, height } = layoutTiles(n);
    assert.equal(tiles.length, n);
    assert.equal(new Set(tiles.map((t) => `${t.x},${t.y}`)).size, n);
    for (const t of tiles) assert.ok(t.x >= 0 && t.x + t.w <= 360 && t.y + t.h <= height);
  }
});
test('wires reach each tile and no empty cell', () => {
  assert.deepEqual(layoutTiles(4).wires, ['M180 156V293', 'M180 219H172', 'M180 219H188', 'M180 293H172', 'M180 293H188']);
  const five = layoutTiles(5).wires;
  assert.equal(five[0], 'M180 156V367');
  assert.ok(five.includes('M180 367H172') && !five.includes('M180 367H188'));
});
test('tree nodes are stable and inside the frame', () => {
  assert.deepEqual(depNodes(), depNodes());
  assert.equal(depNodes().length, 72);
  for (const n of depNodes()) assert.ok(n.x > 0 && n.x < 360 && n.y > 0 && n.y < 250 && n.delay >= 0 && n.delay < 1);
});

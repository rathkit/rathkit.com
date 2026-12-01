import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { products, related, version } from '../src/data/products.ts';

const releases = JSON.parse(readFileSync('src/data/releases.json', 'utf8'));

test('order', () => assert.deepEqual(products.map((p) => p.slug), ['rte', 'pack', 'nx-plugin']));
test('every product has a release', () => {
  for (const p of products) assert.match(version(p, releases), /^\d+\.\d+\.\d+/);
});
test('a missing release names the product and the file', () =>
  assert.throws(() => version(products[2], {}), /nx-plugin.*releases\.json/));
test('related works both ways', () => {
  assert.deepEqual(related('pack').map((p) => p.slug), ['nx-plugin']);
  assert.deepEqual(related('nx-plugin').map((p) => p.slug), ['pack']);
  assert.deepEqual(related('rte'), []);
});
// The two-command route this replaced failed at the root of a pnpm workspace with several package folders.
test('the Nx plugin install is the tested nx add line', () => {
  const nx = products.find((p) => p.slug === 'nx-plugin');
  assert.equal(nx.install, 'pnpm nx add @rathkit/nx-plugin');
  assert.match(nx.installNote, /existing Nx workspace/);
});

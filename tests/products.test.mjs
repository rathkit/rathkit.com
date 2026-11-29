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
// `nx add` fails on pnpm while the plugin's Pack peer resolves to a placeholder, so the page shows the route that was run.
test('the Nx plugin install is the tested pnpm route', () => {
  const nx = products.find((p) => p.slug === 'nx-plugin');
  assert.deepEqual(nx.install.split('\n'), [
    'pnpm add -D @rathkit/nx-plugin@next @rathkit/pack@next',
    'pnpm nx g @rathkit/nx-plugin:init',
  ]);
  assert.match(nx.installNote, /existing Nx workspace/);
});

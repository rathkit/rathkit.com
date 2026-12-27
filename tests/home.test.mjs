// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { products } from '../src/data/products.ts';

const home = readFileSync('dist/index.html', 'utf8');
const flat = home.replace(/&#39;/g, "'").replace(/\s+/g, ' ');
// What a visitor reads and copies from the command boxes.
const commands = [...home.matchAll(/<code[^>]*>([\s\S]*?)<\/code>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
const proof = readFileSync('src/components/HeroProof.astro', 'utf8');

test('the headline appears once', () =>
  assert.equal(home.match(/Built from scratch\.<br[^>]*>\s*Ships with nothing else\./g)?.length, 1));
test('the description names all three products', () =>
  assert.match(home, /<meta name="description" content="[^"]*Nx plugin/));
test('the proof is the real command for each product, shown complete in the HTML', () => {
  for (const name of ['@rathkit/rte-core', '@rathkit/pack', '@rathkit/nx-plugin'])
    assert.ok(commands.includes(`npm view ${name}@next dependencies`), name);
  assert.match(flat, /no output: no dependencies/);
  assert.ok(flat.includes('href="/docs/verify/"'));
});
test('the proof label settles once, only where motion is welcome, and reads the same without it', () => {
  assert.match(proof, /prefers-reduced-motion: no-preference/);
  assert.match(proof, /clearInterval/);
  assert.ok(!/infinite/.test(proof));
  assert.match(home, /data-scramble[^>]*>0 RUNTIME DEPENDENCIES</);
});
test('each start cell shows the install command its product page shows', () => {
  for (const p of products) assert.ok(commands.includes(p.install), p.slug);
});
test('every product has a card on the home page, and the page ends with where to start', () => {
  for (const p of products) assert.ok(home.includes(`href="/kit/${p.slug}/"`), p.slug);
  for (const href of ['/docs/rte/quick-start/', '/docs/pack/quick-start/', '/docs/nx-plugin/']) assert.ok(home.includes(`href="${href}"`), href);
});
test('nothing generic is left: no eyebrow line above the headline, no feature trio, no placeholder', () => {
  assert.ok(!/class="eyebrow/.test(home));
  assert.ok(!/No runtime dependencies<\/h3>/.test(home));
  assert.ok(!/what(&#39;|')s next/i.test(home));
});

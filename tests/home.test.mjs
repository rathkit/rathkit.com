// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { products } from '../src/data/products.ts';

const home = readFileSync('dist/index.html', 'utf8');
const file = 'src/components/KitOpening.astro';
const css = existsSync(file) ? (readFileSync(file, 'utf8').match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '') : '';

test('the headline appears once', () =>
  assert.equal(home.match(/Built from scratch\.<br[^>]*>\s*Ships with nothing else\./g)?.length, 1));
test('the final frame is in the HTML', () => {
  assert.ok(home.includes('dependencies: (empty)'));
  const svg = home.match(/<svg\b[^>]*role="group"[\s\S]*?<\/svg>/)?.[0] ?? '';
  for (const p of products) assert.ok(svg.includes(`href="/kit/${p.slug}/"`), p.slug);
  assert.match(svg, /what(&#39;|')s next/);
});
test('nothing animates without the play class', () => {
  assert.ok(!/<(div|svg)[^>]*class="[^"]*\bplay\b/.test(home));
  const rules = css.match(/[^{}]*\{[^{}]*animation(-name)?:[^{}]*\}/g) ?? [];
  assert.ok(rules.length > 5);
  for (const rule of rules) assert.match(rule, /\.play/);
});
test('the pause button starts hidden', () => assert.match(home, /<button[^>]*\shidden[^>]*>\s*Pause animation/));
test('no blur', () => assert.ok(css.length > 0 && !/blur\(/.test(css)));
test('the opening line and the description name all three products', () => {
  assert.match(home, /Rathkit · RTE, Pack and Nx plugin betas on npm/);
  assert.match(home, /<meta name="description" content="[^"]*Nx plugin/);
});
test('the picture is described as it stands, not as motion', () => {
  const label = home.match(/<svg\b[^>]*role="group"[^>]*aria-label="([^"]*)"/)?.[1] ?? '';
  assert.ok(label && !/falls|appear|form\b/.test(label), label);
});

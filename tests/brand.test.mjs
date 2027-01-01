// The design rules a stylesheet can break without anyone noticing: see DESIGN.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const files = ['src/components', 'src/layouts', 'src/pages', 'src/styles'].flatMap((dir) =>
  readdirSync(dir, { recursive: true }).filter((f) => /\.(astro|css)$/.test(f)).map((f) => join(dir, f)));
const css = Object.fromEntries(files.map((f) => [f, readFileSync(f, 'utf8')]));

test('no gradients, no drop shadows, no round corners', () => {
  for (const [f, text] of Object.entries(css)) {
    // A mask only fades what is there and paints no color, so it may use one.
    assert.ok(!/gradient\(/.test(text.replace(/mask-image: linear-gradient\(/g, '')), `${f}: gradient`);
    for (const [, v] of text.matchAll(/box-shadow: ([^;]+);/g)) assert.match(v, /^(none|inset 0 0 0 1px )/, `${f}: ${v}`);
    for (const [, v] of text.matchAll(/border-radius: ([^;]+);/g)) assert.match(v, /^(var\(--rk-radius\)|[0-4]px)$/, `${f}: ${v}`);
  }
});
test('every logo is the same mark, and every wordmark ends in the dot', () => {
  const read = (f) => readFileSync(f, 'utf8');
  const mark = (svg) => svg.match(/<rect .*?\/><path [^>]*\/>/)[0];
  const lockups = ['public/brand', 'src/assets'].flatMap((d) => [`${d}/lockup.svg`, `${d}/lockup-dark.svg`]);
  for (const f of lockups) {
    assert.equal(mark(read(f)), mark(read('public/favicon.svg')), f);
    assert.match(read(f), /<circle [^>]*\/><\/svg>\s*$/, f);
  }
  assert.match(read('public/brand/lockup.svg'), /fill="#0369A1"/);
  assert.match(read('public/brand/lockup-dark.svg'), /fill="#38BDF8"/);
});
test('components take their colors from the tokens', () => {
  for (const [f, text] of Object.entries(css)) {
    if (f.startsWith('src/styles/')) continue;
    const found = [...text.replace(/#D2FF4D/g, '').matchAll(/[:\s](#[0-9A-Fa-f]{6})\b/g)].map((m) => m[1]);
    assert.deepEqual(found, [], f);
  }
});

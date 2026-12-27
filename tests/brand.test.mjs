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
    assert.ok(!/gradient\(/.test(text), `${f}: gradient`);
    for (const [, v] of text.matchAll(/box-shadow: ([^;]+);/g)) assert.match(v, /^(none|inset 0 0 0 1px )/, `${f}: ${v}`);
    for (const [, v] of text.matchAll(/border-radius: ([^;]+);/g)) assert.match(v, /^(var\(--rk-radius\)|[0-4]px)$/, `${f}: ${v}`);
  }
});
test('components take their colors from the tokens', () => {
  for (const [f, text] of Object.entries(css)) {
    if (f.startsWith('src/styles/')) continue;
    const found = [...text.replace(/#D2FF4D/g, '').matchAll(/[:\s](#[0-9A-Fa-f]{6})\b/g)].map((m) => m[1]);
    assert.deepEqual(found, [], f);
  }
});

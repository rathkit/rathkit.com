// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { products } from '../src/data/products.ts';

const page = (p) => readFileSync(join('dist', p, 'index.html'), 'utf8');
const text = (html) => html.replace(/&#39;/g, "'").replace(/\s+/g, ' ');

test('each product names its pieces on the kit cards', () => {
  const html = page('kit');
  for (const p of products) {
    assert.ok(p.parts?.length >= 3, p.slug);
    for (const part of p.parts) assert.match(html, new RegExp(`<li[^>]*>${part}</li>`), `${p.slug} ${part}`);
  }
});
test('each product page says what it does', () => {
  for (const p of products) {
    assert.ok(p.features?.length >= 3, p.slug);
    const html = text(page(`kit/${p.slug}`));
    assert.ok(html.includes('What it does'), p.slug);
    for (const f of p.features) assert.ok(html.includes(f.title) && html.includes(f.text), `${p.slug}: ${f.title}`);
  }
});
for (const [slug, words] of [['pack', ['app.tsx', 'unused()', 'left out', 'hot update']], ['nx-plugin', ['my-app', 'build', 'serve', 'watch', 'cached', 'second build']]]) {
  test(`${slug} shows its graph, complete before any script runs`, () => {
    const html = page(`kit/${slug}`);
    const stage = html.match(/<div[^>]*data-motion[\s\S]*?<\/button>/)?.[0] ?? '';
    assert.ok(stage, 'no stage');
    assert.ok(!/class="[^"]*\bplay\b/.test(stage));
    assert.match(stage, /<svg[^>]*role="img"[^>]*aria-label="[^"]{30,}"/);
    assert.match(stage, /<button[^>]*\shidden[^>]*>\s*Pause animation/);
    for (const word of words) assert.ok(stage.includes(word), word);
  });
}
test('looping animation waits for the play class', () => {
  for (const name of ['PackGraph', 'NxGraph']) {
    const file = `src/components/${name}.astro`;
    assert.ok(existsSync(file), file);
    const css = readFileSync(file, 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1];
    for (const rule of css.match(/[^{}]*\{[^{}]*animation(-name)?:[^{}]*\}/g)) assert.match(rule, /\.play/, `${name}: ${rule}`);
    assert.ok(!/blur\(|offset-distance/.test(css), name);
  }
});
test('card pieces, feature reveals, the hero typing and the copy button never loop', () => {
  for (const file of ['src/components/ProductCard.astro', 'src/pages/kit/[slug].astro', 'src/components/HeroProof.astro', 'src/components/CopyCode.astro']) {
    const source = readFileSync(file, 'utf8');
    assert.match(source, /prefers-reduced-motion: no-preference/, file);
    assert.ok(!/infinite/.test(source), file);
  }
});

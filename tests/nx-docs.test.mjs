// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { products } from '../src/data/products.ts';

const page = (p) => readFileSync(`dist/${p}/index.html`, 'utf8');

test('the Nx plugin links its docs from the kit', () => {
  assert.equal(products.find((p) => p.slug === 'nx-plugin').docs, '/docs/nx-plugin/');
  assert.match(page('kit/nx-plugin'), /<a[^>]*href="\/docs\/nx-plugin\/"/);
});
test('the docs sidebar has the Nx pages', () => {
  const html = page('docs');
  for (const path of ['/docs/nx-plugin/', '/docs/nx-plugin/tasks/', '/docs/nx-plugin/generators/']) assert.ok(html.includes(`href="${path}"`), path);
});
test('the docs overview mentions the plugin', () => assert.match(page('docs'), /<main[\s\S]*href="\/docs\/nx-plugin\/"[\s\S]*<\/main>/));
test('the Nx pages have their own social card', () => {
  for (const path of ['docs/nx-plugin', 'docs/nx-plugin/tasks', 'docs/nx-plugin/generators'])
    assert.ok(page(path).includes('property="og:image" content="https://rathkit.com/og/nx-plugin.png"'), path);
  assert.ok(existsSync('dist/og/nx-plugin.png'));
});

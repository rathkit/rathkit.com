// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { products, version } from '../src/data/products.ts';

const releases = JSON.parse(readFileSync('src/data/releases.json', 'utf8'));
const page = (p) => readFileSync(join('dist', p, 'index.html'), 'utf8');

test('the overview lists every product', () => {
  const html = page('kit');
  for (const p of products) assert.ok(html.includes(`href="/kit/${p.slug}/"`), p.slug);
});
test('no page for anything unbuilt', () => {
  assert.ok(!existsSync('dist/kit/next'));
  assert.ok(!/what(&#39;|')s next/i.test(page('kit')), 'no placeholder card');
});
test('a product page shows its version and install command', () => {
  for (const p of products) {
    const html = page(`kit/${p.slug}`);
    assert.ok(html.includes(version(p, releases)), `${p.slug} version`);
    const commands = [...html.matchAll(/<code[^>]*>([\s\S]*?)<\/code>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
    assert.ok(commands.includes(p.install), `${p.slug} install`);
  }
});
test('Pack and the Nx plugin link to each other', () => {
  const main = (p) => page(p).match(/<main\b[\s\S]*?<\/main>/)[0];
  assert.ok(main('kit/pack').includes('href="/kit/nx-plugin/"'));
  assert.ok(main('kit/nx-plugin').includes('href="/kit/pack/"'));
});
test('the menu leads to the kit', () => assert.match(page(''), /href="\/kit\/"[^>]*>The kit</));
test('each kit page has its own social card', () => {
  for (const [path, card] of [['kit', 'kit.png'], ...products.map((p) => [`kit/${p.slug}`, `kit-${p.slug}.png`])]) {
    assert.ok(page(path).includes(`property="og:image" content="https://rathkit.com/og/${card}"`), card);
    assert.ok(existsSync(`dist/og/${card}`), `${card} missing`);
  }
});
test('the overview cards link to each product page and its docs', () => {
  const html = page('kit');
  for (const p of products.filter((p) => p.docs)) assert.match(html, new RegExp(`<a[^>]*href="${p.docs}"`), p.slug);
  assert.ok(!html.includes('install command'));
});
test('the Nx card on Pack says which projects are served', () =>
  assert.match(page('kit/pack').replace(/\s+/g, ' '), /adds build and watch tasks to projects with a rathkit\.config file, and serve to apps/));
test('both pages that show the Nx install say what it was run with', () => {
  const { installNote } = products.find((p) => p.slug === 'nx-plugin');
  for (const path of ['kit/nx-plugin', 'kit/pack']) assert.ok(installNote && page(path).includes(installNote), path);
});
test('the security page links the published RTE advisory', () =>
  assert.ok(page('docs/security').includes('href="https://github.com/rathkit/rte/security/advisories/GHSA-9mwr-pxj2-w3h9"')));
test('both pages say what to do when pnpm blocks the Nx install script', () => {
  for (const path of ['kit/nx-plugin', 'kit/pack']) assert.ok(page(path).includes('ERR_PNPM_IGNORED_BUILDS'), path);
});
test('only products with an architecture page link one, and the sidebar and the docs page link it too', () => {
  const main = (p) => page(p).match(/<main\b[\s\S]*?<\/main>/)[0];
  assert.ok(main('kit/pack').includes('href="/docs/pack/architecture/"'));
  assert.ok(main('kit/rte').includes('href="/docs/rte/architecture/"'));
  assert.ok(!page('kit/nx-plugin').includes('/architecture/'), 'kit/nx-plugin');
  assert.ok(page('docs/pack').includes('href="/docs/pack/architecture/"'), 'sidebar');
  assert.ok(existsSync('dist/docs/pack/architecture/index.html'));
});
test('the Pack architecture page has its own social card and the other Pack pages keep theirs', () => {
  const card = (c) => `property="og:image" content="https://rathkit.com/og/${c}.png"`;
  assert.ok(page('docs/pack/architecture').includes(card('pack-architecture')));
  assert.ok(existsSync('dist/og/pack-architecture.png'));
  for (const path of ['docs/pack', 'docs/pack/options', 'docs/pack/quick-start']) assert.ok(page(path).includes(card('pack')), path);
  assert.ok(page('docs/nx-plugin').includes(card('nx-plugin')));
});
test('the Pack architecture page carries the beta notice like the other Pack pages', () =>
  assert.match(page('docs/pack/architecture'), /class="starlight-aside starlight-aside--caution"/));
test('the RTE architecture page is in the sidebar, on the kit page and has its own social card', () => {
  const card = (c) => `property="og:image" content="https://rathkit.com/og/${c}.png"`;
  assert.ok(page('docs/rte').includes('href="/docs/rte/architecture/"'), 'sidebar');
  assert.ok(page('kit/rte').includes('href="/docs/rte/architecture/"'), 'kit page');
  assert.ok(page('docs/rte/architecture').includes(card('rte-architecture')));
  assert.ok(existsSync('dist/og/rte-architecture.png'));
});

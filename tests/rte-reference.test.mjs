// Reads the built site: run `pnpm build` first. The API reference, recipes and stability page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const releases = JSON.parse(readFileSync('src/data/releases.json', 'utf8'));
const page = (path) => readFileSync(`dist/${path}/index.html`, 'utf8');
const sources = readdirSync('src/content/docs/docs/rte/api').filter((f) => f.endsWith('.md') && f !== 'index.md').map((f) => f.replace(/\.md$/, ''));
const packages = sources.filter((name) => /^rte-/.test(name));

test('every package has an API page at the address its README links to, and the index links each page', () => {
  assert.equal(packages.length, 28, 'RTE has 28 packages');
  const index = page('docs/rte/api');
  for (const name of sources) {
    assert.ok(existsSync(`dist/docs/rte/api/${name}/index.html`), `${name} has no page`);
    assert.ok(index.includes(`href="/docs/rte/api/${name}/"`), `the API index does not link ${name}`);
  }
});

test('each package page states the published version, not the one it was written at', () => {
  for (const name of packages) {
    const html = page(`docs/rte/api/${name}`);
    assert.ok(html.includes(`@rathkit/${name}</code> ${releases.rte.version}`), `${name} does not show ${releases.rte.version}`);
  }
});

test('the sidebar lists the API reference, the recipes and the stability page', () => {
  const html = page('docs/rte/api/rte-core');
  for (const href of ['/docs/rte/api/', '/docs/rte/recipes/', '/docs/rte/stability/', '/docs/rte/api/rte-ui/', '/docs/rte/api/rte-compat-core/']) {
    assert.ok(html.includes(`href="${href}"`), `the sidebar has no link to ${href}`);
  }
});

// A release from before the guides has no folder for them. Once it is there, the index and the sidebar must show it.
test('the guides, when the release has them, are in the sidebar and in their index', { skip: !existsSync('src/content/docs/docs/rte/guides') }, () => {
  assert.ok(page('docs/rte').includes('href="/docs/rte/guides/"'), 'the sidebar does not list the guides');
  assert.ok(page('docs/rte/migrate').includes('href="/docs/rte/guides/fonts/"'), 'migrate.md is written by hand: its fonts link must go to the guide, the old file is gone');
  const index = page('docs/rte/guides');
  const main = index.slice(index.indexOf('<main'));
  for (const file of readdirSync('src/content/docs/docs/rte/guides').filter((f) => f !== 'index.md')) assert.ok(main.includes(`href="/docs/rte/guides/${file.replace(/\.md$/, '')}/"`), `the guides index does not link ${file}`);
});

test('the recipes index links every recipe and the stability page names the release', () => {
  const index = page('docs/rte/recipes');
  const recipes = readdirSync('src/content/docs/docs/rte/recipes').filter((f) => f !== 'index.md').map((f) => f.replace(/\.md$/, ''));
  assert.ok(recipes.length >= 9);
  for (const name of recipes) assert.ok(index.includes(`href="/docs/rte/recipes/${name}/"`), `the recipes index does not link ${name}`);
  assert.ok(page('docs/rte/stability').includes(`This page describes RTE ${releases.rte.version}.`));
});

test('the plugin guide and the support policy are pages and are in the sidebar', () => {
  const html = page('docs/rte/stability');
  for (const href of ['/docs/rte/plugins/', '/docs/rte/support/']) assert.ok(html.includes(`href="${href}"`), `the sidebar has no link to ${href}`);
  assert.match(page('docs/rte/support'), /twelve months/);
  assert.match(page('docs/rte/support'), /six months/);
});

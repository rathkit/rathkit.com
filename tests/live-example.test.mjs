// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { combinations, keyOf } from '../src/lib/live-example.ts';

const text = (code) => code.replace(/&#x([0-9A-F]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\u007f/g, '\n');
// Where each example is used: the pages are found by their markers, so a new example is tested without a change here.
const source = 'src/content/docs/docs';
const uses = readdirSync(source, { recursive: true }).filter((f) => f.endsWith('.md'))
  .flatMap((f) => [...readFileSync(`${source}/${f}`, 'utf8').matchAll(/<!--\s*live:\s*([\w/-]+)\s*-->/g)].map((m) => ({ name: m[1], page: f.replace(/(\/index)?\.md$/, '') })));
const stages = await Promise.all(uses.map(async ({ name, page }) => {
  const html = readFileSync(`dist/docs/${page}/index.html`, 'utf8');
  const from = html.indexOf(`data-live="${name}"`);
  assert.ok(from > 0, `${page} has no ${name}`);
  return { name, html: html.slice(from, html.indexOf('</section>', from)), example: await import(`../src/examples/${name}.js`) };
}));

test('every example is used on a page', () => {
  const files = readdirSync('src/examples', { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => f.replace(/\.js$/, ''));
  assert.deepEqual([...new Set(uses.map((u) => u.name))].sort(), files.sort());
});
test('no marker is left in a built page', () => {
  const pages = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? pages(`${dir}/${e.name}`) : e.name.endsWith('.html') ? [`${dir}/${e.name}`] : []));
  for (const page of pages('dist/docs')) assert.ok(!/<!--\s*live:/.test(readFileSync(page, 'utf8')), page);
});
for (const { name, html, example } of stages) {
  test(`${name}: the page holds the code of every choice, and shows the defaults first`, () => {
    const blocks = html.slice(html.indexOf('data-file="main.js"'), html.indexOf('data-file="index.html"')).split(/<div(?=[^>]*\sdata-version=)/).slice(1);
    const all = combinations(example.options);
    assert.equal(blocks.length, all.length);
    for (const [i, values] of all.entries()) {
      assert.ok(blocks[i].includes(`data-version="${keyOf(example.options, values)}"`));
      assert.equal(/^[^>]*\shidden/.test(blocks[i]), i > 0);
      assert.equal(text(blocks[i].match(/<button[^>]*\sdata-code="([^"]*)"/)[1]), example.snippet(values).trimEnd());
    }
  });
  test(`${name}: the page loads the style sheets the code names`, () => {
    const run = readFileSync('src/lib/live-example-run.ts', 'utf8');
    for (const sheet of example.styles) assert.ok(run.includes(`import '${sheet}'`), sheet);
  });
  test(`${name}: without a script the page shows the starting text and no options`, () => {
    assert.ok(html.includes(example.html));
    if (example.note) assert.ok(text(html).includes(example.note));
    assert.match(html, /<form[^>]*class="options[^"]*"[^>]*\shidden/);
  });
  test(`${name}: each file has a tab of its own, and the first is open`, () => {
    const tabs = [...html.matchAll(/<button[^>]*role="tab"[^>]*>([^<]+)</g)];
    assert.deepEqual(tabs.map((t) => t[1]), ['main.js', 'index.html', ...(example.files ?? []).map((file) => file.name)]);
    assert.deepEqual(tabs.map((t) => /aria-selected="true"/.test(t[0])), tabs.map((_, i) => i === 0));
    for (const [tag] of tabs) assert.ok(html.includes(`id="${tag.match(/aria-controls="([^"]+)"/)[1]}"`));
  });
}

test('the docs theme\'s reset does not reach into the editor', () => {
  // The page's styles in the order the browser reads them, files and inline ones, without the print sheet.
  const html = readFileSync('dist/docs/rte/recipes/upload-endpoint/index.html', 'utf8');
  const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"( media="print")?>|<style[^>]*>([\s\S]*?)<\/style>/g)]
    .filter((m) => !m[2]).map((m) => m[3] ?? readFileSync(`dist${m[1]}`, 'utf8')).join('\n');
  const first = css.match(/@layer (starlight|rathkit)[^;{]*[;{]/);
  assert.match(first[0], /^@layer starlight,\s*rathkit;$/, 'the editor\'s layer must be placed after the theme\'s before either has a rule');
});

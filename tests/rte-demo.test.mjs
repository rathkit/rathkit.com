// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const releases = JSON.parse(readFileSync('src/data/releases.json', 'utf8'));
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const html = readFileSync('dist/kit/rte/index.html', 'utf8');
const stage = html.match(/<div[^>]*data-rte-demo[\s\S]*?<\/p>\s*<\/div>/)?.[0] ?? '';

test('the demo runs the RTE version the site names', () => {
  const names = Object.keys(pkg.devDependencies).filter((n) => n.startsWith('@rathkit/rte-'));
  assert.deepEqual(names.sort(), ['core', 'headless', 'icons', 'themes', 'ui'].map((n) => `@rathkit/rte-${n}`));
  for (const name of names) {
    assert.equal(pkg.devDependencies[name], releases.rte.version,
      `${name} differs from releases.json: run pnpm add -D --save-exact ${names.map((n) => `${n}@${releases.rte.version}`).join(' ')}`);
  }
});
test('without a script the page shows the finished text and no controls', () => {
  assert.ok(stage, 'no demo');
  for (const words of ['Release notes', 'ready to try', 'Faster paste', 'Chromium']) assert.ok(stage.includes(words), words);
  assert.match(stage, /<div[^>]*class="controls[^"]*"[^>]*\shidden/);
  assert.ok(stage.includes(releases.rte.version));
});
test('the editor is loaded only when needed', () => {
  assert.match(readFileSync('src/components/RteDemo.astro', 'utf8'), /import\(['"]\.\.\/lib\/rte-demo['"]\)/);
});
test('swiping past the editor does not stop the demo', () => {
  const source = readFileSync('src/lib/rte-demo.ts', 'utf8');
  assert.ok(!/pointerdown|touchstart/.test(source), 'taking over must wait for a click, a key or focus');
});

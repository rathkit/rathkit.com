// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

const releases = JSON.parse(readFileSync('src/data/releases.json', 'utf8'));
const record = JSON.parse(readFileSync('node_modules/@rathkit/rte-ui/dist/standalone.integrity.json', 'utf8'));
const page = (path) => readFileSync(`dist/${path}/index.html`, 'utf8');
const sha384 = (file) => `sha384-${createHash('sha384').update(readFileSync(file)).digest('base64')}`;

test('the script-tag hash on the site is the hash of the installed package file', () => {
  assert.match(releases.rte.sri, /^sha384-[A-Za-z0-9+/]+={0,2}$/);
  assert.equal(releases.rte.sri, record.sri, 'releases.json rte.sri differs from the installed @rathkit/rte-ui: copy it from dist/standalone.integrity.json');
  assert.equal(sha384('node_modules/@rathkit/rte-ui/dist/standalone.js'), record.sri, 'the integrity record does not match the file');
  const quick = page('docs/rte/quick-start');
  assert.ok(quick.includes(releases.rte.sri), 'the quick start does not show the hash');
  assert.ok(quick.includes(`rte-ui@${releases.rte.version}/dist/standalone.js`), 'the quick start does not use the exact version');
});
test('the playground is built from the installed packages and runs from the site alone', () => {
  const html = readFileSync('dist/playground/index.html', 'utf8');
  assert.ok(html.includes(`integrity="${releases.rte.sri}"`));
  assert.equal(sha384('dist/playground/standalone.js'), releases.rte.sri, 'the served script is not the one the hash is for');
  for (const file of ['playground.js', 'playground.css', 'base.css', 'light.css', 'dark.css']) assert.ok(existsSync(`dist/playground/${file}`), file);
  assert.doesNotMatch(html, /(?:src|href)="https?:\/\/(?!rathkit\.com)/, 'the playground loads nothing from another site');
});
test('the compat page lists every package, once, with the shared one', () => {
  const html = page('docs/rte/compat-packages');
  const names = ['rte-compat-core', 'rte-compat-ckeditor', 'rte-compat-draftjs', 'rte-compat-editorjs', 'rte-compat-froala', 'rte-compat-jodit', 'rte-compat-lexical', 'rte-compat-plate', 'rte-compat-prosemirror', 'rte-compat-quill', 'rte-compat-slate', 'rte-compat-summernote', 'rte-compat-tinymce', 'rte-compat-tiptap', 'rte-compat-toastui', 'rte-compat-trix'];
  for (const n of names) {
    const link = `href="https://github.com/rathkit/rte/blob/v${releases.rte.version}/packages/${n}/README.md"`;
    assert.equal(html.split(link).length - 1, 1, n);
  }
  assert.ok(/not affiliated with or endorsed by/i.test(html));
  assert.ok(!/<title>[^<]*compat-[^<]*<\/title>/.test(html), 'the title has a package name');
});
test('the new RTE pages are in the docs sidebar and the overview counts 28 packages', () => {
  const overview = page('docs/rte');
  for (const href of ['/docs/rte/starters/', '/docs/rte/migrate/', '/docs/rte/compat-packages/']) assert.ok(overview.includes(`href="${href}"`), href);
  assert.ok(overview.includes('There are 28 packages'));
  assert.ok(page('kit/rte').includes('href="/playground/"'));
});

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
  const html = readFileSync('dist/kit/rte/playground/index.html', 'utf8');
  assert.ok(html.includes(`integrity="${releases.rte.sri}"`));
  assert.equal(sha384('dist/kit/rte/playground/standalone.js'), releases.rte.sri, 'the served script is not the one the hash is for');
  for (const file of ['playground.js', 'playground.css', 'base.css', 'light.css', 'dark.css']) assert.ok(existsSync(`dist/kit/rte/playground/${file}`), file);
  assert.doesNotMatch(html, /(?:src|href)="https?:\/\/(?!rathkit\.com)/, 'the playground loads nothing from another site');
});
const editors = JSON.parse(readFileSync('src/data/compat-packages.json', 'utf8'));
test('every compat package has its own "Migrate from" page, linked from the overview and the sidebar', () => {
  assert.equal(editors.length, 15);
  const overview = page('docs/rte/compat-packages');
  assert.ok(/not affiliated with or endorsed by/i.test(overview));
  for (const { slug, name } of editors) {
    const href = `/docs/rte/migrate/from-${slug}/`;
    assert.ok(overview.includes(`href="${href}"`), `the overview does not link ${href}`);
    const html = page(`docs/rte/migrate/from-${slug}`);
    assert.ok(html.includes(`Migrate from ${name}`), `${slug}: title`);
    assert.ok(html.includes(`npm install @rathkit/rte-compat-${slug}@next`), `${slug}: install line`);
    const readme = `href="https://github.com/rathkit/rte/blob/v${releases.rte.version}/packages/rte-compat-${slug}/README.md"`;
    assert.equal(html.split(readme).length - 1, 1, `${slug}: README link`);
    assert.ok(/not affiliated with or endorsed by/i.test(html), `${slug}: non-affiliation line`);
    assert.ok(html.includes(`href="${href}"`), `${slug}: not in the sidebar`);
  }
});
test('the new RTE pages are in the docs sidebar and the overview counts 28 packages', () => {
  const overview = page('docs/rte');
  for (const href of ['/docs/rte/starters/', '/docs/rte/migrate/', '/docs/rte/compat-packages/']) assert.ok(overview.includes(`href="${href}"`), href);
  assert.ok(overview.includes('There are 28 packages'));
  assert.ok(page('kit/rte').includes('href="/kit/rte/playground/"'));
});

test('the old /playground/ address redirects to the playground under the RTE page', () => {
  const htaccess = readFileSync('dist/.htaccess', 'utf8');
  assert.match(htaccess, /RewriteRule \^playground\/\?\$ \/kit\/rte\/playground\/ \[R=301,L\]/);
  assert.ok(!existsSync('dist/playground'), 'the playground is still built at the old address');
});

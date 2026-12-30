// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { llmsText } from '../src/lib/llms.ts';

const releases = JSON.parse(readFileSync('src/data/releases.json', 'utf8'));
const parts = { intro: 'Intro {{version}}', packages: 'Table', sections: { 'rte-core': '## Using with a coding agent\n\ncore text' }, checked: '1.0.0' };

test('the file names the published editor version and what not to start from', () => {
  const text = readFileSync('dist/llms.txt', 'utf8');
  assert.ok(text.startsWith('# Rathkit'));
  assert.ok(text.includes(releases.rte.version));
  assert.ok(text.includes('@rathkit/rte-core@next'));
  assert.ok(text.includes('beta'));
  assert.ok(text.includes('@rathkit/rte-server'));
  assert.ok(!/ai[- ]first|\{\{|is planned/i.test(text));
});
test('the copied sections are shown for the version they were checked against', () => {
  const text = llmsText('1.0.0', parts, '3.0.0');
  assert.ok(text.includes('core text') && text.includes('Intro 1.0.0'));
});
test('for any other version it links that release instead of showing old text', () => {
  const text = llmsText('2.0.0', parts, '3.0.0');
  assert.ok(!text.includes('core text'));
  assert.ok(text.includes('https://github.com/rathkit/rte/blob/v2.0.0/packages/rte-core/README.md'));
});
test('no section claims an agent can skip the compiled code', () => {
  assert.ok(!readFileSync('dist/llms.txt', 'utf8').includes('without reading its compiled code'));
});
test('Pack is listed with its published version and links to that release', () => {
  const text = readFileSync('dist/llms.txt', 'utf8');
  const pack = text.split('\n## Pack\n')[1];
  assert.ok(pack.includes(`\`${releases.pack.version}\``) && pack.includes('@rathkit/pack@next'));
  for (const f of ['npm/pack/AGENTS.md', 'docs/options.md', 'docs/migrate/README.md']) assert.ok(pack.includes(`/blob/v${releases.pack.version}/${f}`), f);
  assert.ok(!/\/blob\/main\//.test(pack));
});

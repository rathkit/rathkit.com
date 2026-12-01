// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chartTools, measured, showFigures } from '../src/lib/bench.ts';

const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const releases = json('src/data/releases.json');
const meta = json('src/data/pack-bench/meta.json');
const results = json(`src/data/pack-bench/${meta.file}`);
const charts = readdirSync('src/data/pack-bench').filter((f) => f.endsWith('.svg'));
const html = readFileSync('dist/kit/pack/index.html', 'utf8');
const current = showFigures(results, releases.pack.version);

test('figures show only for the published Pack version', () => {
  assert.equal(measured(results), results.pack.version.replace(/^rkp /, ''));
  assert.equal(showFigures({ pack: { version: 'rkp 1.0.0' } }, '1.0.0'), true);
  assert.equal(showFigures({ pack: { version: 'rkp 1.0.0' } }, '1.0.1'), false);
});
test('every chart was drawn from the copied results', () => {
  assert.equal(charts.length, 9);
  for (const f of charts) {
    const svg = readFileSync(join('src/data/pack-bench', f), 'utf8');
    assert.ok(svg.includes(`Source: ${meta.file}`), `${f} source`);
    assert.ok(svg.includes(`Pack ${measured(results)} `), `${f} version`);
  }
});
test('every tool on every chart has an exact version', () => {
  for (const f of charts.filter((f) => f !== 'scoreboard.svg')) {
    const tools = chartTools(readFileSync(join('src/data/pack-bench', f), 'utf8'), results);
    assert.ok(tools.length > 1, f);
    for (const t of tools) assert.match(t.version, /^\d+\.\d+\.\d+/, `${f} ${t.name}`);
  }
});
test('the page shows all charts and where Pack trails, or says figures are coming', () => {
  if (!current) {
    assert.ok(!html.includes('rk-chart') && !html.includes('Where Pack trails today'));
    return assert.ok(html.includes('are being measured'));
  }
  assert.equal(html.match(/<svg[^>]*class="rk-chart"/g)?.length, charts.length);
  const flat = html.replace(/\s+/g, ' ');
  assert.ok(flat.includes('Where Pack trails today'));
  assert.ok(flat.includes('The goal is to lead in every category, and the work continues release by release.'));
  assert.ok(flat.includes('belong to their owners'));
  for (const row of meta.trails) for (const n of row.issues) assert.ok(html.includes(`https://github.com/rathkit/pack/issues/${n}`), `#${n}`);
});
test('every trailing line names measured tools, issues and a checked milestone', () => {
  assert.match(meta.checked, /^\d{4}-\d{2}-\d{2}$/);
  for (const row of meta.trails) {
    for (const key of row.tools) assert.ok(results.tools[key], key);
    for (const n of row.issues) assert.ok(String(n) in meta.milestones, `#${n}`);
  }
});
test('comparisons appear on the Pack page and nowhere else', () => {
  const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html') && f !== join('kit', 'pack', 'index.html'));
  for (const f of pages) assert.ok(!readFileSync(join('dist', f), 'utf8').includes('rk-chart'), f);
});

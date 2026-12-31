// Reads the built site: run `pnpm build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chartFigures, measured, showFigures, summaryNote } from '../src/lib/bench.ts';

const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const releases = json('src/data/releases.json');
const meta = json('src/data/pack-bench/meta.json');
const results = json(`src/data/pack-bench/${meta.file}`);
const charts = readdirSync('src/data/pack-bench').filter((f) => f.endsWith('.svg'));
const html = readFileSync('dist/kit/pack/index.html', 'utf8');
const current = showFigures(results, releases.pack.version, meta.alsoFor ?? undefined);
const svg = (id) => readFileSync(join('src/data/pack-bench', `${id}.svg`), 'utf8');
const data = json('src/data/pack-bench/charts.json');
const figures = (id) => chartFigures(data, id, results);
const measures = ['build-time', 'build-memory', 'size-minified', 'size-gzip', 'size-brotli', 'size-plain', 'size-plain-gzip', 'size-plain-brotli', 'rebuild-minified', 'rebuild-plain', 'rebuild-memory-minified', 'rebuild-memory-plain', 'dev-start', 'hot-update', 'dev-memory'];

test('figures show only for the published Pack version', () => {
  assert.equal(measured(results), results.pack.version.replace(/^rkp /, ''));
  assert.equal(showFigures({ pack: { version: 'rkp 1.0.0' } }, '1.0.0'), true);
  assert.equal(showFigures({ pack: { version: 'rkp 1.0.0' } }, '1.0.1'), false);
  // A fix release that was not measured again: only the one named, and never the next one.
  assert.equal(showFigures({ pack: { version: 'rkp 1.0.0' } }, '1.0.1', { version: '1.0.1' }), true);
  assert.equal(showFigures({ pack: { version: 'rkp 1.0.0' } }, '1.0.2', { version: '1.0.1' }), false);
});
test('figures from an earlier version say so, and why they still stand', () => {
  if (!current || measured(results) === releases.pack.version) return;
  const text = html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  assert.ok(text.includes(`measured on Pack ${measured(results)}`));
  assert.ok(text.includes(`${releases.pack.version}, was not measured again`));
});
test('every chart was drawn from the copied results', () => {
  assert.equal(charts.length, measures.length + 1);
  for (const f of charts) {
    const svg = readFileSync(join('src/data/pack-bench', f), 'utf8');
    assert.ok(svg.includes(`Source: ${meta.file}`), `${f} source`);
    assert.ok(svg.includes(`Pack ${measured(results)} `), `${f} version`);
  }
});
test('every tool on every chart has an exact version', () => {
  for (const id of measures) {
    const { tools } = figures(id);
    assert.ok(tools.length > 1, id);
    for (const t of tools) assert.match(t.version, /^\d+\.\d+\.\d+/, `${id} ${t.name}`);
  }
});
test('the chart data was written from the copied results, for every chart', () => {
  assert.equal(data.source, meta.file);
  assert.equal(data.pack, measured(results));
  assert.deepEqual(data.charts.map((c) => c.id).sort(), [...measures].sort());
  for (const id of measures) assert.ok(svg(id).includes(`${figures(id).label}: Pack first on ${figures(id).first} of ${figures(id).of} workloads.`), `${id} label`);
});
test('the page shows all charts and where Pack trails, or says figures are coming', () => {
  if (!current) {
    assert.ok(!html.includes('rk-chart') && !html.includes('Where Pack trails today'));
    assert.ok(!/<label[^>]*class="cmp-tile"/.test(html) && !html.includes('class="cmp-panel"'));
    return assert.ok(html.includes('are being measured'));
  }
  assert.equal(html.match(/<svg[^>]*class="rk-chart"/g)?.length, measures.length);
  const flat = html.replace(/\s+/g, ' ');
  assert.ok(flat.includes('Where Pack trails today'));
  assert.ok(flat.includes('The goal is to lead in every category, and the work continues release by release.'));
  assert.ok(flat.includes('belong to their owners'));
  for (const row of meta.trails) for (const n of row.issues) assert.ok(html.includes(`https://github.com/rathkit/pack/issues/${n}`), `#${n}`);
});
test('every trailing line names measured tools, issues and a checked milestone', () => {
  assert.match(meta.checked, /^\d{4}-\d{2}-\d{2}$/);
  for (const row of meta.trails) {
    assert.ok(Array.isArray(row.charts), `${row.what}: charts`);
    for (const id of row.charts) assert.ok(measures.includes(id), id);
    for (const key of row.tools) assert.ok(results.tools[key], key);
    for (const n of row.issues) assert.ok(String(n) in meta.milestones, `#${n}`);
  }
});
test('every workload a chart shows Pack losing or tying is in the list', () => {
  for (const id of measures) {
    const { first, of } = figures(id);
    assert.equal(meta.trails.filter((r) => r.charts.includes(id)).length, of - first, id);
  }
});
test('the page names every tool that finishes the first watch build before Pack, and shows the two close calls', () => {
  if (!current) return;
  const names = { bun: 'Bun', esbuild: 'esbuild', parcel3: 'Parcel 3' };
  const text = html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').split('Where Pack trails today')[1]?.split('Issues and milestones')[0] ?? '';
  const time = (r) => r.startMed ?? r.start;
  const start = (r) => time(results.rebuild.find((x) => x.name === r.name && x.mode === r.mode && x.tool === 'rathkit'));
  const ahead = results.rebuild.filter((r) => r.tool !== 'rathkit' && r.start != null && !r.failed && !/fail|DIFF/i.test(r.runs ?? '') && time(r) <= start(r));
  const near = (name, tool) => time(results.rebuild.find((x) => x.name === name && x.mode === 'minify' && x.tool === tool));
  assert.ok(text.includes(`(${near('ts5', 'rathkit').toFixed(0)} ms, Bun ${near('ts5', 'bun').toFixed(0)})`));
  assert.ok(text.includes(`(${near('zod', 'rathkit').toFixed(1)} ms, Bun ${near('zod', 'bun').toFixed(1)})`));
  const shown = { ts5: 'TypeScript compiler', solid: 'Solid', zod: 'Zod', react: 'React' };
  for (const r of ahead) assert.ok(names[r.tool] && shown[r.name] && text.includes(names[r.tool]) && text.includes(shown[r.name]), `${r.name} ${r.mode} ${r.tool}`);
});
test('comparisons appear on the Pack page and nowhere else', () => {
  const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html') && f !== join('kit', 'pack', 'index.html'));
  for (const f of pages) assert.ok(!readFileSync(join('dist', f), 'utf8').includes('rk-chart'), f);
});
test('a chart is read from the data file into its counts and bars', () => {
  const read = figures('build-time');
  assert.equal(read.label, 'Build time');
  assert.ok(read.first <= read.of);
  assert.deepEqual(read.bars.map((b) => b.name), read.tools.map((t) => t.name));
  for (const b of read.bars) assert.match(b.ratio, /^\d+(\.\d+)?$/);
});
test('missing or inconsistent chart data stops the build', () => {
  const copy = () => structuredClone(data);
  assert.throws(() => chartFigures(data, 'no-such-chart', results), /no chart data/);
  const wrongVersion = copy();
  wrongVersion.charts[0].bars[1].version = '0.0.1';
  assert.throws(() => chartFigures(wrongVersion, wrongVersion.charts[0].id, results), /version/);
  const wrongShown = copy();
  wrongShown.charts[0].bars[1].shown = 'about 2';
  assert.throws(() => chartFigures(wrongShown, wrongShown.charts[0].id, results), /cannot read/);
  const wrongPack = copy();
  wrongPack.pack = '9.9.9';
  assert.throws(() => chartFigures(wrongPack, wrongPack.charts[0].id, results), /Pack/);
});
test('the note under a tile says who is next, ahead or even, with the version', () => {
  const bars = (...list) => ({ bars: list.map(([name, ratio]) => ({ name, ratio })) });
  const v = results.tools.esbuild;
  assert.equal(summaryNote(bars(['Rathkit Pack', '1.00'], ['esbuild', '1.68']), results), `Next on average: esbuild ${v}, 1.68\u00d7`);
  assert.equal(summaryNote(bars(['esbuild', '0.50'], ['Rathkit Pack', '1.00']), results), `Ahead on average: esbuild ${v}, 0.50\u00d7`);
  assert.equal(summaryNote(bars(['esbuild', '1.00'], ['Rathkit Pack', '1.00']), results), `Even on average: esbuild ${v}, 1.00\u00d7`);
  assert.equal(summaryNote(bars(['Rathkit Pack', '1.00'], ['esbuild', '1.00']), results), `Even on average: esbuild ${v}, 1.00\u00d7`);
});
test('the tile counts agree with the summary chart Pack draws', () => {
  const board = svg('scoreboard').match(/aria-label="([^"]+)"/)[1];
  for (const id of measures) {
    const { label, first, of } = figures(id);
    assert.ok(board.includes(`${label} ${first} of ${of}`), label);
  }
});
test('each measure has a tile that picks its chart, versions and trailing issues', () => {
  if (!current) return;
  assert.equal(html.match(/<input[^>]*name="cmp"/g)?.length, measures.length);
  assert.match(html, /<input[^>]*id="cmp-build-time"[^>]*checked/);
  const flat = html.replace(/\s+/g, ' ');
  for (const id of measures) {
    const read = figures(id);
    assert.ok(new RegExp(`<label[^>]*for="cmp-${id}"`).test(html), `${id} tile`);
    assert.ok(flat.includes(summaryNote(read, results)), `${id} note`);
    const panel = flat.split(`data-cmp="${id}"`)[1]?.split('</article>')[0] ?? '';
    assert.ok(panel.includes('rk-chart'), `${id} chart`);
    for (const t of read.tools) assert.ok(panel.includes(`>${t.version}</dd>`), `${id} ${t.name}`);
    const issues = meta.trails.filter((r) => r.charts.includes(id)).flatMap((r) => r.issues);
    for (const n of issues) assert.ok(panel.includes(`/issues/${n}"`), `${id} #${n}`);
    if (!issues.length) assert.ok(!panel.includes('/issues/'), id);
  }
});
test('picking a measure leaves the page where it is', () => {
  const source = readFileSync('src/components/PackFigures.astro', 'utf8');
  assert.ok(!/scrollIntoView|scrollTo|scrollBy/.test(source), 'no script scrolls to the chart');
  // A browser scrolls to the control it focuses, so each hidden radio has to lie over its own tile.
  assert.match(source, /preventScroll: true/);
  assert.match(source, /\.cmp-pick \{[^}]*position: relative/);
  assert.match(source, /\.cmp-pick input \{[^}]*inset: 0;[^}]*width: 100%; height: 100%/);
  if (current) assert.equal(html.match(/<div class="?cmp-pick"?[^>]*>\s*<input[^>]*name="?cmp"?[^>]*>\s*<label/g)?.length, measures.length);
});
test('the picker is six short rows, and each choice is named by its row and its own text', () => {
  if (!current) return;
  const rows = html.split(/<div class="?cmp-row"?/).slice(1);
  assert.equal(rows.length, 6);
  assert.ok(rows.every((r) => (r.split('</fieldset>')[0].match(/<label/g) ?? []).length <= 3));
  for (const id of measures) {
    const names = html.match(new RegExp(`<input[^>]*id="cmp-${id}"[^>]*aria-labelledby="([^"]+)"`))?.[1].split(' ') ?? [];
    assert.equal(names.length, 2, id);
    for (const n of names) assert.ok(html.includes(`id="${n}"`), `${id} ${n}`);
  }
});
test('charts are hidden only where the browser can bring the chosen one back', () => {
  assert.match(readFileSync('src/components/PackFigures.astro', 'utf8'), /@supports selector\(:has\(\*\)\)/);
});
test('the method is folded and closed, every tool version stays outside the fold, and the links stay visible', () => {
  if (!current) return assert.ok(!html.includes('method-fold'), 'no fold while the figures are hidden');
  const fold = html.match(/<details[^>]*method-fold[^>]*>([\s\S]*?)<\/details>/);
  assert.ok(fold, 'fold');
  assert.ok(!/<details[^>]*\sopen[\s>]/.test(fold[0].slice(0, fold[0].indexOf('>') + 1)), 'closed by default');
  assert.match(fold[1], /<summary[^>]*>\s*<h2[^>]*>How this was measured<\/h2>/);
  assert.match(fold[1], /geometric mean/);
  assert.match(fold[1], /Other machines, versions and inputs give other numbers/);
  const outside = html.replace(fold[0], '');
  for (const [name, v] of Object.entries(results.tools)) assert.ok(outside.includes(`${name} ${v}`), `${name} ${v} outside the fold`);
  assert.ok(outside.includes('>Method</a>') && outside.includes('>Results file</a>'));
});
test('the trailing rows call the development server by the name its chart uses', () => {
  const text = meta.trails.map((r) => r.what).join('\n');
  if (!meta.trails.some((r) => r.charts.includes('dev-memory'))) return;
  assert.ok(!/Development server/.test(text));
  assert.ok(/Dev server memory/.test(text));
});

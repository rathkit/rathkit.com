// Writes the RTE API reference, the recipes, the guides and the stability page from RTE's own docs folder.
//   node scripts/rte-docs-pages.mjs <folder that holds api/, recipes/, guides/, STABILITY.md, PLUGINS.md and RELEASING.md> <tag>
// Run it again with a newer folder and tag after a release. It owns src/content/docs/docs/rte/api/,
// recipes/ and guides/ beside it, stability.md, plugins.md and support.md in the same folder, and replaces what is in them.
// A release from before the guides has no guides/ folder, and gets no guide pages.
// The text is RTE's: change it there, not here. This script only adds the page header the site needs, turns links
// between those pages into site links, points links to the other RTE docs at the tag, and fills in the version.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , from, tag] = process.argv;
if (!from || !tag || !/^v\d+\.\d+\.\d+(-[\w.]+)?$/.test(tag)) {
  console.error('usage: node scripts/rte-docs-pages.mjs <folder with api/, recipes/, STABILITY.md> <tag, such as v0.8.0-beta.0>');
  process.exit(1);
}
const root = new URL('..', import.meta.url).pathname;
const docs = join(root, 'src/content/docs/docs/rte');
const github = `https://github.com/rathkit/rte/blob/${tag}/docs/`;

const apiNames = readdirSync(join(from, 'api')).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));
const pagesIn = (folder) => existsSync(join(from, folder)) ? readdirSync(join(from, folder)).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => f.replace(/\.md$/, '')) : [];
const folders = { recipes: pagesIn('recipes'), guides: pagesIn('guides') };
const indexTitles = { recipes: 'Recipes', guides: 'Guides' };
if (!folders.recipes.length) throw new Error('recipes/ has no pages');

const header = (what) => `<!-- Written by scripts/rte-docs-pages.mjs from ${what} at ${tag}. Do not edit: change it in the RTE repository and run the script again. -->`;

// A link to another page of these docs becomes a site link; a link to any other RTE doc points at the tag.
function link(target, where) {
  if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(target)) return target;
  const [path, hash = ''] = target.split('#');
  const [, inFolder, name] = path.replace(/^(\.\.\/|\.\/)+/, '').replace(/\.md$/, '').match(/^(?:(api|recipes|guides)\/)?(.*)$/);
  // A link that names no folder stays in the folder of its own page; two folders may hold a page of one name.
  const folder = inFolder ?? where;
  const anchor = hash ? `#${hash}` : '';
  if (name === 'index' && folder === 'api') return `/docs/rte/api/${anchor}`;
  if (folder === 'api' && apiNames.includes(name) && name !== 'index') return `/docs/rte/api/${name}/${anchor}`;
  if (name === 'STABILITY') return `/docs/rte/stability/${anchor}`;
  if (folders[folder]?.length && name === 'README') return `/docs/rte/${folder}/${anchor}`;
  if (folders[folder]?.includes(name)) return `/docs/rte/${folder}/${name}/${anchor}`;
  if (/^[A-Z][A-Z0-9-]*$/.test(name)) return `${github}${name}.md${anchor}`;
  throw new Error(`${where}: a link goes to ${target}, which is not a page of these docs and not an RTE doc`);
}

// Links outside fenced code only.
function rewrite(text, where) {
  let fence = null;
  return text
    .split('\n')
    .map((line) => {
      const mark = line.match(/^\s*(`{3,}|~{3,})/);
      if (mark) {
        if (!fence) fence = mark[1][0];
        else if (mark[1][0] === fence) fence = null;
        return line;
      }
      if (fence) return line;
      return line.replace(/\]\(([^)\s]+)\)/g, (_, t) => `](${link(t, where)})`);
    })
    .join('\n');
}

function plain(text) {
  return text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/`|\*\*/g, '').replace(/\s+/g, ' ').trim();
}

// The first sentence of the first paragraph, for a page that has no description of its own.
function describe(body) {
  const paragraph = body.split(/\n\s*\n/).find((p) => p.trim() && !/^(#|\||```|<!--|-|\d+\.)/.test(p.trim()));
  const first = plain(paragraph ?? '').match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? plain(paragraph ?? '');
  return first.length > 200 ? `${first.slice(0, 197).trimEnd()}...` : first;
}

const q = (s) => JSON.stringify(s);

function page(title, description, body, what) {
  return `---\ntitle: ${q(title)}\ndescription: ${q(description)}\n---\n\n${header(what)}\n\n${body.trim()}\n`;
}

function split(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { front: {}, body: text };
  const front = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) front[kv[1]] = kv[2].startsWith('"') ? JSON.parse(kv[2]) : kv[2];
  }
  return { front, body: m[2] };
}

function clean(dir) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

let count = 0;

// API reference: every page already has a title and a description.
const api = join(docs, 'api');
clean(api);
for (const name of apiNames) {
  const { front, body } = split(readFileSync(join(from, 'api', `${name}.md`), 'utf8'));
  if (!front.title || !front.description) throw new Error(`api/${name}.md has no title or description`);
  let text = body.replace(/<!--[\s\S]*?-->\n*/, '');
  // The version line: the generated pages carry the version they were built at, which can lag the release.
  // The site writes the published one.
  text = text.replace(/^`(@rathkit\/[\w-]+)`( \d+\.\d+\.\d+[\w.-]*)?$/m, '`$1` {{rte}}');
  if (/^@rathkit\//.test(front.title) && !text.includes(`\`${front.title}\` {{rte}}`)) text = `\`${front.title}\` {{rte}}\n\n${text.trim()}`;
  writeFileSync(join(api, name === 'index' ? 'index.md' : `${name}.md`), page(front.title, front.description, rewrite(text, 'api'), `api/${name}.md`));
  count += 1;
}

// Recipes and guides: a heading becomes the title, and README.md is the index.
for (const [folder, names] of Object.entries(folders)) {
  if (!names.length) continue;
  const out = join(docs, folder);
  clean(out);
  for (const name of ['README', ...names]) {
    const text = readFileSync(join(from, folder, `${name}.md`), 'utf8');
    const h1 = text.match(/^# (.+)\n/);
    if (!h1) throw new Error(`${folder}/${name}.md has no heading`);
    const body = text.slice(h1[0].length);
    const title = h1[1].replace(/^Recipe:\s*/i, '').replace(/^./, (c) => c.toUpperCase());
    writeFileSync(join(out, name === 'README' ? 'index.md' : `${name}.md`), page(name === 'README' ? indexTitles[folder] : title, describe(body), rewrite(body, folder), `${folder}/${name}.md`));
    count += 1;
  }
}

// Stability.
const stability = readFileSync(join(from, 'STABILITY.md'), 'utf8');
const h1 = stability.match(/^# (.+)\n/);
if (!h1) throw new Error('STABILITY.md has no heading');
writeFileSync(
  join(docs, 'stability.md'),
  page(
    'Stability',
    'Which options, events, commands, element events, warning codes and style tokens are stable, and which are experimental.',
    rewrite(`This page describes RTE {{rte}}.\n${stability.slice(h1[0].length)}`, 'stability'),
    'STABILITY.md',
  ),
);
count += 1;

// The plugin guide, whole.
const plugins = readFileSync(join(from, 'PLUGINS.md'), 'utf8');
const ph1 = plugins.match(/^# (.+)\n/);
if (!ph1) throw new Error('PLUGINS.md has no heading');
const pluginBody = plugins.slice(ph1[0].length);
writeFileSync(join(docs, 'plugins.md'), page(ph1[1].replace(/`/g, ''), describe(pluginBody), rewrite(pluginBody, 'plugins'), 'PLUGINS.md'));
count += 1;

// The support, deprecation and version policy: one section of RELEASING.md, as written.
const releasing = readFileSync(join(from, 'RELEASING.md'), 'utf8');
const start = releasing.indexOf('### Support, deprecation and version policy\n');
if (start < 0) throw new Error('RELEASING.md has no support, deprecation and version policy section');
const rest = releasing.slice(start).replace(/^### .+\n/, '');
const end = rest.search(/^#{2,3} /m);
const policy = (end < 0 ? rest : rest.slice(0, end)).trim();
writeFileSync(
  join(docs, 'support.md'),
  page(
    'Support, deprecation and versions',
    'What the editor promises about versions, which releases get fixes, how a name is deprecated before it is removed, and how security fixes are made.',
    rewrite(`${policy}\n\nThis is a section of [RELEASING.md](${github}RELEASING.md), the release guide in the repository.`, 'support'),
    'RELEASING.md',
  ),
);
count += 1;

if (!existsSync(join(docs, 'stability.md'))) throw new Error('stability page was not written');
console.log(`rte-docs-pages: ${count} pages from ${tag}`);

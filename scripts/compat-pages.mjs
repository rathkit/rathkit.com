// Writes one "Migrate from <editor>" page for each rte-compat package, from the packages' own READMEs.
//   node scripts/compat-pages.mjs <folder with <name>.md for each package: core.md, quill.md, ...>
// The text is the README's: its first paragraph, install line, example and "What it covers". Run it again after a release
// that changes a README, and commit the pages it writes. The table in compat-packages.md is made from the same list.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) throw new Error('usage: node scripts/compat-pages.mjs <folder of READMEs>');
const names = ['ckeditor', 'draftjs', 'editorjs', 'froala', 'jodit', 'lexical', 'plate', 'prosemirror', 'quill', 'slate', 'summernote', 'tinymce', 'tiptap', 'toastui', 'trix'];
const out = new URL('../src/content/docs/docs/rte/migrate/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const section = (md, title) => {
  const at = md.indexOf(`\n## ${title}\n`);
  if (at < 0) throw new Error(`no "${title}" section`);
  const rest = md.slice(at + title.length + 5);
  const end = rest.search(/\n## /);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
};
// The READMEs say "our editor"; on the site the editor is RTE.
const rte = (text) => text
  .replaceAll('builds our editor from', 'builds RTE from')
  .replaceAll('over it, until the page has moved to our own API fully', 'over RTE, until the page has moved to RTE\'s own API completely')
  .replaceAll('follow our events', 'follow RTE\'s events')
  .replaceAll('our `<rte-editor>`', 'the `<rte-editor>`')
  .replaceAll('use the element, the selection and our commands', 'use the element, the selection and RTE\'s commands')
  .replaceAll('the day the page uses our commands', 'the day the page uses RTE\'s commands')
  .replaceAll('gives the editor for', 'gives RTE\'s editor for')
  .replace(/\bour (toolbar|selection|commands|events|editor|own)\b/g, 'RTE\'s $1')
  .replace(/\bwe have no item for\b/g, 'RTE has no item for');

const list = [];
for (const slug of names) {
  const md = readFileSync(join(dir, `${slug}.md`), 'utf8');
  const intro = md.match(/^Moves a page off (.+?) in steps\..*$/m);
  if (!intro) throw new Error(`${slug}: the first paragraph has changed shape`);
  const name = intro[1];
  const paragraph = rte(intro[0].replace(/^Moves a page off .+? in steps\. /, ''));
  const install = section(md, 'Install');
  const example = section(md, 'Example');
  const covers = rte(section(md, 'What it covers'));
  const pkg = `@rathkit/rte-compat-${slug}`;
  const partial = slug === 'plate' ? '\n:::note[Partial]\nThis package covers part of that editor\'s documentation. What is covered, and what is not, is in the list under "What it covers".\n:::\n' : '';
  const page = `---
title: Migrate from ${name}
description: Move a page that uses ${name} to RTE in steps with ${pkg}, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: ${name}
---

:::caution[Beta]
\`${pkg}\` is early. It is in \`{{rte}}\`, on npm under the \`next\` tag, and can change between releases.
:::
${partial}
\`${pkg}\` moves a page off ${name} in steps. ${paragraph}

It is for the time in between: it is not a promise to behave like ${name}, and where the two differ, the package's table says so in a note for each row.

## Install

${install}

## Example

${example}

## What it covers

${covers}

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-${slug}/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

${name} and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.
`;
  writeFileSync(join(out, `from-${slug}.md`), page);
  list.push({ slug, name, partial: slug === 'plate' });
}
const overview = new URL('../src/content/docs/docs/rte/compat-packages.md', import.meta.url).pathname;
const rows = [
  '| Moving from | Package |',
  '| --- | --- |',
  ...list.map(({ slug, name, partial }) => `| [${name}](/docs/rte/migrate/from-${slug}/)${partial ? ' (partial)' : ''} | \`@rathkit/rte-compat-${slug}\` |`),
].join('\n');
const text = readFileSync(overview, 'utf8');
const start = '<!-- compat-table:start -->';
const end = '<!-- compat-table:end -->';
if (!text.includes(start) || !text.includes(end)) throw new Error('compat-packages.md has lost its table markers');
writeFileSync(overview, text.slice(0, text.indexOf(start) + start.length) + '\n' + rows + '\n' + text.slice(text.indexOf(end)));
writeFileSync(new URL('../src/data/compat-packages.json', import.meta.url).pathname, JSON.stringify(list, null, 2) + '\n');
console.log(`wrote ${list.length} pages`);

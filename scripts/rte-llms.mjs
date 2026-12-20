// Refreshes src/data/rte-llms.json, the editor text in /llms.txt. Use only README text checked against a published release.
//   node scripts/rte-llms.mjs <folder with root.md and <package>.md files> <version> <commit>
import { readFileSync, writeFileSync } from 'node:fs';
const [dir, version, source] = process.argv.slice(2);
const read = (f) => readFileSync(`${dir}/${f}`, 'utf8');
const root = read('root.md');
const section = (md, title) => {
  const at = md.indexOf(`\n## ${title}\n`);
  if (at < 0) throw new Error(`no "${title}" section`);
  const rest = md.slice(at + title.length + 5);
  const end = rest.search(/\n## /);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
};
const one = (text, from, to) => { if (!text.includes(from)) throw new Error(`not found: ${from}`); return text.replace(from, to); };
const blob = 'https://github.com/rathkit/rte/blob/v{{version}}/';
const absolute = (md) => md.replace(/\]\((?!https?:)([^)]+)\)/g, `](${blob}$1)`);

let status = root.match(/^\*\*Status: beta\.\*\*.*$/m)[0];
status = one(status, `\`${version}\` of the 28 packages is on npm`, '`{{version}}` is on npm');
const whatText = section(root, 'What this is');
const planned = / The framework wrappers and plugins are[^\n]*?planned\./.exec(whatText);
const what = planned ? one(whatText, planned[0], ' The framework wrappers and plugins are separate packages under the `@rathkit` npm scope.') : whatText;
const intro = absolute([
  root.match(/^A rich text editor built from scratch.*$/m)[0], status,
  'Install with `@next`: the `latest` tag is npm\'s placeholder (`0.0.0-stage`), not a release.', '```sh\nnpm install @rathkit/rte-core@next\n```',
  what, section(root, 'What it does today'),
].join('\n\n'));
const packages = absolute(section(root, 'Using with a coding agent').split('\n').filter((l) => l.startsWith('|')).join('\n'));
const names = ['core', 'element', 'ui', 'headless', 'react', 'vue', 'svelte', 'angular', 'jquery', 'themes', 'icons', 'server'];
const sections = Object.fromEntries(names.map((n) => [`rte-${n}`, section(read(`${n}.md`), 'Using with a coding agent')]));
writeFileSync('src/data/rte-llms.json', JSON.stringify({ checked: version, source, intro, packages, sections }, null, 2) + '\n');

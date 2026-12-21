// Puts the RTE playground in dist/kit/rte/playground/. The page, script and style are RTE's own (playground/, taken from the
// release named in playground/SOURCE). The editor script and the style sheets come from the installed @rathkit/rte-ui and
// @rathkit/rte-themes packages, so they are always the ones the site's version is. The page gets the script's integrity
// value from the package, and the head tags the site's checks ask of every page.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const out = join(root, 'dist/kit/rte/playground');
const ui = join(root, 'node_modules/@rathkit/rte-ui');
const themes = join(root, 'node_modules/@rathkit/rte-themes');
const need = [join(ui, 'dist/standalone.js'), join(ui, 'dist/standalone.integrity.json'), join(ui, 'css/base.css'), join(root, 'playground/index.html')];
for (const file of need) if (!existsSync(file)) throw new Error(`playground: ${file} is missing`);

const { sri } = JSON.parse(readFileSync(join(ui, 'dist/standalone.integrity.json'), 'utf8'));
if (!/^sha384-[A-Za-z0-9+/]+={0,2}$/.test(sri)) throw new Error('playground: the integrity record has no sha384 value');

mkdirSync(out, { recursive: true });
cpSync(join(ui, 'dist/standalone.js'), join(out, 'standalone.js'));
cpSync(join(ui, 'css/base.css'), join(out, 'base.css'));
for (const name of ['light', 'dark', 'auto', 'high-contrast', 'density']) cpSync(join(themes, 'css', `${name}.css`), join(out, `${name}.css`));
for (const name of ['playground.js', 'playground.css']) cpSync(join(root, 'playground', name), join(out, name));

const description = 'Try the RTE editor with live options and a toggle for each toolbar item. The link keeps your configuration, and nothing leaves the page.';
const head = [
  `<meta name="description" content="${description}">`,
  '<link rel="canonical" href="https://rathkit.com/kit/rte/playground/">',
  '<meta property="og:title" content="Rathkit RTE playground">',
  `<meta property="og:description" content="${description}">`,
  '<meta property="og:image" content="https://rathkit.com/og/kit-rte.png">',
].join('\n    ');
let html = readFileSync(join(root, 'playground/index.html'), 'utf8');
if (!html.includes('__SRI__') || !html.includes('</title>')) throw new Error('playground: the page has changed shape');
html = html.replace('__SRI__', sri).replace('</title>', `</title>\n    ${head}`);
writeFileSync(join(out, 'index.html'), html);
console.log(`playground: dist/kit/rte/playground (script ${sri.slice(0, 16)}...)`);

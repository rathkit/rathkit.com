// Every library and tool on the site. The home page, /kit/ and each product page are built from this list.
// A new product is one entry here and its version in releases.json.

export type ProductSlug = 'rte' | 'pack' | 'nx-plugin';

export interface Product {
  slug: ProductSlug;
  name: string;
  /** A few words for the tile in the home page opening. */
  tile: string;
  summary: string;
  /** The key in releases.json. */
  release: 'rte' | 'pack' | 'nx';
  install: string;
  /** Where the install commands apply and what they were run with. */
  installNote?: string;
  docs?: string;
  /** The page that explains how it is built, once the product has one. */
  architecture?: string;
  /** A page that runs the product, once it has one. */
  playground?: string;
  verify?: string;
  repo: string;
  worksWith: ProductSlug[];
  /** The pieces that flow onto the product's card. */
  parts: string[];
  /** What it does, from its published docs or README. */
  features: { title: string; text: string }[];
}

export const products: readonly Product[] = [
  {
    slug: 'rte',
    name: 'RTE',
    tile: 'text editor',
    summary: 'A rich text editor with wrappers for the major frameworks.',
    release: 'rte',
    install: 'npm install @rathkit/rte-core@next @rathkit/rte-headless@next @rathkit/rte-element@next',
    docs: '/docs/rte/',
    architecture: '/docs/rte/architecture/',
    playground: '/kit/rte/playground/',
    verify: '/docs/verify/',
    repo: 'https://github.com/rathkit/rte',
    worksWith: [],
    parts: ['core', 'headless', 'element', 'themes'],
    features: [
      { title: 'Text and blocks', text: 'Formatting and highlights, headings, quotes, code, find and replace, and an HTML source view.' },
      { title: 'Lists and tables', text: 'Nested and task lists. Tables with merged cells, column widths and header rows.' },
      { title: 'Images and footnotes', text: 'Images checked by their content, uploads with progress and retry, captions, and footnotes that renumber themselves.' },
      { title: 'Paste cleanup', text: 'Word processor markup is removed and nested lists are rebuilt.' },
      { title: 'Markdown', text: 'Opt-in reading and writing of Markdown.' },
      { title: 'Plugins', text: 'Features are plugins on the same public API that yours can use.' },
    ],
  },
  {
    slug: 'pack',
    name: 'Pack',
    tile: 'bundler',
    summary: 'A JavaScript and TypeScript bundler written in Rust.',
    release: 'pack',
    install: 'npm install --save-dev @rathkit/pack@next',
    docs: '/docs/pack/',
    architecture: '/docs/pack/architecture/',
    verify: '/docs/verify/',
    repo: 'https://github.com/rathkit/pack',
    worksWith: [],
    parts: ['bundle', 'serve', 'analyze', 'migrate'],
    features: [
      { title: 'Bundles', text: 'JavaScript, TypeScript, JSX, JSON and CSS, with tree shaking, code splitting, minifying and source maps.' },
      { title: 'HTML pages', text: 'Follows the scripts, style sheets and images a page names, and writes it again with the built files.' },
      { title: 'Resolves like Node', text: 'Plus tsconfig paths, aliases, and the exports and imports maps of packages.' },
      { title: 'Development server', text: 'Live reload and module replacement in the open page.' },
      { title: 'Type declarations', text: 'Writes declaration files for your entries, using your project’s TypeScript.' },
      { title: 'Plugins', text: 'Runs plugins written for other bundlers, from a Node process.' },
      { title: 'Runs your tools', text: 'Vitest, Storybook and Angular builds run on Pack, with rkp exec before the command.' },
    ],
  },
  {
    slug: 'nx-plugin',
    name: 'Nx plugin',
    tile: 'Pack in Nx',
    summary: 'Rathkit Pack in Nx workspaces.',
    release: 'nx',
    install: 'pnpm nx add @rathkit/nx-plugin',
    installNote:
      'In an existing Nx workspace. Run on Linux with pnpm 12.14.0, Nx 24.2.1 and plugin 0.2.1-beta.0, with the Nx install script allowed. If pnpm stops with ERR_PNPM_IGNORED_BUILDS, the plugin docs show the fix.',
    docs: '/docs/nx-plugin/',
    repo: 'https://github.com/rathkit/nx-plugin',
    worksWith: ['pack'],
    parts: ['build', 'serve', 'watch', 'init'],
    features: [
      { title: 'Inferred tasks', text: 'A project with a rathkit.config file gets build and watch, and apps get serve.' },
      { title: 'Cached builds', text: 'A repeated build with unchanged inputs is read from the Nx cache.' },
      { title: 'Libraries', text: 'Library projects build ES module and CommonJS files.' },
      { title: 'Generators', text: 'Make a workspace, an application or a library, or convert a project that builds with Vite, webpack, rspack or esbuild.' },
      { title: 'Targets by hand', text: 'Build and serve executors for targets written in project.json.' },
    ],
  },
];

export function version(p: Product, releases: Record<string, { version?: string }>): string {
  const found = releases[p.release]?.version;
  if (!found) throw new Error(`${p.slug} has no "${p.release}" version in releases.json`);
  return found;
}

/** The products this one works with, and the ones that work with it. */
export function related(slug: ProductSlug): Product[] {
  const own = products.find((p) => p.slug === slug)?.worksWith ?? [];
  return products.filter((p) => own.includes(p.slug) || p.worksWith.includes(slug));
}

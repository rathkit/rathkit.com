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
  docs?: string;
  verify?: string;
  repo: string;
  worksWith: ProductSlug[];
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
    verify: '/docs/verify/',
    repo: 'https://github.com/rathkit/rte',
    worksWith: [],
  },
  {
    slug: 'pack',
    name: 'Pack',
    tile: 'bundler',
    summary: 'A JavaScript and TypeScript bundler written in Rust.',
    release: 'pack',
    install: 'npm install --save-dev @rathkit/pack@next',
    docs: '/docs/pack/',
    verify: '/docs/verify/',
    repo: 'https://github.com/rathkit/pack',
    worksWith: [],
  },
  {
    slug: 'nx-plugin',
    name: 'Nx plugin',
    tile: 'Pack in Nx',
    summary: 'Rathkit Pack in Nx workspaces.',
    release: 'nx',
    install: 'nx add @rathkit/nx-plugin',
    repo: 'https://github.com/rathkit/nx-plugin',
    worksWith: ['pack'],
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

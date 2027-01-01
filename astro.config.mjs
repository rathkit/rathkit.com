import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { existsSync, readdirSync } from 'node:fs';
import { codeThemes } from './src/styles/code-themes.mjs';

// The API reference pages are written by scripts/rte-docs-pages.mjs; the sidebar lists what is there.
const apiTopics = ['options', 'events', 'commands', 'warnings', 'tokens', 'plugin-api'];
const apiPages = readdirSync('src/content/docs/docs/rte/api')
  .filter((f) => f.endsWith('.md') && f !== 'index.md')
  .map((f) => f.replace(/\.md$/, ''))
  .filter((name) => !apiTopics.includes(name))
  .sort();

// Marketing pages live in src/pages. Starlight serves the docs under /docs/
// because its content sits in src/content/docs/docs.
export default defineConfig({
  site: 'https://rathkit.com',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [
    starlight({
      title: 'Rathkit',
      description: 'Libraries and tools built from scratch. Ships with nothing else.',
      logo: {
        light: './src/assets/lockup.svg',
        dark: './src/assets/lockup-dark.svg',
        replacesTitle: true,
      },
      favicon: '/favicon.svg',
      customCss: ['./src/styles/fonts.css', './src/styles/brand.css', './src/styles/docs.css'],
      expressiveCode: {
        themes: codeThemes,
        useStarlightUiThemeColors: true,
        styleOverrides: { borderRadius: '2px', frames: { shadowColor: 'transparent' } },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/rathkit' },
        { icon: 'x.com', label: 'X', href: 'https://x.com/rathkit_dev' },
        { icon: 'blueSky', label: 'Bluesky', href: 'https://bsky.app/profile/rathkit.com' },
        { icon: 'discord', label: 'Discord', href: 'https://discord.gg/A5VBxgPaex' },
        { icon: 'heart', label: 'Sponsor', href: 'https://github.com/sponsors/rathpc' },
      ],
      routeMiddleware: './src/routeData.ts',
      components: { MarkdownContent: './src/components/DocsContent.astro', Footer: './src/components/DocsFooter.astro', SocialIcons: './src/components/DocsNav.astro' },
      sidebar: [
        { label: 'Rathkit', items: ['docs', 'docs/principles', 'docs/free-and-paid', 'docs/security', 'docs/verify'] },
        {
          label: 'RTE',
          items: [
            'docs/rte',
            'docs/rte/features',
            { label: 'Compatibility', link: '/docs/rte/compatibility/' },
            'docs/rte/quick-start',
            'docs/rte/starters',
            {
              label: 'Move to RTE',
              items: [
                'docs/rte/migrate',
                'docs/rte/compat-packages',
                {
                  label: 'From other editors',
                  collapsed: true,
                  items: [{ autogenerate: { directory: 'docs/rte/migrate' } }],
                },
              ],
            },
            {
              label: 'API reference',
              collapsed: true,
              items: [
                'docs/rte/api',
                ...apiTopics.map((name) => `docs/rte/api/${name}`),
                { label: 'Packages', collapsed: true, items: apiPages.filter((n) => !n.startsWith('rte-compat-')).map((name) => `docs/rte/api/${name}`) },
                { label: 'Compatibility packages', collapsed: true, items: apiPages.filter((n) => n.startsWith('rte-compat-')).map((name) => `docs/rte/api/${name}`) },
              ],
            },
            // From the first RTE release that has guides; the script that writes the pages makes the folder.
            ...(existsSync(new URL('./src/content/docs/docs/rte/guides/', import.meta.url)) ? [{ label: 'Guides', collapsed: true, items: [{ autogenerate: { directory: 'docs/rte/guides' } }] }] : []),
            { label: 'Recipes', collapsed: true, items: [{ autogenerate: { directory: 'docs/rte/recipes' } }] },
            'docs/rte/stability',
            'docs/rte/support',
            'docs/rte/plugins',
            'docs/rte/architecture',
            { label: 'Framework wrappers', items: ['docs/rte/react', 'docs/rte/vue', 'docs/rte/svelte', 'docs/rte/angular', 'docs/rte/jquery'] },
          ],
        },
        { label: 'Pack', items: ['docs/pack', 'docs/pack/quick-start', 'docs/pack/options', 'docs/pack/plugins', 'docs/pack/architecture'] },
        { label: 'Nx plugin', items: ['docs/nx-plugin', 'docs/nx-plugin/tasks', 'docs/nx-plugin/generators'] },
      ],
      head: [
        { tag: 'link', attrs: { rel: 'preload', href: '/fonts/geist-latin-wght-normal.woff2', as: 'font', type: 'font/woff2', crossorigin: '' } },
        { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico?v=2', sizes: '48x48' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png?v=2' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
      ],
    }),
  ],
});

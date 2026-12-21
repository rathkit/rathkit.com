---
title: Starters
description: Small RTE projects for eleven stacks, with the editor, a Bold button and the document's HTML under it, to copy and run.
sidebar:
  label: Starters
---

:::caution[Beta]
RTE is in beta, so these projects can change between releases. Each one pins its own lockfile and uses the `next` tag.
:::

A starter is a small project of its own with its own lockfile. It shows the editor, a Bold button, and the document's HTML under it.

| Starter | Stack |
| --- | --- |
| [`vanilla`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/vanilla) | No framework: the custom elements, with Vite |
| [`react`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/react) | React, with Vite |
| [`vue`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/vue) | Vue, with Vite |
| [`svelte`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/svelte) | Svelte, with Vite |
| [`angular`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/angular) | Angular |
| [`jquery`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/jquery) | jQuery, with Vite |
| [`next`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/next) | Next.js, App Router |
| [`nuxt`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/nuxt) | Nuxt |
| [`sveltekit`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/sveltekit) | SvelteKit |
| [`astro`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/astro) | Astro |
| [`server-form`](https://github.com/rathkit/rte/tree/v{{rte}}/starters/server-form) | A form a server renders, the shape of a server-side page, with a plain Node server |

## Use one

Copy a folder out of the repository at the release tag, then install and run it:

```sh
git clone --depth 1 --branch v{{rte}} https://github.com/rathkit/rte.git
cp -r rte/starters/vanilla my-editor
cd my-editor
pnpm install
pnpm update "@rathkit/*"
pnpm dev
```

The starters use pnpm. The editor is on the `next` tag while it is in beta, and a lockfile keeps `next` at the version it first resolved. A release tag
never changes, so a copy taken from `v{{rte}}` may start on an older beta. `pnpm update "@rathkit/*"` moves it to the newest one, so run it once after the install.

The RTE repository has a check, `tools/starters/run.sh <name>`, that installs a starter from its lockfile, builds it, serves the build and
drives it in Chromium with the network off for everything after the install.

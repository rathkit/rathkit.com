---
title: Nx plugin documentation
description: Documentation for @rathkit/nx-plugin, which runs Pack, the Rathkit bundler, inside an Nx workspace. The beta is on npm.
sidebar:
  label: Overview
  order: 1
---

`@rathkit/nx-plugin` runs [Pack](/docs/pack/) inside an [Nx](https://nx.dev) workspace. It gives
your projects `build`, `serve` and `watch` tasks, and Nx caches the builds.

:::caution[Beta]
The beta, `{{nx}}`, is on npm under the `next` tag. Tasks and options can still change between
releases. These steps were run against `{{nx.tested}}` with Pack `{{pack.tested}}`, Nx 24.1.0,
pnpm 12.14.0 and Node.js 26.12.0 on Linux.
:::

## What you need

| Needs | Versions |
| --- | --- |
| Nx and `@nx/devkit` | 23 or 24 |
| Node.js | 22 or later |
| `@rathkit/pack` | Any version. The install below adds the current beta |

You also need an existing Nx workspace. The plugin has no dependencies of its own: it uses the Nx
of your workspace, and Pack is installed beside it.

## Install

If pnpm has not been told whether Nx's install script may run, allow it first. Without this,
pnpm stops with `ERR_PNPM_IGNORED_BUILDS` and `nx add` fails partway.

```yaml
# pnpm-workspace.yaml
allowBuilds:
  nx: true
```

Then add the plugin:

```sh
pnpm nx add @rathkit/nx-plugin
```

This does four things:

- Adds the plugin to `plugins` in `nx.json`.
- Adds `@rathkit/nx-plugin` and `@rathkit/pack` to your dev dependencies. `@rathkit/pack` is
  written as `next`, the tag the betas are published under.
- Writes a `rathkit.config.mjs` in each project that has an `index.html`, a `src/main.*` or a
  `src/index.*` file and no `build` target yet.
- Adds `dist` to `.gitignore`, if the workspace has one.

pnpm can hold back a version that was published very recently (its `minimumReleaseAge` setting),
so right after a release you may get the previous beta.

## Quick start

Take an app with a page and a script:

```html
<!-- apps/web/index.html -->
<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>Demo</title></head>
  <body>
    <p id="out"></p>
    <script type="module" src="./src/main.ts"></script>
  </body>
</html>
```

```ts
// apps/web/src/main.ts
document.getElementById('out')!.textContent = 'Hello from Nx';
```

The app needs a `package.json` so that Nx sees it as a project:

```json
{ "name": "web", "private": true }
```

If you added the app after installing the plugin, create its config file:

```sh
pnpm nx g @rathkit/nx-plugin:init --project=web
```

Build it:

```sh
pnpm nx build web
```

The built page and script are in `apps/web/dist`. To serve the app while you work on it:

```sh
pnpm nx serve web
```

The development server listens on `http://localhost:5173/`.

Next: [Tasks, caching and libraries](/docs/nx-plugin/tasks/).

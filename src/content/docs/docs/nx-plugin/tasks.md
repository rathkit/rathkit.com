---
title: Nx plugin tasks
description: The tasks the Rathkit Nx plugin infers, what Nx caches, how libraries are built, and how to write targets by hand.
sidebar:
  label: Tasks and options
  order: 2
---

:::caution[Beta]
These steps were run against `{{nx.tested}}` with Pack `{{pack.tested}}` and Nx 24.2.1 on Linux.
:::

## Inferred tasks

A project with a `rathkit.config.mjs` (or `.js`, `.cjs`) next to its `package.json` or
`project.json` gets these tasks. You do not write them.

| Task | What it does | Cached | Output |
| --- | --- | --- | --- |
| `build` | Builds the project with `rkp bundle` | Yes | `dist` in the project |
| `serve` | Runs the development server, on port 5173 | No | |
| `watch` | Builds again after every change | No | `dist` in the project |

All three first build the projects that this one depends on.

To start the `watch` task, name it through `run`, because `nx watch` is a command of Nx itself:

```sh
pnpm nx run web:watch
```

To see what a project got:

```sh
pnpm nx show project web
```

## What is cached

Nx restores a `build` from its cache when none of these changed:

- the files of the project and of the projects it depends on,
- the root `tsconfig.json` and `tsconfig.base.json`, and the browserslist files,
- the project's `.env*` files,
- the installed `@rathkit/pack`,
- the `NODE_ENV`, `BROWSERSLIST` and `BROWSERSLIST_ENV` variables.

In the tested workspace, a build after deleting the output folders restored them from the cache.
A build after editing a library, or with another `NODE_ENV`, ran again.

## Libraries

A project whose `package.json` has `main`, `module`, `types` or `exports`, and that has no
`index.html`, is built as a library. It gets `build` and `watch`, and no `serve`.

The build writes an ES module (`index.mjs`), a CommonJS file (`index.cjs`) and a `package.json`
into `dist`. It writes declaration files too when `typescript` is installed and the project has a
`tsconfig.json`. Packages stay outside the bundle. Your own `package.json` is not edited.

For other projects of the workspace to use the library, point its `package.json` at `dist`:

```json
{
  "name": "@demo/greet",
  "version": "0.0.0",
  "private": true,
  "files": ["dist"],
  "main": "./dist/index.cjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs"
    }
  }
}
```

An app that depends on it, with `"@demo/greet": "workspace:*"` in its dependencies, builds the
library first.

The `package.json` written into `dist` keeps `"private": true`. Remove that line from your own
file before you publish the folder.

## Targets written by hand

To change the options, write the target in the project's `project.json`:

```json
{
  "name": "web",
  "targets": {
    "build": {
      "executor": "@rathkit/nx-plugin:build",
      "options": { "outputPath": "{projectRoot}/out", "minify": true, "sourcemap": true }
    },
    "serve": {
      "executor": "@rathkit/nx-plugin:serve",
      "options": { "port": 4200 }
    }
  }
}
```

:::danger
`build` deletes the `outputPath` folder before it writes. Point it only at a folder that holds
nothing but build output, or set `"clean": false` to keep what is there.
:::

Changing `build` does not change the inferred `watch` task, which still writes to `dist`. Give
`watch` its own options if you need another folder.

## Options

The options of the `build` executor you are most likely to need:

| Option | Meaning |
| --- | --- |
| `entry` | The entry or entries, from the project folder. Default: `index.html`, else `src/main.*` or `src/index.*` |
| `outputPath` | Where the build is written, from the workspace root |
| `clean` | Delete `outputPath` first. Default: `true` |
| `minify` | Minify the output. Default: `false` |
| `sourcemap` | `true`, `"inline"` or `"external"` |
| `format` | `esm`, `cjs` or `iife`, or a list |
| `target` | `es2015` to `es2025`, `esnext`, or engines such as `chrome80` |
| `external` | Packages left out of the bundle |
| `define` | Constants replaced in the code |
| `args` | Further `rkp` options, passed as written. See [Pack options](/docs/pack/options/) |

The full lists are in the
[`build`](https://github.com/rathkit/nx-plugin/blob/main/src/executors/build/schema.json) and
[`serve`](https://github.com/rathkit/nx-plugin/blob/main/src/executors/serve/schema.json)
schemas.

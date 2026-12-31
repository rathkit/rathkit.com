---
title: Nx plugin generators
description: Create a workspace, an application or a library that builds with Pack, or convert projects that build with Vite, webpack, rspack or esbuild.
sidebar:
  label: Generators
  order: 3
---

:::caution[Beta]
The commands on this page were run against `{{nx.tested}}` with Pack `{{pack.tested}}`, Nx 24.2.1 and
pnpm 12.14.0 on Linux. The parts that were not run say so.
:::

## A new workspace

```sh
pnpm create nx-workspace acme --preset=@rathkit/nx-plugin@next
```

This makes a workspace named `acme` with one React application, `web`. Add `--appName=shop` for
another name, or `--framework=none` for a page and a TypeScript file without React.

pnpm can hold back a version that was published in the last day, so a new workspace may start
with an older Pack. Name the version to get the current one:

```sh
cd acme
pnpm add -Dw @rathkit/pack@{{pack}}
pnpm nx build web
```

## An application or a library

```sh
pnpm nx g @rathkit/nx-plugin:application apps/shop --framework=none --port=4300
pnpm nx g @rathkit/nx-plugin:library libs/ui --publishable
```

| Generator | What it makes | Options |
| --- | --- | --- |
| `application` | A page, its script and its styles, with a minified `build` and a `serve` with hot updates | `--framework=react` (default) or `none`, `--port` |
| `library` | A library that builds to an ES module and a CommonJS file, and to declaration files when `typescript` is installed | `--publishable` leaves out `"private": true` |

Both take `--name`. With `--dry-run`, any generator shows what it would write and writes nothing.

## A project that is already there

`configuration` lets Pack build a project that has no build yet. Name the project with `--project`:

```sh
pnpm nx g @rathkit/nx-plugin:configuration --project=shop
```

With `--library` it also fills in `main`, `module`, `types`, `exports` and `files` in the project's `package.json`,
if it has none of the fields a library needs.

## Converting from another bundler

`convert` finds the projects that build with `@nx/vite`, `@nx/webpack`, `@nx/rspack` or `@nx/esbuild`,
and writes the same build for Pack into their targets. Look at the change first:

```sh
pnpm nx g @rathkit/nx-plugin:convert --dry-run
pnpm nx g @rathkit/nx-plugin:convert --project=web
```

Without `--project` it converts every project it can.

- It changes the project's targets and removes no file, so `git diff` shows the whole change.
- It prints what it did not take over, such as `fileReplacements` or other webpack plugins. A project it
  cannot convert is left as it was, and the reason is printed.
- A Vite project keeps its `vite.config` file and plugins. It needs Pack `0.8.0-beta.0` or newer, and
  `vite` has to stay installed.
- A webpack or rspack project with a page gets an `index.html` of its own.

One Vite project was converted for this page, and its build was opened in Chromium, Firefox and WebKit.
The webpack, rspack and esbuild conversions are covered by the plugin's own tests only.

### Module federation

Hosts and remotes made by Nx's own generators are converted too. This needs Pack `0.8.0-beta.0` or
newer, and is covered by the plugin's own tests only.

- With Nx 24, projects that use the Vite bundler are converted. Those made for rspack or rsbuild are not.
- With Nx 23, webpack and rspack projects are converted.
- A change reloads the page: there are no hot updates with module federation.
- Applications rendered on a server are not converted.

The [plugin's README](https://github.com/rathkit/nx-plugin/blob/v{{nx}}/README.md) has the details.

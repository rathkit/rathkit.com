---
title: Pack options
description: Every option of the rkp command, grouped by what it does, with the commands that were run to check them.
sidebar:
  label: Options
  order: 3
---

:::caution[Beta]
Every command on this page was run against the published `{{pack.tested}}` package on Linux,
except `--open` and `--real-federation-plugin`. Of the `rkp exec` commands, only Vitest was run for it.
Options can change between releases. The list is also what `rkp` accepts: a word that
starts with a dash and is not an option is an error (exit code 2), never a file name.
:::

## The commands

```sh
rkp bundle ENTRY... [options]     # build, then stop
rkp serve  ENTRY... [options]     # build and serve for development
rkp --version                     # prints "rkp {{pack}}"
```

An entry is a JavaScript, TypeScript, JSX or TSX file, or an HTML page. A page is built along
with the scripts and style sheets it names. `rkp serve` takes the same options as `rkp bundle`,
and the ones in [The development server](#the-development-server).

`rkp bundle --help` and `rkp serve --help` print every option with what it does.

An option takes its value as the next word or after `=`: `--outfile dist/app.mjs` or
`--outfile=dist/app.mjs`. One that can be given more than once also accepts `:`, as in `--define:KEY=VALUE`. The JavaScript API takes the same
options in camel case (`--minify-whitespace` is `minifyWhitespace`); see the
[package README](https://github.com/rathkit/pack/blob/main/npm/pack/README.md).

## Output

| Option | What it does |
| --- | --- |
| `--outfile FILE` | Writes one file. Style sheets the entry imports go beside it, with the extension `.css` |
| `--outdir DIR` | Writes the files into a folder and lists them. A single bundle is `bundle.js` |
| `--splitting` | With `--outdir` and the `esm` format, puts code shared by entries and `import()` targets in their own files |
| `--format esm\|cjs\|iife` | The module format. Default `esm` |
| `--global-name NAME` | For `iife`, the global that holds the entry's exports |
| `--global SPEC=NAME` | For `iife`, the global that stands for an external module: `--external react --global react=React` |
| `--sourcemap[=linked\|inline\|external]` | Writes a source map. Plain `--sourcemap` is `linked`: a `.map` file and a comment that points to it |
| `--no-sources-content` | Leaves the source text out of the map |
| `--metafile=FILE` | Writes JSON that lists the inputs, the outputs and what each imports and exports. The sizes in it are estimates |
| `--entry-names=T` | The names of entry files. `[name]` and `[hash]` are filled in. Default `[name]`. May hold folders: `js/[name].[hash]` |
| `--chunk-names=T` | The names of the other files. Default `[name]-[hash]`. May hold folders |
| `--list-files FILE` | Writes the path of every file the build wrote, one to a line |
| `--depfile FILE` | Writes the files the build looked at, as JSON, for a build system that caches |
| `--out-extension:.js=.mjs` | The extension of each kind of output file. `.css=` works too |
| `--legal-comments=eof\|none\|linked\|external` | Where comments that say who wrote code and under what terms go. Default `eof`, after the code of the file |
| `--banner:js=TEXT`, `--footer:js=TEXT` | Text put around every JavaScript file. `:css=` does the same for style sheets |

With neither `--outfile` nor `--outdir`, `rkp bundle` prints the result.

```sh
rkp bundle src/main.ts --outfile dist/app.mjs
rkp bundle src/main.ts --outdir dist --splitting
rkp bundle src/main.ts --outfile dist/app.js --format iife --global-name App
rkp bundle src/main.ts --outdir dist --splitting --entry-names=[name]-[hash] --chunk-names=[name]-[hash]
```

## Smaller output

| Option | What it does |
| --- | --- |
| `--minify` | `--minify-whitespace`, `--minify-identifiers` and `--minify-syntax` together |
| `--minify-whitespace` | Removes spaces, line breaks and comments |
| `--minify-identifiers` | Shortens the names of local variables |
| `--minify-syntax` | Rewrites code into shorter forms that do the same |
| `--keep-names`, `--no-keep-names` | Keep the `.name` of functions, classes and variables that name an anonymous function when shortening names, or not. Default: kept when decorators are on, because frameworks read class names at run time |
| `--no-treeshake` | Keeps code nothing uses. Tree shaking is on by default |
| `--drop:console`, `--drop:debugger` | Removes `console.*(...)` calls (arguments included) and `debugger` statements |
| `--pure:NAME` | Calls of `NAME` (a name, or a chain such as `styled.div`) have no side effects, so an unused one is removed |
| `--target=T` | The JavaScript the output may use: `es2015` to `es2025`, or `esnext` (default, rewrites nothing), or engines such as `chrome80,safari13.1,node18` |
| `--supported:NAME=true\|false` | One feature the output may use or not, whatever the target says: `--supported:async-await=false` rewrites `await` |
| `--browserslist QUERIES` | The browsers to build for when there is no `--target`, such as `'chrome >= 80'`. Without it, the project's own browserslist is read |

Newer syntax than the target is rewritten. For example, with `--target=es2019` the line
`export const f = (a) => a?.b ?? 1;` becomes

```js
var __rk0;
const f = (a) => ((__rk0 = (a == null ? void 0 : a.b) ) != null ? __rk0 :  1);
export { f };
```

## Finding modules

| Option | What it does |
| --- | --- |
| `--external NAME` | Leaves an import out of the bundle. Can be repeated |
| `--packages=external` | Leaves out every import of a package (a name that is not a path) |
| `--alias NAME=PATH` | The name, and anything below it, resolves to the path |
| `--condition NAME` | Adds a condition to follow in the `exports` and `imports` of packages. Can be repeated |
| `--main-field NAME` | A `package.json` field to read an entry from. The first use replaces the default list; repeat it to add more |
| `--resolve-extensions=.ts,.js` | The extensions to try for an import with none |
| `--preserve-symlinks` | Does not follow symbolic links to their real path |
| `--platform-browser` | Builds for a browser: Node's built-in modules that no plugin supplies become empty modules |
| `--original-paths` | Names of files in the output keep their original paths in maps and in `import.meta.url`, and a `require` with a variable looks from the module's original folder |
| `--inject:FILE` | What the file exports stands in for the globals of those names, in every module that uses one |

## Values and files

| Option | What it does |
| --- | --- |
| `--define KEY=VALUE` | Replaces an expression (`__VERSION__`, `process.env.NODE_ENV`) with a constant, a name or an expression. `--define:KEY=VALUE` works too |
| `--loader .ext=NAME` | How to read files with that extension: `text`, `base64`, `dataurl`, `binary`, `file`, `empty`, `css` or `local-css`. `--loader:.ext=NAME` works too |
| `--asset-names T` | The names of copied files. `[name]`, `[hash]` and `[ext]` (no dot) are filled in |
| `--public-path P` | What the addresses of copied files start with |

```sh
rkp bundle src/main.ts --outfile dist/app.mjs --define __VERSION__='"1.0"' --loader .svg=dataurl
rkp bundle src/main.ts --outdir dist --loader .svg=file --asset-names '[name]-[hash]' --public-path /assets/
```

The second command copies `logo.svg` to `dist/logo-gbkgv3lr.svg` and writes its address in the
script as `/assets/logo-gbkgv3lr.svg`.

### Environment variables

`import.meta.env` holds `MODE`, `DEV`, `PROD`, `SSR` and `BASE_URL`, and the variables of the
`.env`, `.env.local`, `.env.[mode]` and `.env.[mode].local` files whose names start with `VITE_`.
The rest of a `.env` file is not put in the output.

| Option | What it does |
| --- | --- |
| `--mode NAME` | The mode. `import.meta.env.MODE`, and which `.env.[mode]` file is read. Default `production`; `development` for `rkp serve` |
| `--env-dir DIR` | Where the `.env` files are. Default: the current folder |
| `--env-prefix P` | A prefix that lets a variable through, in place of `VITE_`. Can be repeated |
| `--no-env-files` | Reads no `.env` files |

With a `.env` file that holds `VITE_A=one`, `APP_B=two` and `SECRET=x`, a script that prints
`import.meta.env.VITE_A`, `import.meta.env.APP_B` and `import.meta.env.SECRET` prints
`undefined two undefined` after `--env-prefix APP_`, and `one undefined undefined` after
`--mode staging`.

## TypeScript and JSX

| Option | What it does |
| --- | --- |
| `--tsconfig FILE`, `--no-tsconfig` | Use this `tsconfig.json`, or none. By default the nearest one is found and `extends` is followed |
| `--tsconfig-raw=JSON` | A tsconfig given as text, used in place of any file |
| `--experimental-decorators` | TypeScript's legacy decorators, in place of the standard ones |
| `--decorator-metadata` | Writes `emitDecoratorMetadata` output |
| `--strict-null-checks` | The same as `strictNullChecks` in a tsconfig |
| `--jsx automatic\|classic` | The JSX transform. Default `automatic` |
| `--jsx-import-source S` | The package that supplies `jsx-runtime`, for `automatic`. Default `react` |
| `--jsx-factory F`, `--jsx-fragment F` | The functions JSX becomes, for `classic`. Defaults `React.createElement` and `React.Fragment` |
| `--jsx-dev` | JSX becomes `jsxDEV`, told where each element is written |
| `--dts` | Writes `.d.ts` files for the entries, next to the output |
| `--dts-dir=DIR` | Writes them to this folder instead |
| `--dts-bundle` | One declaration file per entry |

A `tsconfig.json` supplies `paths`, `baseUrl`, `jsx`, `jsxImportSource`, `jsxFactory`,
`jsxFragmentFactory`, `experimentalDecorators`, `emitDecoratorMetadata` and `strictNullChecks`.

`--dts` and its two companions write the files with your project's own `typescript` package, so
it must be installed, and it needs Node. They were run with TypeScript 5.9.3 and 7.0.2, the
native version, and `--dts` and `--dts-dir` wrote `greet.d.ts` and `main.d.ts` with both.
`--dts-bundle` wrote one declaration file with both as well. Version 7 has no JavaScript API,
so with it Pack takes the declarations that the `tsc` command line writes and merges them
itself.

## Plugins and configuration

| Option | What it does |
| --- | --- |
| `--config FILE` | A config file that lists plugins. By default `rathkit.config.mjs`, `.js` or `.cjs`, or a `.parcelrc`, next to the project |
| `--no-config` | Ignores the config file |
| `--watch` | Builds again when a file the build read changes. Ctrl-C ends it |
| `--federation FILE` | Module federation options as JSON: `exposes`, `remotes`, `shared` and the rest. Needs `esm` and `--outdir` |

[Plugins](/docs/pack/plugins/) shows each kind of plugin working. With `--watch`, a change to
`src/greet.ts` printed `changed: src/greet.ts` and `rebuilt in 1 ms`.

A build with `--federation` of `{"name":"shop","exposes":{"./greet":"./src/greet.ts"},"shared":{}}`
wrote `remoteEntry.js`, `mf-manifest.json` and a `@mf-types` folder next to the chunks.

## Libraries and server builds

| Option | What it does |
| --- | --- |
| `--preserve-modules` | Writes one output file for each module |
| `--preserve-modules-root DIR` | The folder their paths start from. Turns `--preserve-modules` on |
| `--exports auto\|named` | For `cjs`: `auto` (default) makes a single default export `module.exports`; `named` always gives an object |
| `--ssr` | Builds a program for a server: `import.meta.env.SSR` is `true` and installed packages stay outside |
| `--app` | Builds every environment of a Vite config in one command |
| `--environment NAME` | Builds one environment of a Vite config |

## The development server

```sh
rkp serve index.html --port 5173
```

| Option | What it does |
| --- | --- |
| `--port N` | The port. Default `5173` |
| `--host H` | The address to listen on. Default `localhost` |
| `--hmr` | Replaces changed modules in the open page and keeps its state, in place of reloading it |
| `--react-refresh`, `--no-react-refresh` | React Fast Refresh with `--hmr`. It is on when the project has `react` and `react-refresh` installed. `--react-refresh` asks for it and stops with an error if the package is missing |
| `--open[=/PAGE]` | Opens the page in a browser |
| `--ready-file FILE` | Writes this file once the server listens and the first build is done |
| `--https` | Serves over HTTPS with a certificate made for the machine, which the browser asks you to trust once |
| `--https-cert FILE`, `--https-key FILE` | Use your own certificate and key, in PEM |
| `--cors-origin ORIGIN` | Lets another origin load this server's files. Can be repeated |
| `--real-federation-plugin` | Runs the plugin `federation()` from `@module-federation/vite` itself, in place of only reading its options |

Without `--hmr`, an edit to a style sheet is swapped in place and any other edit reloads the
page. A build error shows as an overlay that goes away when the error is fixed.

Each of these started a server that answered with status 200: the defaults, `--port 4567 --host
127.0.0.1`, `--hmr`, `--hmr --no-react-refresh`, `--https`, `--https --https-cert cert.pem
--https-key key.pem`, `--mode staging --platform-browser` and `--cors-origin
http://localhost:9999`.

## What Pack writes and deletes

Pack writes the files you ask for and changes the files you point it at. It deletes nothing of yours, except in the output folder of the two commands below. The Pack repository checks this list with a script
that runs each command in a folder of its own, compares the whole folder before and after, and fails if anything appears, changes or goes that is
not listed.

- **`rkp bundle`** writes the file of `--outfile`, or the files in `--outdir`, and what the options ask for next to them: `.map` files
  (`--sourcemap`), `.LEGAL.txt` (`--legal-comments=linked` or `external`), `.d.ts` files (`--dts`; `--dts-dir` names their folder), the files of
  `--metafile`, `--list-files` and `--depfile`, the files of a module federation build, and, for a page, the page, its scripts and style sheets, the images it names and the files
  of `public/`.
- **`rkp bundle --app` empties the output folder first**, as Vite does, and so does `rkp exec` with a framework that builds through Vite. Files you put
  there yourself are deleted, except `.git`. What another environment of the same app wrote stays, and so does a folder that holds the project. Set `build.emptyOutDir` to `false` in the Vite config to keep them. A folder outside the project is emptied
  only if `emptyOutDir` is `true`.
- **Every other build leaves the output folder as it is.** A file that is already there stays unless the build writes a file of the same name.
- **A build that would write over one of its own input files stops** with an error; `--allow-overwrite` lets it.
- **`--write-exports[=FILE]`** edits `main`, `module`, `types` and `exports` in the `package.json` (or the file named) and keeps its other fields.
- **`rkp migrate`** prints; with `--write` it adds scripts (`build:rkp`, `dev:rkp`) to `package.json` and never changes a script that is there.
  **`rkp analyze`** prints, or writes the page named by `--outfile`.
- **`rkp serve`** writes nothing but the file of `--ready-file`, and keeps pages in memory. With `--https` it makes a certificate and private key for `localhost` once and keeps
  them (mode 0600) in your cache folder. That and the minifier cache are the only things Pack keeps outside the project without being told a name.
- **The minifier cache** is on unless `RATHKIT_CACHE=off`. It writes under `$XDG_CACHE_HOME/rathkit/minify` (or `RATHKIT_CACHE_DIR`), keeps that
  folder under 512 MB by removing its oldest entries, and deletes nothing else.

## Other commands

`rkp --help`, or `rkp` with no arguments, prints the commands and how to call them.

- `rkp migrate` prints the `rkp` commands for a project that uses esbuild, Vite, webpack or Rollup.
- `rkp analyze META.json` shows what is in a build made with `--metafile`.
- `rkp exec COMMAND` runs a framework's own command with Pack in place of Vite's builds, such as
  `rkp exec astro build`. It also runs `rkp exec vitest`, `rkp exec storybook build` (the Vite builder),
  and `rkp exec ng build` and `rkp exec ng serve` (Angular's `application` builder).

For Angular, server rendering, `ng test` and the old `browser` builder are not tested, and a
rebuild in `ng serve` takes longer than with Angular's own build
([#441](https://github.com/rathkit/pack/issues/441)).

`rkp` with no arguments also lists commands used to develop Pack itself, such as `--graph` and
`--scopes`. They are not part of the options above, and they can change at any time.

---
title: How Pack is built
description: The stages of a Pack build, how it saves time, memory and output size, what a rebuild keeps, and where it still falls short.
sidebar:
  label: Architecture
---

:::caution[Beta]
Pack is in beta, so how it is built can change between releases.
:::

Pack is one program written in Rust. It depends on no other package or crate, and [a script](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/tools/check-zero-deps.mjs) checks
that. This page follows a build from the entry points to the files on disk and says why each stage is built the way it is.

It was written against **0.8.0-beta.0**, and every code link points to that release. The version published now is `{{pack}}`.
For figures and how they were measured, see [the Pack page](/kit/pack/).

## The pipeline

A build runs these stages in order:

| Stage | The question it answers | Code |
| --- | --- | --- |
| [Graph](#graph) | Which files does the program reach, and what do they import? | [`src/graph.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/graph.rs#L576) |
| [Link](#link) | Which declaration does each import really name? | [`src/link.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/link.rs#L132) |
| [Shake](#shake) | Which modules and statements does the output need? | [`src/shake.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/shake.rs#L151) |
| [Write](#write) | How is that code laid out in the output files? | [`src/bundle.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/bundle.rs#L718) |
| [Minify](#minify) | What is the shortest text that does the same? | [`src/minify/fragments.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/minify/fragments.rs#L103) |

To see the time and memory after each stage, set `RATHKIT_TIMING=1`:

```sh
RATHKIT_TIMING=1 npx rkp bundle src/index.js --outdir dist --minify
```

## Graph

Threads take files from a shared queue. Each reads a file, parses it, finds the files it imports and queues the ones not seen
before. More threads join only [when files are waiting that no busy thread will take soon](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/graph.rs#L1120), so a
small project does not pay for threads it cannot use.

Threads finish in an unpredictable order. When all files are read, the modules are
[numbered again by a walk from the entries](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/graph.rs#L2040), so the same
project gives the same graph every time.

Imports are resolved by Node's rules, with the `exports` and `imports` maps of packages, plus aliases and the `paths` of
`tsconfig.json` ([`src/resolve.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/resolve.rs)).

### Parsing

The lexer and the parser are Pack's own ([`src/lexer.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/lexer.rs), [`src/parser/mod.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/parser/mod.rs#L159)).

- **The tree is one list of nodes.** A node names its children by a 32-bit number, and each name in the source is stored once
  ([`src/ast.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/ast.rs)). Nodes are not allocated one by one, and comparing two names compares two numbers.
- **Scopes are built during the parse.** Pack notes each declaration and each use as it reads them, and connects them at the end of
  the file ([`src/semantic.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/semantic.rs#L743)). No extra walk of the tree is needed.
- **A big file is parsed by several threads.** From [64 KB](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/parser/ahead.rs#L15) on, other threads start at lines that look like
  the start of a statement. The main parser uses their work only when it arrives at exactly that place, so a wrong guess costs time
  and never changes the result ([`src/parser/ahead.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/parser/ahead.rs)).

## Link

An import can reach its declaration through several files that only pass it on. The linker follows those chains, as the
language specification describes, and records where each import ends ([`src/link.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/link.rs)). The later stages work from that table.

A name that is missing or ambiguous is reported here. The names of CommonJS modules are not all known before the program runs, so
an import from one becomes a property read.

## Shake

Each ES module is split into parts, one for each top-level statement. Pack starts from what the entry points export and from the
statements that have an effect, and keeps every part they reach ([`src/shake.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/shake.rs)).

When Pack cannot tell whether a statement has an effect, it keeps it ([`src/purity.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/purity.rs)). Keeping code by mistake costs bytes;
dropping it by mistake breaks the program. `/* @__PURE__ */` comments and `"sideEffects": false` in a package let it drop more.

More passes find code that is there but cannot matter:

- **Conditions that never hold.** `--define` values are filled in, and code behind a condition that is always false is left out, with
  the modules only that code loads ([`src/define.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/define.rs)).
- **Objects that nothing changes.** If every module only reads `config.debug`, the read becomes the value
  ([`src/frozen.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/frozen.rs)). That can show that more code is unused, so Pack [looks again](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/shake.rs#L145) when it does.
- **Constants and parameters.** A constant can be written as its value where it is read ([`src/topconst.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/topconst.rs)), and so can a
  parameter that is the same in every call ([`src/paramconst.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/paramconst.rs)).
- **CommonJS exports.** When a program only reads some names of a CommonJS module, the other exports are cut
  ([`src/cjs_exports.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/cjs_exports.rs)). Any use Pack does not understand keeps them all.

## Write

All the ES modules of an output file normally share one scope. An import becomes a direct use of the declaration, with no wrapper code when the
program runs. CommonJS modules cannot share a scope that way, so each becomes a function that runs when it is first needed.

The output is the **original text with small edits**: a name changed, an `export` removed, a type left out. Pack does not print it
again from the tree, which makes this stage cheap. Newer syntax is rewritten for older browsers in the same way
([`src/bundle/lower.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/bundle/lower.rs)).

## Minify

The minifier reads the bundle that was just written, because its names and scopes are what has to be shortened. It works on the words of the
text, using the tree to decide which to keep, drop or replace ([`src/compress.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/compress.rs)). Then it gives names, scope by scope, shortest
to the most used ([`src/minify.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/minify.rs)).

**A bundle is cut into pieces.** From [16 KB](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/minify/fragments.rs#L77) on, it is cut between statements and the
pieces are minified side by side ([`src/minify/fragments.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/minify/fragments.rs)). Names the pieces share are chosen once for all of them. Where the
cuts are depends on the text and never on the number of cores, so [every machine writes the same output](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/minify/fragments.rs#L96).

Two steps win back what the cuts and the single pass would miss:

- A function or constant that is used once, in another piece, is [moved to that piece first](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/minify/relocate.rs), where it can be written in place.
- While it writes, the minifier [notes the places that could still get shorter](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/minify/leftover.rs). Only those statements are
  read a second time.

**Style sheets** have a minifier of their own ([`src/css.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/css.rs)). It also tries
[a few orders for the declarations in a rule](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/css_order.rs) and keeps the one that is smallest with gzip. Declarations that could affect each other
keep their order.

## Memory

- Big programs do not hold two sets of trees at once. When the text of the output is made and at least
  [1 MB of source](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/bundle.rs#L710) was read, a minified build drops the trees of the modules before the minifier makes its own.
- On 64-bit Linux, the program has its own [allocator for small blocks](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/alloc.rs).
- A build that is run once and has no plugins [ends without freeing its memory](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/main.rs#L2992) piece by piece. The operating system takes it back faster.
- [Limits for peak memory](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/docs/memory.md) grow with the number of modules and the size of the biggest one.
  [A script](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/tools/run-worstcase.mjs) fails when a build goes over them.

## Rebuilds and the development server

`--watch` and `rkp serve` run the same stages again, and keep what did not change:

- **Modules.** An unchanged file is not read or parsed again. When an edit leaves the imports as they were,
  [only the changed modules are replaced in the last graph](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/graph.rs#L743).
- **What was worked out from a module** stays with it for the next build ([`src/graph.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/graph.rs#L161)).
- **Minified pieces.** A piece with the same text and the same shared names is [used again](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/minify/fragments.rs#L430).

A rebuild has to write what a fresh build writes, and [a script](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/tools/check-rebuild.mjs) compares the two after each of several kinds of edit.

On Linux, Pack hears of changes from the kernel ([`src/watch.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/watch.rs)). On macOS and Windows it checks the files every 80 milliseconds.

Minified output is also kept on disk between runs. An entry is used only when the text, the settings and the program that made it match
exactly ([`src/cache.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/cache.rs)). `RATHKIT_CACHE=off` turns this off.

### Hot updates

A normal bundle is one program, so [`rkp serve`](/docs/pack/) reloads the page when a script changes. With `--hmr`, each module is written as a function in a
table, and the page gets only the modules that changed ([`src/bundle/registry.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/bundle/registry.rs)). Nothing is shaken or minified in that mode.

## Plugins

Plugins are JavaScript, so a Node process runs them and Pack talks to it over a pipe ([`src/plugins.rs`](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/plugins.rs)). All kinds of plugins are
turned into one set of hooks there. Without a config file that lists plugins, no such process is started.

With plugins, a rebuild asks them for each module again, because only they know what its text is. If the text is the same as before,
[the parsed module is used again](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/src/graph.rs#L239).

## How correctness is checked

A smaller or faster build is worth nothing if the program changes. The main checks compare Pack with something other than itself:

- Node runs the sources and the bundle, and both must print the same.
- V8 judges the JavaScript parser, and the TypeScript compiler judges the TypeScript parser.
- Bundles minified in pieces are compared with the same bundles minified in one pass.

[The full list](https://github.com/rathkit/pack/blob/v0.8.0-beta.0/docs/how-it-is-checked.md) says what each check covers and how to run it.

## Where Pack still falls short

Known problems, as of 2026-12-31:

- Rebuilds of `ng serve` through Pack spend much of their time waiting for plugins ([#441](https://github.com/rathkit/pack/issues/441), planned for 0.9.0-beta.0).
- A long chain of small functions next to a big library takes long to minify ([#383](https://github.com/rathkit/pack/issues/383), not scheduled).
- `export default` of an import, inside an import cycle, can give a later value than Node does ([#379](https://github.com/rathkit/pack/issues/379), not scheduled).
- The output formats UMD, AMD and SystemJS are missing ([#112](https://github.com/rathkit/pack/issues/112), planned for 1.0.0-rc.1).

Other limits: `--app` builds cannot be watched, `--hmr` does not work with module federation, and file events are used on Linux only.

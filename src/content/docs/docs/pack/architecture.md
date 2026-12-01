---
title: How Pack is built
description: The stages of a Pack build, the design choices for build time, memory use and output size, and where it still falls short.
sidebar:
  label: Architecture
---

:::caution[Beta]
Pack is in beta, so how it is built can change between releases.
:::

Pack is one program written in Rust that depends on no other package or crate; [`tools/check-zero-deps.mjs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/tools/check-zero-deps.mjs) checks that. This page
follows a build from the entry points to the files on disk, says why each stage is built the way it is, and lists what is not good
enough yet.

It was written against **0.5.0-beta.0**, and every code link points to that release. The version published now is `{{pack}}`.
Figures are not repeated here: see [the Pack page](/kit/pack/) for measurements and how they were taken.

## The pipeline

A build runs these stages in order. The command line calls them one after another in [`src/main.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/main.rs).

| Stage | What it produces | Code |
| --- | --- | --- |
| Module graph | Every file reachable from the entries, read, parsed and resolved | [`src/graph.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/graph.rs#L295) |
| Linking | For each import, the declaration it really refers to | [`src/link.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/link.rs#L71) |
| Tree shaking | The modules and statements the output needs | [`src/shake.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/shake.rs#L114) |
| Bundle writing | The modules' code, put together in one scope for each output file | [`src/bundle.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/bundle.rs#L381) |
| Minifying | The same program written shorter | [`src/minify/fragments.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/minify/fragments.rs#L60) |
| Source maps and writing | The files and their maps | [`src/sourcemap.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/sourcemap.rs) |

### Module graph

A pool of threads takes files from a shared queue. Each thread reads a file, parses it, resolves what it imports and queues the
files not seen before. The build starts with one thread and starts more only when files are waiting that no idle thread will take
([`src/graph.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/graph.rs#L502)), so a small project does not pay for threads it cannot use.

Threads finish in an unpredictable order. When discovery is done, the modules are numbered again by a depth-first walk from the
entries ([`src/graph.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/graph.rs#L1119)), so the same project always gives the same graph.

Resolution follows Node's rules, including the `exports` and `imports` maps of packages, with bundler options such as aliases on
top ([`src/resolve.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/resolve.rs)).

### Parsing

The lexer and parser are Pack's own ([`src/lexer.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/lexer.rs), [`src/parser/`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/parser/mod.rs#L139)).

- **The tree is an arena.** Every node lives in one vector and refers to its children by a 32-bit index, and names are interned
  ([`src/ast.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/ast.rs)). Nodes are not allocated one by one, and comparing two names compares two integers.
- **Tokens do not copy text.** They hold positions in the source.
- **Scopes are built while parsing.** The parser declares each binding as it reads it, and references are resolved when the file
  ends ([`src/semantic.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/semantic.rs#L611)). No separate walk of the tree is needed to know what each name refers to.

Each module then writes down what crosses its boundary (imports, exports, `import()` and `require()` calls) as owned data
([`src/module.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/module.rs)), so later stages can work from that without holding on to the tree's lifetimes.

### Linking

An import may reach its declaration through several re-exports and `export *`. The linker follows those chains once, as the
language specification describes, and records a table of bindings ([`src/link.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/link.rs)). Tree shaking, renaming and code splitting
all work from that table. A name that is ambiguous or missing is an error here. Names from CommonJS, JSON and external modules
cannot be known ahead of time, so they become property reads at run time.

### Tree shaking

Each ES module is split into parts, one for each top-level statement. A part records what it declares, what it uses, and whether
running it can have an effect. Marking starts at the entry points' exports and at every part with an effect, and spreads along the
links ([`src/shake.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/shake.rs)).

The effect check is deliberately cautious: a call, a property read or anything it does not understand counts as an effect
([`src/purity.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/purity.rs#L60)). Keeping code by mistake costs bytes; dropping it by mistake breaks the program. `/* @__PURE__ */`
comments, `--pure`, a package's `"sideEffects": false` and calls of functions it can see to be harmless let it drop more.
`--define` values are folded first, so code behind a condition that can never hold is left out, along with the modules only it
loads ([`src/define.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/define.rs)).

### Bundle writing

All the modules of an output file share one scope, so an import becomes a direct reference to the declaration and needs no wrapper
code when the program runs ([`src/bundle.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/bundle.rs)).

The output is made from the **original source text with small edits** (renaming a name, removing `export`, replacing `ns.name` by
the name). It is not printed again from the tree. CommonJS and JSON modules cannot share a scope in this way, so each runs inside
a function the first time it is needed. On large inputs the modules are scanned for those edits on several threads
([`src/bundle.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/bundle.rs#L2736)).

### Minifying

The finished bundle is parsed again, and the minifier works on its tokens: each rewrite decides to keep, drop or replace tokens,
using the tree to decide ([`src/compress.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/compress.rs)). Names are chosen scope by scope ([`src/minify.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/minify.rs)).

A large bundle is cut between top-level statements and the pieces are parsed, analyzed and written on separate threads. Names that
pieces share are chosen once for the whole bundle ([`src/minify/fragments.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/minify/fragments.rs)). The number of pieces is fixed
([`src/minify/fragments.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/minify/fragments.rs#L57)) and does not follow the number of cores, so one core and many cores write the same text.

## Design choices

### Build time

- Threads are used where the work repays starting them ([`src/par.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/par.rs#L15)).
- Scope analysis happens during the parse ([`src/semantic.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/semantic.rs#L611)), and later stages reuse the linker's table instead of
  reading import syntax again ([`src/link.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/link.rs#L71)).
- Editing the source text avoids printing every module from its tree ([`src/bundle.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/bundle.rs)).
- A one-time build with nothing left to do ends without freeing its trees and text piece by piece; the operating system takes the
  memory back ([`src/main.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/main.rs#L2486)).
- `RATHKIT_CACHE=on` keeps what the minifier made of a chunk between runs. An entry is used only when everything it depends on
  matches byte for byte ([`src/cache.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/cache.rs)). In this release it is off unless you turn it on.

`RATHKIT_TIMING=1` prints the time and memory after each stage.

### Memory

- Source positions and node references are small integers into shared storage, as described under Parsing.
- Once the text of the chunks is made, a one-time build drops what only bundle writing needed, before the minifier asks for its
  own memory ([`src/bundle.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/bundle.rs#L891)).
- Peak memory has limits that grow with the number of modules and the size of the largest one, and a script fails when they are
  exceeded ([`tools/run-worstcase.mjs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/tools/run-worstcase.mjs), [the limits](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/docs/memory.md)).

### Output size

- One scope for each output file removes the wrapper code between ES modules ([`src/bundle.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/bundle.rs)).
- Tree shaking works on top-level statements and follows imports to the declaration ([`src/shake.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/shake.rs)).
- The minifier shortens local names and rewrites syntax into shorter forms that mean the same ([`src/compress.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/compress.rs)).

### Watching and the development server

Watch mode runs the same pipeline again and keeps what it can from the last build:

- In a build without plugins, a module whose file has not changed is not read or parsed again ([`src/graph.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/graph.rs#L104)).
- On Linux, file changes come from the kernel's file events, so unchanged files do not need to be looked at, and imports already
  resolved stay resolved until a file is added, removed or renamed ([`src/watch.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/watch.rs), [`src/graph.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/graph.rs#L136),
  [`src/graph.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/graph.rs#L161)). macOS and Windows poll.
- What bundle writing worked out for an unchanged module, and each minified piece that would come out the same, are used again
  ([`src/bundle.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/bundle.rs#L457), [`src/minify/fragments.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/minify/fragments.rs#L265)).

A test compares the output of such a rebuild with a fresh build ([`tools/run-rebuild.mjs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/tools/run-rebuild.mjs)).

`rkp serve` keeps the build in memory and serves it over HTTP ([`src/serve.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/serve.rs)). Without `--hmr` a script change reloads the
page, because the output is one program. With `--hmr` the modules are written as separate functions in a table, without tree
shaking or minifying, so one can be replaced in a running page ([`src/bundle/registry.rs`](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/src/bundle/registry.rs)).

## How correctness is checked

A faster or smaller build is worth nothing if the program changes. The main checks compare Pack with an outside authority: Node
runs the sources and the output and both must print the same, V8 judges the parser, and the TypeScript compiler judges the
TypeScript parser. The [README](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/README.md#how-it-is-checked) lists each layer and how to run it.

## Where Pack still falls short

Open issues, as of 2026-12-01. Each says how it will be judged done.

| What | Plan | Issue | Planned for |
| --- | --- | --- | --- |
| Some output still holds code nothing needs | Drop more inside function bodies and behind values that never change, measured on every benchmark project | [#190](https://github.com/rathkit/pack/issues/190) | 0.6.0-beta.0 |
| Small functions are not inlined across modules | Shrink the list of projects where the output is larger than it could be, one case at a time | [#126](https://github.com/rathkit/pack/issues/126) | 0.6.0-beta.0 |
| Some minifier rewrites are not done, such as removing dead parameters and turning `if` chains into `switch` | Measure each and keep only those that shrink output | [#127](https://github.com/rathkit/pack/issues/127) | 0.6.0-beta.0 |
| Rebuild time in watch mode on some projects | Find the cause on the affected projects first | [#177](https://github.com/rathkit/pack/issues/177) | 0.7.0-beta.0 |
| Hot update latency, most of all on a project with many modules | Look first at what the development server does after the rebuild | [#178](https://github.com/rathkit/pack/issues/178) | 0.7.0-beta.0 |
| Development server start on some projects | Find the cause; a persistent cache is one candidate | [#179](https://github.com/rathkit/pack/issues/179) | 0.7.0-beta.0 |
| Development server memory on a large project | Profile it and record the cause | [#204](https://github.com/rathkit/pack/issues/204) | Not scheduled |

Two known limits are choices for now: one very large module is parsed on one thread
([why](https://github.com/rathkit/pack/blob/v0.5.0-beta.0/docs/single-module-parse.md)), and file change events are used on Linux only.

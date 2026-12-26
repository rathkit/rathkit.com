---
title: How RTE is built
description: The packages, the document model, how HTML goes in and out, how an edit is applied and drawn, plugins, the interface layers, testing, and where the editor still falls short.
sidebar:
  label: Architecture
---

:::caution[Beta]
RTE is in beta, so how it is built can change between releases.
:::

RTE keeps its own document model. The page shows that model, and the saved HTML is written from it. This page follows content from
the HTML that comes in to the HTML that goes out, says why the main choices were made, and lists what is not good enough yet.

It was written against **0.7.0-beta.2**, and every code link points to that release. The version published now is `{{rte}}`.

## Packages

No package depends on code from outside the project: [`tools/check-zero-deps.mjs`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/tools/check-zero-deps.mjs) refuses
dependencies and install scripts, and allows only optional peers, which are the framework a wrapper is for and the other RTE packages.

| Package | What it holds |
| --- | --- |
| `@rathkit/rte-core` | The model, HTML in and out, edit operations, the engine, commands, keys, the plugin host, the browser view and the plugins |
| `@rathkit/rte-headless` | How a toolbar, menu, dialog or announcement behaves for the keyboard and assistive technology, with no markup or CSS |
| `@rathkit/rte-ui` | The styled toolbar and dialogs, built on the headless package, and a build of the editor and its interface as one script for a page with no bundler |
| `@rathkit/rte-themes`, `@rathkit/rte-icons` | Theme values as CSS, and the icons |
| `@rathkit/rte-element` | The editor as the `<rte-editor>` custom element |
| `@rathkit/rte-react`, `rte-vue`, `rte-svelte`, `rte-angular`, `rte-jquery` | Wrappers, with no editing or accessibility logic of their own |
| `@rathkit/rte-server` | A reference server: image uploads, link checks and cleaning HTML before it is stored |
| `@rathkit/rte-compat-core`, `rte-compat-<name>` | A table of what each setting, method and event of another editor comes to, and a package for each of fifteen editors that builds this editor from that editor's settings. See [compat packages](/docs/rte/compat-packages/) |

The compat packages are built like the others: no dependencies, with the other RTE packages as optional peers.

The script-tag build of `rte-ui` is one classic script that holds the editor, the toolbar element and the styled interface, with the parts the
interface loads on first use inlined, so it never loads another file. It is made at release time by
[`tools/build-standalone.mjs`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/tools/build-standalone.mjs) from the built packages, and the package carries its integrity
hash ([the script-tag build](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/docs/SCRIPT-TAG.md)).

Inside the core, the model and the engine need no page. The same code reads, edits and writes a document in a browser, in a test or
on a server ([server rendering](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/docs/SERVER-RENDERING.md)).

## The document model

A document is a list of blocks: paragraphs, headings, lists, definition lists, tables, quotes, code blocks, rules and embeds
([`model.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/model.ts#L222)). Text inside a block is a run of inline items: text with marks, line breaks, images and
footnote references.

- **It is plain data.** The model holds no DOM objects.
- **It is not changed in place.** An edit builds new values and shares everything it did not touch. History depends on this.
- **A place is a path and an offset.** A path is a list of indexes to the block or list item that holds the text
  ([`path.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/path.ts)).

## HTML in

Loading, `setHtml`, paste and drop all go through one reader
([`import.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/import.ts#L1055)). It parses the markup with RTE's own parser, which needs no DOM
([`html/parse.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/html/parse.ts#L40)), applies the allow-lists, and builds the model. The markup as it came is
never put on the page, so what the model cannot hold cannot reach the editor.

What is kept and dropped is the [content policy](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/docs/CONTENT-POLICY.md). A test reads that document and the tables in
[`policy.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/policy.ts) and fails when they differ
([`policy.test.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/policy.test.ts)).

## HTML out

The writer turns a document into HTML with a fixed attribute order and a fixed order of nested marks, so the same document is
always written the same way ([`export.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/export.ts#L200)). The editing surface is drawn by different code
([`dom/render.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/dom/render.ts#L406)), so what the surface needs to find its way around never ends up in saved HTML.

Cleaning in the browser protects the person editing. It is not a server's defense: a server should clean what it stores, because
anyone can send it a request without the editor.

## How an edit happens

1. **The view takes the input.** It handles the browser's `beforeinput`, key, paste and drop events and stops the browser from
   editing the page itself ([`dom/view.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/dom/view.ts#L655)). That is how one input can give one result in every engine.
2. **The engine applies an operation** to the document and the selection
   ([`engine.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/engine.ts#L238)). Read-only and length limits are enforced here, so every edit obeys them.
3. **Repairs run.** The engine and plugins can put the result right, for example keeping each footnote with its reference, and
   the repair is part of the same history step ([`engine.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/engine.ts#L271)).
4. **The view draws the model.** Blocks that did not change are left as they are, and so are the blocks before and after the ones an edit
   touched, so for typing the cost of a redraw follows the edit and not the size of the document. Enter and paste still cost more as the document grows in Firefox and WebKit
   ([`dom/render.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/dom/render.ts#L350)). The selection is then written back to the page.

Above 200 blocks the view draws them in groups of about 100, each in an element marked `data-rte-group`, which the browser can skip laying out
while it is off screen. Two things follow for a page that styles the editor. A selector such as `.editor > p` does not match in a long
document, because the paragraphs are no longer direct children, and margins do not collapse across the edge of a group. Select all in a
grouped document is shown with the `::highlight(rte-selection)` rule in the interface stylesheet, so a page that leaves that stylesheet out
shows no highlight for it.

If something else changes the page, such as a browser extension, a mutation observer marks that part, and the next draw rebuilds it
from the model ([`dom/view.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/dom/view.ts#L141)).

### Input methods

While an input method is composing, the browser owns the text and the editor does not touch it. When composition ends, the view
reads the result into the model as one history step ([`dom/view.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/dom/view.ts#L635)).

### Selection

The editor keeps its own selection, two positions in the document, and the page keeps another. The rules for what happens when the
two disagree, and what checks each rule, are in
[the selection rules](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/docs/SELECTION.md).

## History

Each undo step keeps the whole document and the selection from before it. Because values are shared, a step holds only what changed
in memory, and undo puts back a document that existed rather than one pieced together. The last 200 steps are kept. The
[history rules](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/docs/HISTORY.md) have one test each
([`history.test.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/history.test.ts)).

## Plugins

Lists, tables, find, footnotes, links, images, embeds and the rest are plugins. A plugin does not import the editor when it runs. It
is handed the editor and a set of editing operations when it is set up
([`plugin.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/plugin.ts#L96), [`ops.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/ops.ts)). A test checks that the
bundled plugins take nothing from the core that other plugins are not given
([`plugins-use-host.test.ts`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/plugins-use-host.test.ts)).

A plugin can add commands, keys, toolbar items, repairs, paste handling and, if it needs the page, a view part. What belongs to one plugin stays
in it: pasting a table into a table is the tables plugin's, and its table helpers are not among the shared operations. Without that plugin a
pasted table is nested in the cell. The
[standard editor](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-core/src/standard/index.ts) is the core with the usual plugins already added. The plugin API is
experimental and is listed with the entry points in [plugins and entry points](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/docs/PLUGINS.md).

## Interface layers

The interface is optional and comes in layers, so you can stop at the one you need.

- **Items.** The core and plugins say what a toolbar could offer, as data, with no elements.
- **Behavior.** [`rte-headless`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-headless/src/index.ts) makes your elements act as a toolbar, menu or dialog for the
  keyboard and assistive technology.
- **Looks.** [`rte-ui`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/packages/rte-ui/src/index.ts) draws the styled interface from the same items, themed with CSS values.
  Parts that are not on screen at the start, such as the find bar, the dialogs, the source view, the shortcut list, the selection toolbar and the
  context menu, are loaded the first time they are used, so that first use is asynchronous: a key pressed right after `Ctrl+F` goes to the
  document until the find bar has loaded.

## Testing

| What | How |
| --- | --- |
| The model, import, export and editing | Unit and property tests that run in Node |
| Real browser behavior | [Browser checks](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/tools/browser-checks/run.mjs) that drive the editor in Chromium, Firefox and WebKit |
| Very long documents | Browser checks hold find, select all, print, undo, tables and footnotes to a 50,000-paragraph document, and the benchmark checks hold its load, scroll and typing to limits |
| What is loaded, and how much | Checks that the built packages tree-shake, and a size budget for each package that fails a change that grows it |
| Untrusted input | [Fuzzing](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/docs/FUZZING.md) of the readers, the SVG cleaner and the address check |
| Changes between releases | [`tools/check-api.mjs`](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/tools/check-api.mjs) refuses an unlisted break in the exports |
| What runs on every change | [The CI workflow](https://github.com/rathkit/rte/blob/v0.7.0-beta.2/.github/workflows/ci.yml) |

## Where it falls short

The full list is [known issues](https://github.com/rathkit/rte/blob/main/docs/KNOWN-ISSUES.md). The main gaps in how the editor is built and checked:

- **Real devices and programs.** No real input method ([#17](https://github.com/rathkit/rte/issues/17)) or screen reader
  ([#18](https://github.com/rathkit/rte/issues/18)) has been tried, and iOS Safari and tablets have not been run
  ([#83](https://github.com/rathkit/rte/issues/83)).
- **Very long documents.** Documents up to 50,000 blocks are held to limits for load, scroll and typing
  ([#47](https://github.com/rathkit/rte/issues/47)). Past that the editor reports the `large-document` warning once and makes no promise.
  A session of hours has not been run ([#73](https://github.com/rathkit/rte/issues/73)).
- **The first use of a lazy part is not instant.** The find bar, dialogs and the other parts listed under the interface layers are fetched on
  first use, so a slow network shows up there and not at load.
- **The plugin API is not frozen** ([#62](https://github.com/rathkit/rte/issues/62)), and the [API reference](/docs/rte/api/) and
  [stability](/docs/rte/stability/) pages say what is covered.
- **Review.** There has been no independent security review ([#68](https://github.com/rathkit/rte/issues/68)), and no long
  record of fuzzing ([#69](https://github.com/rathkit/rte/issues/69)).

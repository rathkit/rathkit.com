---
title: "@rathkit/rte-compat-slate"
description: "Moves a page off Slate in steps: builds the editor from a Slate settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-slate.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-slate` {{rte}}

Moves a page off Slate in steps: builds the editor from a Slate settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-slate";

// What the page gave the Slate and Editable components.
const slate = compat.mount(document.getElementById("editor"), {
  value: [{ type: "paragraph", children: [{ text: "Hello" }] }],
  placeholder: "Write here",
  onChange: (value) => console.log(value),
});

// Calls that took the editor take the instance.
slate.Editor.addMark(slate, "bold", true);
slate.HistoryEditor.undo(slate);
```

## `@rathkit/rte-compat-slate`

### `compat`

Constant. Import it from `@rathkit/rte-compat-slate`.

Slate (documentation of 2026-12), as a compatibility package: `compat.mount(host, props)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

### `htmlFromNodes`

Function. Import it from `@rathkit/rte-compat-slate`.

HTML for a Slate value made of the usual elements (paragraphs, headings, quotes, lists, links) and the bold, italic, underline, strike and code marks.

```ts
export declare function htmlFromNodes(nodes: readonly Node[]): string;
```

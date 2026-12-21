---
title: "@rathkit/rte-compat-plate"
description: "Moves a page off Plate in steps: builds the editor from a Plate settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-plate.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-plate` {{rte}}

Moves a page off Plate in steps: builds the editor from a Plate settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-plate";

// What the page gave the editor and the content component.
const plate = compat.mount(document.getElementById("editor"), {
  value: [{ type: "p", children: [{ text: "Hello" }] }],
  placeholder: "Write here",
  onChange: ({ value }) => console.log(value),
});

plate.tf.toggleMark("bold");
console.log(plate.api.string());
```

## `@rathkit/rte-compat-plate`

### `compat`

Constant. Import it from `@rathkit/rte-compat-plate`.

Plate (53 and 54 beta, partial), as a compatibility package: `compat.mount(host, options)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

### `htmlFromNodes`

Function. Import it from `@rathkit/rte-compat-plate`.

HTML for a Plate value made of the usual elements (paragraphs, headings, quotes, lists, links, code) and the bold, italic, underline, strikethrough and code marks.

```ts
export declare function htmlFromNodes(nodes: readonly Node[]): string;
```

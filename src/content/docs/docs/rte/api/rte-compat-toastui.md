---
title: "@rathkit/rte-compat-toastui"
description: "Moves a page off Toast UI Editor in steps: builds the editor from a Toast UI Editor settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-toastui.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-toastui` {{rte}}

Moves a page off Toast UI Editor in steps: builds the editor from a Toast UI Editor settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-toastui";

// What the page gave the editor's constructor.
const toast = compat.mount(document.getElementById("editor"), {
  initialValue: "# Hello",
  placeholder: "Write here",
  events: { change: () => console.log("changed") },
});

toast.setMarkdown("## Two");
console.log(toast.getMarkdown(), toast.getHTML());
```

## `@rathkit/rte-compat-toastui`

### `compat`

Constant. Import it from `@rathkit/rte-compat-toastui`.

Toast UI Editor 3.2.2, as a compatibility package: `compat.mount(host, options)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

### `htmlFromMarkdown`

Function. Import it from `@rathkit/rte-compat-toastui`.

HTML for markdown of the usual blocks: headings, paragraphs, quotes, one-level lists, rules and fenced code.

```ts
export declare function htmlFromMarkdown(markdown: string): string;
```

### `markdownFromHtml`

Function. Import it from `@rathkit/rte-compat-toastui`.

Markdown for the editor's HTML: headings, paragraphs, quotes, one-level lists, rules and code blocks.

```ts
export declare function markdownFromHtml(html: string): string;
```

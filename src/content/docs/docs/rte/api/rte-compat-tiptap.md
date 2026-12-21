---
title: "@rathkit/rte-compat-tiptap"
description: "Moves a page off Tiptap in steps: builds the editor from a Tiptap settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-tiptap.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-tiptap` {{rte}}

Moves a page off Tiptap in steps: builds the editor from a Tiptap settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-tiptap";

// What the page passed to `new Editor(options)`.
const editor = compat.mount(document.getElementById("editor"), {
  content: "<p>Hello</p>",
  autofocus: true,
  onUpdate: () => console.log("changed"),
});

editor.chain().focus().toggleBold().run();
console.log(editor.getHTML());
```

## `@rathkit/rte-compat-tiptap`

### `compat`

Constant. Import it from `@rathkit/rte-compat-tiptap`.

Tiptap (v3-era documentation), as a compatibility package: `compat.mount(host, tiptapOptions)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

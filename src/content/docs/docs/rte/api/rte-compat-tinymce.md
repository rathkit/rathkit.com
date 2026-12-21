---
title: "@rathkit/rte-compat-tinymce"
description: "Moves a page off TinyMCE in steps: builds the editor from a TinyMCE settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-tinymce.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-tinymce` {{rte}}

Moves a page off TinyMCE in steps: builds the editor from a TinyMCE settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-tinymce";

// What the page passed when it started the editor.
const editor = compat.mount(document.getElementById("editor"), {
  placeholder: "Write here",
  toolbar: "undo redo | bold italic | bullist numlist | link",
});

editor.on("Change", () => console.log(editor.getContent()));
editor.execCommand("Bold");
```

## `@rathkit/rte-compat-tinymce`

### `compat`

Constant. Import it from `@rathkit/rte-compat-tinymce`.

TinyMCE 8, as a compatibility package: `compat.mount(host, init)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

---
title: "@rathkit/rte-compat-prosemirror"
description: "Moves a page off ProseMirror in steps: builds the editor from a ProseMirror settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-prosemirror.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-prosemirror` {{rte}}

Moves a page off ProseMirror in steps: builds the editor from a ProseMirror settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-prosemirror";

// What the page gave the editor view; a command is a function of the state and a dispatch function.
const view = compat.mount(document.getElementById("editor"), { editable: () => true });

const toggleStrong = view.toggleMark({ name: "strong" });
toggleStrong({}, () => undefined);
view.view.focus();
```

## `@rathkit/rte-compat-prosemirror`

### `compat`

Constant. Import it from `@rathkit/rte-compat-prosemirror`.

ProseMirror (reference manual of 2026-12), as a compatibility package: `compat.mount(host, props)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

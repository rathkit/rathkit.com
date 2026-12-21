---
title: "@rathkit/rte-compat-lexical"
description: "Moves a page off Lexical in steps: builds the editor from a Lexical settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-lexical.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-lexical` {{rte}}

Moves a page off Lexical in steps: builds the editor from a Lexical settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-lexical";

// What the page gave `createEditor` and the composer.
const lexical = compat.mount(document.getElementById("editor"), {
  namespace: "notes",
  editable: true,
  placeholder: "Write here",
});

lexical.registerUpdateListener(() => console.log("changed"));
lexical.dispatchCommand({ type: "FORMAT_TEXT_COMMAND" }, "bold");
```

## `@rathkit/rte-compat-lexical`

### `compat`

Constant. Import it from `@rathkit/rte-compat-lexical`.

Lexical (documentation of 2026-12), as a compatibility package: `compat.mount(host, config)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

---
title: "@rathkit/rte-compat-trix"
description: "Moves a page off Trix in steps: builds the editor from a Trix settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-trix.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-trix` {{rte}}

Moves a page off Trix in steps: builds the editor from a Trix settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-trix";

// What the page set on `<trix-editor>`: its attributes and properties.
const trix = compat.mount(document.getElementById("editor"), { placeholder: "Write here", autofocus: true });

trix.on("trix-change", () => console.log("changed"));
trix.insertString("Hello");
trix.activateAttribute("bold");
```

## `@rathkit/rte-compat-trix`

### `compat`

Constant. Import it from `@rathkit/rte-compat-trix`.

Trix 2.1.21, as a compatibility package: `compat.mount(host, attributes)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

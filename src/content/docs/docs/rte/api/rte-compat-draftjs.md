---
title: "@rathkit/rte-compat-draftjs"
description: "Moves a page off Draft.js in steps: builds the editor from a Draft.js settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-draftjs.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-draftjs` {{rte}}

Moves a page off Draft.js in steps: builds the editor from a Draft.js settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-draftjs";

// What the page gave the `Editor` component.
const draft = compat.mount(document.getElementById("editor"), {
  placeholder: "Write here",
  onChange: (state) => console.log(state.getCurrentContent().getPlainText()),
});

draft.focus();
```

## `@rathkit/rte-compat-draftjs`

### `compat`

Constant. Import it from `@rathkit/rte-compat-draftjs`.

Draft.js 0.11, as a compatibility package: `compat.mount(host, editorProps)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

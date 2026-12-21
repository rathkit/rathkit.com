---
title: "@rathkit/rte-compat-summernote"
description: "Moves a page off Summernote in steps: builds the editor from a Summernote settings object and answers its methods and events, with a table of what each one comes to."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/rte-compat-summernote.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`@rathkit/rte-compat-summernote` {{rte}}

Moves a page off Summernote in steps: builds the editor from a Summernote settings object and answers its methods and events, with a table of what each one comes to.

## Example

This is the example in the package README, built and run as written by the checks in `docs/SUPPORT.md`.

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-summernote";

// What the page passed to `$(el).summernote(options)`.
const note = compat.mount(document.getElementById("editor"), {
  placeholder: "Write here",
  toolbar: [["style", ["bold", "italic"]], ["insert", ["link", "picture"]]],
  callbacks: { onChange: (html) => console.log(html) },
});

note.call("code", "<p>Hello</p>");
console.log(note.call("code"));
```

## `@rathkit/rte-compat-summernote`

### `compat`

Constant. Import it from `@rathkit/rte-compat-summernote`.

Summernote 0.9.0, as a compatibility package: `compat.mount(host, summernoteOptions)`.

```ts
export declare const compat: import("@rathkit/rte-compat-core").Compat;
```

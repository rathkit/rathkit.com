---
title: Migrate from Quill
description: Move a page that uses Quill to RTE in steps with @rathkit/rte-compat-quill, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Quill
---

:::caution[Beta]
`@rathkit/rte-compat-quill` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-quill` moves a page off Quill in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Quill, and the instance answers Quill's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Quill 2.0.3 documentation.

It is for the time in between: it is not a promise to behave like Quill, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-quill@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-quill";

// What the page passed to `new Quill(host, options)`.
const quill = compat.mount(document.getElementById("editor"), {
  theme: "snow",
  placeholder: "Write here",
  modules: { toolbar: ["bold", "italic", { list: "ordered" }, "link"] },
});

quill.on("text-change", (delta, oldDelta, source) => console.log(quill.getText()));
quill.setText("Hello");
```

## What it covers

Every setting, method and event in the Quill 2.0.3 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Settings:** `placeholder` and `readOnly` are the same; `theme` and the toolbar module's settings become RTE's toolbar layout (and the selection toolbar for `bubble`); `formats` narrows the toolbar. A custom registry, keyboard bindings, toolbar handlers and clipboard matchers are refused: they need Quill's own objects.
- **Methods:** `getText`, `getLength`, `getContents`, `setContents`, `setText`, `getSemanticHTML`, `format`, `getFormat`, `focus`, `blur`, `enable`, `disable`, `hasFocus`, the history methods and the clipboard module's `dangerouslyPasteHTML` work, for the whole document or the selection. Anything counted in characters (`insertText`, `deleteText`, `formatText`, `getSelection`, …) throws and says what to use instead.
- **Events:** `text-change` (the first argument is the whole new document as a delta, not the change), `selection-change` (on focus and blur) and `editor-change`. Changes made by calling methods on the instance are not sent.
- **Content:** a delta is turned into HTML and back for the formats both editors have; colors, fonts, sizes and embeds other than images are left out.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-quill/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Quill and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

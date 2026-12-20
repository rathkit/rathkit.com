---
title: Migrate from CKEditor 5
description: Move a page that uses CKEditor 5 to RTE in steps with @rathkit/rte-compat-ckeditor, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: CKEditor 5
---

:::caution[Beta]
`@rathkit/rte-compat-ckeditor` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-ckeditor` moves a page off CKEditor 5 in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to CKEditor 5, and the instance answers CKEditor 5's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the CKEditor 5 API pages of 2026-12 documentation.

It is for the time in between: it is not a promise to behave like CKEditor 5, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-ckeditor@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-ckeditor";

// What the page gave the editor's create call.
const ck = compat.mount(document.getElementById("editor"), {
  initialData: "<p>Hello</p>",
  placeholder: "Write here",
  toolbar: ["undo", "redo", "|", "bold", "italic", "|", "link"],
});

ck.execute("bold");
console.log(ck.getData());
```

## What it covers

Every setting, method and event in the CKEditor 5 API pages of 2026-12 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Options:** `initialData`, `placeholder`, `label` and `toolbar` (as a layout, group by group) work; options that need CKEditor's own services (collaboration, comments, tracked changes, uploads to its cloud, exports) are refused, and plugin lists, language, license and placement options are accepted with no effect. The nested options are listed for the image, table, heading, link and list settings only: the pages of the other features' settings were not read.
- **Methods:** `getData`, `setData`, `focus`, `destroy`, `enableReadOnlyMode`, `disableReadOnlyMode` and `execute` (formats, links, lists, quote, code block, rule, indent, history, headings, alignment, text) work. The model, view, commands registry and observable methods are refused.
- **Events:** `ready` follows ours. The property-change events are refused: read the state from the element.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-ckeditor/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

CKEditor 5 and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

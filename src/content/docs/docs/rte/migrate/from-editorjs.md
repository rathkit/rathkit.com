---
title: Migrate from Editor.js
description: Move a page that uses Editor.js to RTE in steps with @rathkit/rte-compat-editorjs, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Editor.js
---

:::caution[Beta]
`@rathkit/rte-compat-editorjs` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-editorjs` moves a page off Editor.js in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Editor.js, and the instance answers Editor.js's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Editor.js 2.8 documentation.

It is for the time in between: it is not a promise to behave like Editor.js, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-editorjs@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-editorjs";

// What the page gave the editor's constructor; the host is the holder.
const editor = compat.mount(document.getElementById("editor"), {
  data: { blocks: [{ type: "paragraph", data: { text: "Hello" } }] },
  placeholder: "Write here",
  onChange: async (api) => console.log(await api.saver.save()),
});

const output = await editor.save();
console.log(output.blocks);
```

## What it covers

Every setting, method and event in the Editor.js 2.8 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Options:** `data` (paragraphs, headings, lists, quotes, code, delimiters and images), `placeholder`, `autofocus`, `readOnly`, `onReady` and `onChange` work. The tools map is accepted with no effect: the formats are built in, and a tool class is not loaded.
- **Methods:** `save`, `render`, `clear`, `focus`, `destroy`, `isReady`, the block count, adding a block, the focus call of the caret module and the read-only toggle work. The output has paragraphs, headings, one-level lists, quotes, code, delimiters and images. Calls that address a block by index or id, or the caret by block, are refused.
- **Callbacks:** the ready and change callbacks follow RTE's events; the change callback receives an object that can save and an event of the type Changed.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-editorjs/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Editor.js and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

---
title: Migrate from Tiptap
description: Move a page that uses Tiptap to RTE in steps with @rathkit/rte-compat-tiptap, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Tiptap
---

:::caution[Beta]
`@rathkit/rte-compat-tiptap` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-tiptap` moves a page off Tiptap in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Tiptap, and the instance answers Tiptap's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Tiptap v3-era documentation.

It is for the time in between: it is not a promise to behave like Tiptap, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-tiptap@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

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

## What it covers

Every setting, method and event in the Tiptap v3-era documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Options:** `content` (as an HTML string), `editable`, `autofocus` and the `onCreate`, `onUpdate`, `onSelectionUpdate`, `onFocus` and `onBlur` callbacks are the same. The extensions list is not read: the formats of the starter kit are built in. Options that pass straight to ProseMirror are refused.
- **Methods:** `getHTML`, `getText`, `destroy`, `setEditable`, `isActive`, `chain`, `can` and the command namespace work, with the commands for bold, italic, strike, code, underline, links, headings, quotes, lists, code blocks, rules, alignment, history, content and focus. The property-style members (editable, empty, focused, destroyed) are called as functions. Anything on ProseMirror's document, plugins or node and mark types is refused with what to use instead.
- **Events:** `create`, `update`, `selectionUpdate`, `focus` and `blur` follow RTE's events, and the argument carries the editor element. Transaction, paste, drop and delete events are refused.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-tiptap/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Tiptap and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

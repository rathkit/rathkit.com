---
title: Migrate from Slate
description: Move a page that uses Slate to RTE in steps with @rathkit/rte-compat-slate, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Slate
---

:::caution[Beta]
`@rathkit/rte-compat-slate` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-slate` moves a page off Slate in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Slate, and the instance answers Slate's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Slate documentation of 2026-12 documentation.

It is for the time in between: it is not a promise to behave like Slate, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-slate@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-slate";

// What the page gave the Slate and Editable components.
const slate = compat.mount(document.getElementById("editor"), {
  value: [{ type: "paragraph", children: [{ text: "Hello" }] }],
  placeholder: "Write here",
  onChange: (value) => console.log(value),
});

// Calls that took the editor take the instance.
slate.Editor.addMark(slate, "bold", true);
slate.HistoryEditor.undo(slate);
```

## What it covers

Every setting, method and event in the Slate documentation of 2026-12 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Props:** `value` (paragraphs, headings, quotes, lists and links with the bold, italic, underline, strikethrough and code marks), `placeholder`, `readOnly`, `onChange` and `onValueChange` work. The rendering props (element, leaf, text, placeholder, decorate) are refused; the rest are accepted with no effect.
- **Methods:** the calls a page makes with its editor object (marks, text and break insertion, undo and redo, focus, blur, the focused and read-only checks, the document's text) work when given the instance. Anything on the document tree, paths, ranges and transforms is refused: use the HTML, the selection and RTE's commands.
- **Events:** the change callbacks receive a value of one paragraph per line, with no marks or elements rebuilt; the selection callback receives null.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-slate/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Slate and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

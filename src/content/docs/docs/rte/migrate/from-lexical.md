---
title: Migrate from Lexical
description: Move a page that uses Lexical to RTE in steps with @rathkit/rte-compat-lexical, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Lexical
---

:::caution[Beta]
`@rathkit/rte-compat-lexical` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-lexical` moves a page off Lexical in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Lexical, and the instance answers Lexical's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Lexical documentation of 2026-12 documentation.

It is for the time in between: it is not a promise to behave like Lexical, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-lexical@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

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

## What it covers

Every setting, method and event in the Lexical documentation of 2026-12 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Configuration:** `editable`, `placeholder`, the character limit and the autofocus and change props are the same or close. Node classes, the initial editor state and the HTML and DOM configuration are refused: they are Lexical's own objects. The documentation read has gaps (the editor class page could not be read, and the composer and some plugin pages were not reached), so the table lists what the concept pages and the module summary name.
- **Methods:** `focus`, `blur`, `setEditable`, `isEditable`, `getRootElement`, `dispatchCommand` (text formats, indent, outdent, lists, rule, link, undo, redo, clear, select all) and the update, text and editable listener registrations work. Anything that reads or builds Lexical's node tree or editor state is refused: read the HTML from the element's value.
- **Events:** the update and text listeners are sent after each edit; the update listener's argument carries the text, not Lexical's editor state.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-lexical/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Lexical and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

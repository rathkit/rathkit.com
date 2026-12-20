---
title: Migrate from Plate
description: Move a page that uses Plate to RTE in steps with @rathkit/rte-compat-plate, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Plate
---

:::caution[Beta]
`@rathkit/rte-compat-plate` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

:::note[Partial]
This package covers part of that editor's documentation. What is covered, and what is not, is in the list under "What it covers".
:::

`@rathkit/rte-compat-plate` moves a page off Plate in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Plate, and the instance answers Plate's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Plate documentation of 2026-12 (partial) documentation.

It is for the time in between: it is not a promise to behave like Plate, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-plate@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-plate";

// What the page gave the editor and the content component.
const plate = compat.mount(document.getElementById("editor"), {
  value: [{ type: "p", children: [{ text: "Hello" }] }],
  placeholder: "Write here",
  onChange: ({ value }) => console.log(value),
});

plate.tf.toggleMark("bold");
console.log(plate.api.string());
```

## What it covers

Every setting, method and event in the Plate documentation (the stable 53 line and the 54 beta line, partial) has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Options:** `value` (an HTML string, or nodes: paragraphs, headings, quotes, lists, links and code with the usual marks), `readOnly`, `disabled`, `placeholder`, `maxLength`, `autoSelect` and the `onReady`, `onChange`, `onValueChange` and `onSelectionChange` callbacks work. Plugins, rendering hooks, handlers and overrides are refused: they are written against Plate's own plugin system. The list is partial: the names come from the core API, component and editor-method pages of the 53 line and of the 54 beta line (whose editor methods are grouped as read, update, can and api), and the plugin configuration of each feature is not listed.
- **Methods:** call the transforms and queries on the instance: toggling a mark, inserting text or a break, setting or resetting the value, inserting a link, the emptiness and text queries and the mark query work. Calls on Plate's nodes and locations, and its markdown conversions, are refused.
- **Events:** the change callbacks receive a value of one paragraph per line, with no marks or elements rebuilt; the selection callback receives null.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-plate/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Plate and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

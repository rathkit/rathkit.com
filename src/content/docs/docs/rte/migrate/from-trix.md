---
title: Migrate from Trix
description: Move a page that uses Trix to RTE in steps with @rathkit/rte-compat-trix, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Trix
---

:::caution[Beta]
`@rathkit/rte-compat-trix` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-trix` moves a page off Trix in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Trix, and the instance answers Trix's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Trix 2.1.21 documentation.

It is for the time in between: it is not a promise to behave like Trix, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-trix@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-trix";

// What the page set on `<trix-editor>`: its attributes and properties.
const trix = compat.mount(document.getElementById("editor"), { placeholder: "Write here", autofocus: true });

trix.on("trix-change", () => console.log("changed"));
trix.insertString("Hello");
trix.activateAttribute("bold");
```

## What it covers

Every setting, method and event in the Trix 2.1.21 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Attributes and properties:** `placeholder`, `autofocus`, `disabled`, `value`, `name` and `aria-label` are the same. A custom toolbar, custom text and block attributes, the render hook and the sanitizer settings are refused: they are written against Trix's own objects.
- **Methods:** call them on the instance as on the editor object. `insertString`, `insertLineBreak`, `undo`, `redo`, `increaseNestingLevel`, `decreaseNestingLevel`, `activateAttribute` and `deactivateAttribute` work for bold, italic, strike, links, headings, quotes, code and lists. Anything counted in character positions, and the document objects, are refused with what to use instead.
- **Events:** `trix-initialize`, `trix-change`, `trix-focus`, `trix-blur` and `trix-selection-change` follow RTE's events. Paste and attachment events are refused: files go through the upload tab of the interface.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-trix/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Trix and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

---
title: Migrate from Jodit
description: Move a page that uses Jodit to RTE in steps with @rathkit/rte-compat-jodit, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Jodit
---

:::caution[Beta]
`@rathkit/rte-compat-jodit` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-jodit` moves a page off Jodit in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Jodit, and the instance answers Jodit's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Jodit 4.13.9 documentation.

It is for the time in between: it is not a promise to behave like Jodit, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-jodit@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-jodit";

// What the page gave the editor.
const jodit = compat.mount(document.getElementById("editor"), {
  placeholder: "Write here",
  buttons: "undo,redo,|,bold,italic,|,ul,ol,|,link",
  events: { change: () => console.log("changed") },
});

jodit.setEditorValue("<p>Hello</p>");
console.log(jodit.getEditorValue());
```

## What it covers

Every setting, method and event in the Jodit 4.13.9 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Options:** `readonly`, `disabled`, `placeholder`, `showPlaceholder`, `autofocus`, `spellcheck`, `toolbar` (false removes it), `buttons` (as a layout, from a list or a comma-separated string), `toolbarSticky`, `limitChars`, `theme` and the `events` handlers work. Uploader, file browser, plugin and custom button settings are refused; size, language and status bar settings are accepted with no effect. The documentation read did not include the pages of the uploader, file browser, history, dialog and assistant options, so those are listed by group name only.
- **Methods:** `getEditorValue`, `setEditorValue`, `focus`, `setReadOnly`, `getReadOnly`, `setDisabled`, `getDisabled`, `destruct`, `waitForReady` and `execCommand` (formats, lists, indent, rule, history, alignment, colors, block formats, link, image, html) work. The `value` and `text` properties are refused: use the get and set methods. Calls on Jodit's modules, places and ranges are refused.
- **Events:** `afterInit`, `ready` and `change` follow RTE's events. The documentation has no events index, so only the names seen in its examples are listed.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-jodit/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Jodit and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

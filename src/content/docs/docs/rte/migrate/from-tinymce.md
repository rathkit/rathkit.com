---
title: Migrate from TinyMCE
description: Move a page that uses TinyMCE to RTE in steps with @rathkit/rte-compat-tinymce, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: TinyMCE
---

:::caution[Beta]
`@rathkit/rte-compat-tinymce` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-tinymce` moves a page off TinyMCE in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to TinyMCE, and the instance answers TinyMCE's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the TinyMCE 8 documentation.

It is for the time in between: it is not a promise to behave like TinyMCE, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-tinymce@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-tinymce";

// What the page passed when it started the editor.
const editor = compat.mount(document.getElementById("editor"), {
  placeholder: "Write here",
  toolbar: "undo redo | bold italic | bullist numlist | link",
});

editor.on("Change", () => console.log(editor.getContent()));
editor.execCommand("Bold");
```

## What it covers

Every setting, method and event in the TinyMCE 8 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Options:** `placeholder`, `readonly`, `disabled`, `auto_focus` and `toolbar` (as a layout, group by group) work; the menu bar, plugins, skins, paths and filtering options are accepted with no effect. Hooks written against TinyMCE's own objects (`setup`, the schema and valid-elements syntax, custom elements) are refused: bind events after the mount. The documentation read is partial (the pages of each plugin's own options were not read), and the table says so for that part.
- **Methods:** `getContent`, `setContent`, `insertContent`, `execCommand` (formats, colors, alignment, indent, lists, links, rules, block formats, text insertion, undo and redo), `queryCommandState`, `queryCommandSupported`, `focus`, `hasFocus`, `hide`, `show`, `destroy` and the element getters work. The editor's DOM, selection, formatter and undo-manager objects are refused: use the element, the selection and RTE's commands.
- **Events:** `init`, `Change`, `input`, `focus`, `blur` and the selection events follow RTE's events. Browser events (key, mouse, paste, drag) are refused: listen on the instance's `element`.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-tinymce/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

TinyMCE and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

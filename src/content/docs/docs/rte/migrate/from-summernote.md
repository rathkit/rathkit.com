---
title: Migrate from Summernote
description: Move a page that uses Summernote to RTE in steps with @rathkit/rte-compat-summernote, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Summernote
---

:::caution[Beta]
`@rathkit/rte-compat-summernote` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-summernote` moves a page off Summernote in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Summernote, and the instance answers Summernote's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Summernote 0.9.0 documentation.

It is for the time in between: it is not a promise to behave like Summernote, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-summernote@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-summernote";

// What the page passed to `$(el).summernote(options)`.
const note = compat.mount(document.getElementById("editor"), {
  placeholder: "Write here",
  toolbar: [["style", ["bold", "italic"]], ["insert", ["link", "picture"]]],
  callbacks: { onChange: (html) => console.log(html) },
});

note.call("code", "<p>Hello</p>");
console.log(note.call("code"));
```

## What it covers

Every setting, method and event in the Summernote 0.9.0 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Settings:** `placeholder`, `focus`, `spellCheck` and `callbacks` are the same; the toolbar becomes RTE's toolbar layout, group by group (buttons RTE has no item for are left out). Size, popovers, dialogs, shortcuts and language settings are accepted with no effect. Custom buttons, modules and icons are refused: they need the plugin's own objects.
- **Methods:** call them as `note.call("name", ...)`. `code`, `focus`, `enable`, `disable`, `reset`, `isEmpty`, `undo`, `redo`, the text and block formatting commands, lists, alignment, links and `insertImage` work. Fonts, sizes, line heights, the code view and anything on a saved range or a DOM node are refused with what to use instead.
- **Callbacks:** `onChange`, `onFocus`, `onBlur` and `onInit` follow RTE's events. Keyboard, mouse, paste and scroll callbacks are refused: listen on the instance's `element`.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-summernote/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Summernote and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

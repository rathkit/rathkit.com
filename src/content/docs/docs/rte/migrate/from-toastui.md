---
title: Migrate from Toast UI Editor
description: Move a page that uses Toast UI Editor to RTE in steps with @rathkit/rte-compat-toastui, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Toast UI Editor
---

:::caution[Beta]
`@rathkit/rte-compat-toastui` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-toastui` moves a page off Toast UI Editor in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Toast UI Editor, and the instance answers Toast UI Editor's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Toast UI Editor 3.2.2 documentation.

It is for the time in between: it is not a promise to behave like Toast UI Editor, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-toastui@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-toastui";

// What the page gave the editor's constructor.
const toast = compat.mount(document.getElementById("editor"), {
  initialValue: "# Hello",
  placeholder: "Write here",
  events: { change: () => console.log("changed") },
});

toast.setMarkdown("## Two");
console.log(toast.getMarkdown(), toast.getHTML());
```

## What it covers

Every setting, method and event in the Toast UI Editor 3.2.2 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Options:** `initialValue` (markdown of the usual blocks and inline formats), `placeholder`, `autofocus`, `toolbarItems` (as a layout, group by group) and the `events` handlers work. Plugins, custom renderers, the sanitizer hook and widgets are refused: they are written against Toast UI's own objects. Size, preview and mode options are accepted with no effect: there is one visual mode and no preview.
- **Methods:** `getMarkdown`, `setMarkdown`, `getHTML`, `setHTML`, `insertText`, `replaceSelection`, `exec` (formats, rules, quotes, code blocks, lists, indent, headings, links, images), `focus`, `blur`, `hide`, `show`, `reset`, `destroy` and the mode checks work. The markdown is converted for the usual blocks and inline formats. Calls counted in markdown positions, and the command, hook and widget registrations, are refused.
- **Events:** `load`, `change`, `caretChange`, `focus` and `blur` follow RTE's events. Key events are refused: listen on the instance's `element`.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-toastui/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Toast UI Editor and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

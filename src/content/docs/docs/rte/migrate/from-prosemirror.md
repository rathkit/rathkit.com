---
title: Migrate from ProseMirror
description: Move a page that uses ProseMirror to RTE in steps with @rathkit/rte-compat-prosemirror, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: ProseMirror
---

:::caution[Beta]
`@rathkit/rte-compat-prosemirror` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-prosemirror` moves a page off ProseMirror in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to ProseMirror, and the instance answers ProseMirror's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the ProseMirror reference manual of 2026-12 documentation.

It is for the time in between: it is not a promise to behave like ProseMirror, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-prosemirror@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-prosemirror";

// What the page gave the editor view; a command is a function of the state and a dispatch function.
const view = compat.mount(document.getElementById("editor"), { editable: () => true });

const toggleStrong = view.toggleMark({ name: "strong" });
toggleStrong({}, () => undefined);
view.view.focus();
```

## What it covers

Every setting, method and event in the ProseMirror reference manual of 2026-12 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Props:** the text of the state's document is the starting content, and `editable` works. Key, mouse, paste and drop handlers, transaction dispatch, node and mark views, decorations and clipboard hooks are refused: they work on ProseMirror's own state and transactions. Other props are accepted with no effect.
- **Members and commands:** the view's `focus`, `hasFocus` and `destroy`, and the commands `toggleMark`, `setBlockType`, `wrapIn`, `wrapInList`, `liftListItem`, `sinkListItem`, `lift`, `undo`, `redo` and `selectAll` work for the usual mark and node names. A command runs only when it is given a dispatch function. State, transaction, position and DOM-mapping members and the other commands are refused with what to use instead.
- **Events:** the view has none; listen on the instance's `element`.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-prosemirror/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

ProseMirror and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

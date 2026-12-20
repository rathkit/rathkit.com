---
title: Migrate from Froala Editor
description: Move a page that uses Froala Editor to RTE in steps with @rathkit/rte-compat-froala, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Froala Editor
---

:::caution[Beta]
`@rathkit/rte-compat-froala` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-froala` moves a page off Froala Editor in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Froala Editor, and the instance answers Froala Editor's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Froala Editor 5.6 documentation.

It is for the time in between: it is not a promise to behave like Froala Editor, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-froala@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-froala";

// What the page gave the editor.
const froala = compat.mount(document.getElementById("editor"), {
  placeholderText: "Write here",
  toolbarButtons: ["undo", "redo", "|", "bold", "italic", "|", "insertLink"],
  events: { contentChanged: () => console.log("changed") },
});

froala.html.set("<p>Hello</p>");
console.log(froala.html.get());
```

## What it covers

Every setting, method and event in the Froala Editor 5.6 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Options:** `placeholderText`, `toolbarButtons` (as a layout, group by group, as a list or as groups), `toolbarInline`, `toolbarSticky`, `autofocus`, `spellcheck`, `charCounterMax` and the `events` handlers work. The lists of allowed tags, attributes and styles are refused: what the content keeps is set through the content policy. Features that need Froala's own plugins or services are refused; size, placement, upload and button-list options are accepted with no effect. The documentation read has gaps in places (parts of each page came from a summary, and the commands page was not found).
- **Methods:** call them by module, as `froala.html.get()`. The html get and set, the formatting commands, history, indent, rules, link, image by address, list, paragraph format, alignment, colors, the editable switches, focus and destroy, and the counters work. Calls on Froala's nodes, markers, popups and plugin objects are refused or ignored.
- **Events:** `initialized`, `contentChanged`, `focus`, `blur` and `input` follow RTE's events. Browser events are refused: listen on the instance's `element`.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-froala/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Froala Editor and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

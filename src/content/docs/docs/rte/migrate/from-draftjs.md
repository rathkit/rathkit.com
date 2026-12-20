---
title: Migrate from Draft.js
description: Move a page that uses Draft.js to RTE in steps with @rathkit/rte-compat-draftjs, which takes the settings the page already passes and answers its methods and events.
sidebar:
  label: Draft.js
---

:::caution[Beta]
`@rathkit/rte-compat-draftjs` is early. It is in `{{rte}}`, on npm under the `next` tag, and can change between releases.
:::

`@rathkit/rte-compat-draftjs` moves a page off Draft.js in steps. `compat.mount(host, options)` builds RTE from the settings object the page already passes to Draft.js, and the instance answers Draft.js's methods and events over RTE, until the page has moved to RTE's own API completely. Written against the Draft.js 0.11 documentation.

It is for the time in between: it is not a promise to behave like Draft.js, and where the two differ, the package's table says so in a note for each row.

## Install

```sh
npm install @rathkit/rte-compat-draftjs@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

This package has no dependencies of its own. It works with `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` (peer dependencies, all optional so that npm installs nothing you did not ask for), so install the ones you use alongside it.

## Example

```js
import "@rathkit/rte-element/define";
import { compat } from "@rathkit/rte-compat-draftjs";

// What the page gave the `Editor` component.
const draft = compat.mount(document.getElementById("editor"), {
  placeholder: "Write here",
  onChange: (state) => console.log(state.getCurrentContent().getPlainText()),
});

draft.focus();
```

## What it covers

Every setting, method and event in the Draft.js 0.11 documentation has a row in the `coverage` property: its name, whether it is `mapped`, `approximated`, `ignored` or `refused`, and a note on what it comes to. A test fails when the table and the documented names differ.

- **Props:** `placeholder`, `readOnly`, `spellCheck`, `onChange`, `onFocus` and `onBlur` are the same; the editor state's plain text becomes the starting content. The key, paste and drop handlers and the block and style rendering props are refused: they work on Draft's own objects. The rest are accepted with no effect.
- **Methods:** `focus` and `blur`. The state, content, selection, rich-text and modifier functions, and the raw and HTML conversions, are refused: the editor owns the content, so read the HTML from the element's value and change it with RTE's commands.
- **Events:** the change callback receives an object with the current content's plain text, not a state to hand back.

`mount(host, options, { strict: true })` throws on anything refused or unknown, so a migration can be run until nothing is. The instance's `element` is the `<rte-editor>`, and `whenReady()` gives RTE's editor for the day the page uses RTE's commands.

## Next

- [How the compat packages work](/docs/rte/compat-packages/): the table, the four fits, and what does not carry over.
- [The package README](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-draftjs/README.md), with the source of the table.
- To replace a plain form field instead, see [Move a form to RTE](/docs/rte/migrate/).

Draft.js and its name inside the package name belong to their owners. Rathkit is not affiliated with or endorsed by them.

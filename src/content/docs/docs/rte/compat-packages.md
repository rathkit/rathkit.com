---
title: Compat packages
description: Sixteen packages that let a page move to RTE in steps, by taking the settings it already passes to another editor and answering that editor's methods and events.
sidebar:
  label: Compat packages
---

:::caution[Beta]
The compat packages are early. They are in `{{rte}}`, on npm under the `next` tag, and their behavior can still
change between releases. Install them with `@next`.
:::

A compat package lets a page that uses another editor start using RTE without rewriting every call first. It takes
the settings object the page already passes to that editor, builds RTE from it, and answers that editor's methods and events
over RTE. When the page has moved to RTE's own API completely, the package is removed.

This is for the time in between. It is not a promise to behave like the other editor: where the two differ, a table in
the package says so, with a note for each row. To move a plain form, see [Move a form to RTE](/docs/rte/migrate/).

## The packages

`@rathkit/rte-compat-core` holds the table format and the code every package shares. There is one package for each of fifteen
other editors, named `@rathkit/rte-compat-<name>`. Each links to its README, which says which version of that editor's
documentation its table was written against, what carries over, and where reading the documentation left gaps.

| Package | Notes |
| --- | --- |
| [`@rathkit/rte-compat-core`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-core/README.md) | The shared table format. Installed with any of the others |
| [`@rathkit/rte-compat-ckeditor`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-ckeditor/README.md) | |
| [`@rathkit/rte-compat-draftjs`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-draftjs/README.md) | |
| [`@rathkit/rte-compat-editorjs`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-editorjs/README.md) | |
| [`@rathkit/rte-compat-froala`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-froala/README.md) | |
| [`@rathkit/rte-compat-jodit`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-jodit/README.md) | |
| [`@rathkit/rte-compat-lexical`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-lexical/README.md) | |
| [`@rathkit/rte-compat-plate`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-plate/README.md) | Partial: its README says which part of that editor's documentation it covers |
| [`@rathkit/rte-compat-prosemirror`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-prosemirror/README.md) | |
| [`@rathkit/rte-compat-quill`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-quill/README.md) | |
| [`@rathkit/rte-compat-slate`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-slate/README.md) | |
| [`@rathkit/rte-compat-summernote`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-summernote/README.md) | |
| [`@rathkit/rte-compat-tinymce`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-tinymce/README.md) | |
| [`@rathkit/rte-compat-tiptap`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-tiptap/README.md) | |
| [`@rathkit/rte-compat-toastui`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-toastui/README.md) | |
| [`@rathkit/rte-compat-trix`](https://github.com/rathkit/rte/blob/v{{rte}}/packages/rte-compat-trix/README.md) | |

Product names inside package names belong to their owners. Rathkit is not affiliated with or endorsed by them.

## How a package works

Each package holds one table, written against one version of the other editor's documentation, which the package names.
Every setting, method and event that documentation lists has a row with a name, a fit and a note:

| Fit | Meaning |
| --- | --- |
| `mapped` | The same behavior. |
| `approximated` | Close. The note says how it differs. |
| `ignored` | Accepted, with no effect in RTE: the setting tunes something RTE does differently or not at all. The note says why. |
| `refused` | Not supported. A warning, or an error with `strict: true`. A name that is in no row is refused too. |

A test in each package fails when the table and the list of documented names differ, and another runs every `mapped`
and `approximated` row.

## Using one

```sh
npm install @rathkit/rte-compat-<name>@next @rathkit/rte-compat-core@next @rathkit/rte-core@next @rathkit/rte-element@next @rathkit/rte-headless@next
```

A package has no dependencies of its own. `@rathkit/rte-compat-core`, `@rathkit/rte-core` and `@rathkit/rte-element` are
optional peers, so npm installs only what you ask for: install them with it, as above.

```js
import { compat } from '@rathkit/rte-compat-<name>';

const instance = compat.mount(document.querySelector('#editor'), { /* the settings you already have */ });
instance.on('an-event-you-already-use', (...args) => { /* ... */ });
```

- `mount(host, options, { strict, onFinding })` replaces what is in `host` with RTE, built from the settings. The
  starting content is the host's own HTML when the settings give none.
- The instance answers the other editor's methods by name. `instance.element` is the `<rte-editor>`, and
  `await instance.whenReady()` is the editor itself, for the day the page switches to RTE's commands.
- `instance.plan.findings` lists what each setting came to. `strict: true` throws on anything `refused` or unknown, so a
  migration can be run until nothing is.
- `instance.surface.destroy()` takes the editor down and puts the host back as it was found.
- `coverage` on the package lists every row, so a team can see what it still depends on.

The styled interface, `<rte-ui>`, wraps the editor when the page has defined it. Otherwise a plain `<rte-toolbar>` goes
above it.

## What does not carry over

Behavior that depends on the other editor's own internals cannot: its document model (a method that returns or takes its
native structure gets HTML or text in RTE, or is `refused`), its plugin or extension API, and its look. Those rows say so.

## Verify what you install

The twelve `rte-*` packages have had a provenance statement since `0.6.0-beta.0`. Each `rte-compat-*` package has one from
`0.7.0-beta.2`. Its first version, `0.7.0-beta.1`, was published by hand and has none. On these package names npm's `latest` tag is
`0.7.0-beta.1`, because npm gives a package's first version that tag, so install with `@next` or an exact version.
[Verify a release](/docs/verify/) shows how to check a package.

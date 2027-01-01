---
title: RTE quick start
description: Put an RTE editor on a page with the custom element, in a plain form or any framework.
sidebar:
  label: Quick start
---

:::caution[Beta]
These steps were run against the published `{{rte.tested}}` packages in Chromium, Firefox
and WebKit: the elements register, the value round-trips, `rte-change` fires, and the form
submits, resets and honors `required`. The packages are beta, so APIs can still change.
:::

The quickest setup for RTE is the custom element. It works in a plain page, in a native
form, and in any framework.

## Install

```sh
npm install @rathkit/rte-core@next @rathkit/rte-headless@next @rathkit/rte-element@next
```

## Add the editor

```html
<form>
  <rte-toolbar for="body"></rte-toolbar>
  <rte-editor id="body" name="body" label="Body" value="<p>Hello</p>" required></rte-editor>
</form>
<script type="module">
  import '@rathkit/rte-element/define';
</script>
```

RTE is in beta and is published to the `next` tag only, so install with `@next`.

Importing the package defines nothing by itself. Importing `@rathkit/rte-element/define`
registers `<rte-editor>` and `<rte-toolbar>`. The page needs a bundler or an import map that
resolves the three packages.

The editor in this example is `required`, so the form will not submit while it is empty. To show your own message in place of the browser's, see [forms and validation](/docs/rte/recipes/forms-and-validation/).

## Without a bundler: one script tag

For a page with no bundler and no import map, `@rathkit/rte-ui` ships `dist/standalone.js`, a classic script that holds the editor,
the toolbar element and the styled interface. It registers `<rte-editor>`, `<rte-toolbar>` and `<rte-ui>`, and needs nothing else to run.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@rathkit/rte-ui@{{rte}}/css/base.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@rathkit/rte-themes@{{rte}}/css/light.css">

<form method="post">
  <rte-ui theme="light">
    <rte-editor name="body" label="Body"><p>Start here</p></rte-editor>
  </rte-ui>
  <button>Save</button>
</form>

<script src="https://cdn.jsdelivr.net/npm/@rathkit/rte-ui@{{rte}}/dist/standalone.js"
        integrity="{{rte.sri}}" crossorigin="anonymous"></script>
```

Use an exact version, as above, and not `@next`: the integrity hash is for one file, and a page that follows a tag stops loading the day
the file changes. The browser refuses a script whose bytes do not match the hash, and the elements are then not defined. The
hash is also in the package, in `dist/standalone.integrity.json`, and you can check it yourself:

```sh
curl -s https://cdn.jsdelivr.net/npm/@rathkit/rte-ui@{{rte}}/dist/standalone.js | openssl dgst -sha384 -binary | openssl base64 -A
```

To run with no CDN, copy the file out of the package (`npm pack @rathkit/rte-ui@{{rte}}`) and serve it yourself.
See the [script-tag build](https://github.com/rathkit/rte/blob/v{{rte}}/docs/SCRIPT-TAG.md) for what it is made from.

## Try it, or start from a project

This is the styled editor, set up from JavaScript with `@rathkit/rte-core` and `@rathkit/rte-ui`. Change an option to see what it does
to the editor and to the code. `savedHtml` stands for the HTML you have stored.

<!-- live: rte/quick-start -->

The [playground](/kit/rte/playground/) runs the editor with live options and a toggle for each toolbar item, and keeps your settings in the
link. The [starters](/docs/rte/starters/) are small projects for eleven stacks, to copy. If you have a field today that you want to
replace, see [Move a form to RTE](/docs/rte/migrate/).

## What you get

- The editor takes part in a native `<form>`: it submits its value as HTML, resets to its
  starting content, and honors `required` and `disabled`.
- Give it a `label`. Without a label, `aria-label` or `aria-labelledby`, a warning is logged.
- Read and set the document with the `value` property. Listen for `rte-change`, whose
  detail is `{ html }`.
- `<rte-toolbar>` is a plain, unstyled toolbar with keyboard and screen reader behavior built
  in. Style it from your page, or use `@rathkit/rte-ui` for a styled interface.

## Frameworks

Each wrapper has its own page with an install line, an example that was run as written, and what
it checks:

- [React](/docs/rte/react/): a component and hooks.
- [Vue](/docs/rte/vue/): a component and composables.
- [Svelte](/docs/rte/svelte/): an action and stores.
- [Angular](/docs/rte/angular/): a standalone directive, signals and a forms value accessor.
- [jQuery](/docs/rte/jquery/): `$(el).rteEditor(options)`.

## Next

See [what RTE does](/docs/rte/features/), and to check what you installed, see
[Verify a release](/docs/verify/).

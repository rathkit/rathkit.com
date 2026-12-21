---
title: "API reference"
description: "Every export of every package, the options, events, commands, warning codes, style tokens and the plugin API."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/index.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

Written from the built packages, so the pages at a release's tag are the API of that release. Every name is on a page; a name that is exported but not described is listed as undocumented in `index.json`, and a check fails for it.

## By topic

- [Options](/docs/rte/api/options/): what `createEditor` takes.
- [Events](/docs/rte/api/events/): what the editor reports, and the element's events.
- [Commands](/docs/rte/api/commands/): every command by name.
- [Warning codes](/docs/rte/api/warnings/): what `onWarning` is given.
- [Style tokens](/docs/rte/api/tokens/): the CSS custom properties.
- [Plugin API](/docs/rte/api/plugin-api/): the plugin, the host, the hooks and the toolkit.
- [Stability](/docs/rte/stability/): which of these are stable.

## By package

| Package | What it is | Names |
| --- | --- | --- |
| [`@rathkit/rte-angular`](/docs/rte/api/rte-angular/) | The editor for Angular: a directive, signals and an Angular forms value accessor over the headless layer, with no editor or accessibility logic of its own. | 6 |
| [`@rathkit/rte-compat-ckeditor`](/docs/rte/api/rte-compat-ckeditor/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-compat-core`](/docs/rte/api/rte-compat-core/) | The shared part of the compatibility packages: a table of what each setting of another editor comes to here, and the code that builds an editor from it. | 27 |
| [`@rathkit/rte-compat-draftjs`](/docs/rte/api/rte-compat-draftjs/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-compat-editorjs`](/docs/rte/api/rte-compat-editorjs/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 4 |
| [`@rathkit/rte-compat-froala`](/docs/rte/api/rte-compat-froala/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-compat-jodit`](/docs/rte/api/rte-compat-jodit/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-compat-lexical`](/docs/rte/api/rte-compat-lexical/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-compat-plate`](/docs/rte/api/rte-compat-plate/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 2 |
| [`@rathkit/rte-compat-prosemirror`](/docs/rte/api/rte-compat-prosemirror/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-compat-quill`](/docs/rte/api/rte-compat-quill/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 5 |
| [`@rathkit/rte-compat-slate`](/docs/rte/api/rte-compat-slate/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 2 |
| [`@rathkit/rte-compat-summernote`](/docs/rte/api/rte-compat-summernote/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-compat-tinymce`](/docs/rte/api/rte-compat-tinymce/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-compat-tiptap`](/docs/rte/api/rte-compat-tiptap/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-compat-toastui`](/docs/rte/api/rte-compat-toastui/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 3 |
| [`@rathkit/rte-compat-trix`](/docs/rte/api/rte-compat-trix/) | A compatibility package: moves a page to this editor in steps, from the settings the page already has. | 1 |
| [`@rathkit/rte-core`](/docs/rte/api/rte-core/) | Document model, transforms, commands, view layer and plugin API for Rathkit RTE. | 369 |
| [`@rathkit/rte-element`](/docs/rte/api/rte-element/) | The editor as a custom element, <rte-editor>, for any page or framework: form-associated, with properties, attributes and events. | 4 |
| [`@rathkit/rte-headless`](/docs/rte/api/rte-headless/) | How a toolbar, menu, dialog or announcement should behave for keyboard and assistive technology, with no markup or CSS of its own. | 34 |
| [`@rathkit/rte-icons`](/docs/rte/api/rte-icons/) | The icons the editor interface uses, one SVG string each. | 49 |
| [`@rathkit/rte-jquery`](/docs/rte/api/rte-jquery/) | The editor for jQuery: $(el).rteEditor(options) over the custom element, with rte:change events. | 2 |
| [`@rathkit/rte-react`](/docs/rte/api/rte-react/) | The editor for React: a component and hooks over the headless layer, with no editor or accessibility logic of its own. | 7 |
| [`@rathkit/rte-server`](/docs/rte/api/rte-server/) | A reference server for the editor: image uploads, link checks and the clean-up of HTML before it is stored, on node:http. | 33 |
| [`@rathkit/rte-svelte`](/docs/rte/api/rte-svelte/) | The editor for Svelte: stores and an action over the headless layer, with no editor or accessibility logic of its own. | 4 |
| [`@rathkit/rte-themes`](/docs/rte/api/rte-themes/) | Preset themes for the Rathkit RTE interface: design token values, as plain CSS. | 4 |
| [`@rathkit/rte-ui`](/docs/rte/api/rte-ui/) | The styled editor interface: a toolbar and dialogs on the headless layer, themeable with tokens, presets, icons and messages. | 18 |
| [`@rathkit/rte-vue`](/docs/rte/api/rte-vue/) | The editor for Vue: a component and composables over the headless layer, with no editor or accessibility logic of its own. | 5 |

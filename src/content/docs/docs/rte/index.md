---
title: RTE documentation
description: Documentation for RTE, the Rathkit rich text editor with first-party wrappers for the major frameworks. The beta is on npm.
sidebar:
  label: Overview
  order: 1
---

RTE is a rich text editor with no runtime dependencies and first-party wrappers for React,
Vue, Svelte, Angular and jQuery, or use the custom element on its own.

:::caution[Beta]
The current RTE beta, `{{rte}}`, is on npm under the `next` tag, so install with `@next`. It is not for
production yet: APIs, options, output and plugin support can still change between releases. Start with the
[RTE quick start](/docs/rte/quick-start/), look names up in the [API reference](/docs/rte/api/), and
[verify a release](/docs/verify/) to check what you install. The
[known issues](https://github.com/rathkit/rte/blob/main/docs/KNOWN-ISSUES.md) are listed in the repository.
:::

The beta adds a benchmark suite with a stated method, kept in its own repository,
[rte-bench](https://github.com/rathkit/rte-bench), and size and speed limits that are checked
on every change.

## Packages

There are 28 packages, all published as betas, and their APIs can still change. Twelve are the editor, its interface and
the wrappers:

| Package | Purpose |
| --- | --- |
| `@rathkit/rte-core` | Document model, HTML import and export, commands, plugin API, view layer, and the free standard plugins |
| `@rathkit/rte-headless` | How toolbars, menus and dialogs behave for keyboard and assistive technology, with no markup or CSS |
| `@rathkit/rte-element` | The editor as a custom element, `<rte-editor>`, with a matching `<rte-toolbar>` |
| `@rathkit/rte-ui` | A styled toolbar and dialogs, themeable with tokens, presets, icons and messages |
| `@rathkit/rte-themes` | Preset themes as plain CSS design tokens |
| `@rathkit/rte-icons` | The interface icons, one SVG string each |
| `@rathkit/rte-react` | React component and hooks |
| `@rathkit/rte-vue` | Vue component and composables |
| `@rathkit/rte-svelte` | Svelte stores and an action |
| `@rathkit/rte-angular` | Angular directive, signals and a forms value accessor |
| `@rathkit/rte-jquery` | `$(el).rteEditor(options)` over the custom element |
| `@rathkit/rte-server` | A reference server for Node to build on: image uploads, link checks and cleaning HTML before it is stored. Not a hosted service |

Sixteen more, `@rathkit/rte-compat-core` and one `@rathkit/rte-compat-<name>` for each of fifteen other editors, let a page
move to RTE in steps: see the [compat packages](/docs/rte/compat-packages/). To replace a form field, see
[Move a form to RTE](/docs/rte/migrate/). To try the editor, use the [playground](/kit/rte/playground/) or copy a
[starter](/docs/rte/starters/).

Open-source packages live under the `@rathkit` scope on npm. Premium RTE packages
use a separate scope and are delivered from a private registry.

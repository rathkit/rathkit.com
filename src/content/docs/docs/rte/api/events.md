---
title: "Events"
description: "What the editor reports, and the events the element sends, with the payload of each."
---

<!-- Written by scripts/rte-docs-pages.mjs from api/events.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

`ready` is the constructor returning, and the element's `rte-ready`; the rest are in the table. The same five are reported by every package, spelled the way its framework spells them (see [Events and options](https://github.com/rathkit/rte/blob/v0.8.0-beta.0/docs/EVENTS.md)).

| Event | Status | What it is | Declared as |
| --- | --- | --- | --- |
| `ready` | stable | The editor is built and usable. The payload is the editor. | `ready` |
| `change` | stable | Called with the document's HTML after an edit that altered it. | `change: (html: string) => void` |
| `focus` | stable | Called when the editor's own surface gains the keyboard focus. | `focus: (editor: Editor) => void` |
| `blur` | stable | Called when the editor's own surface loses the keyboard focus. | `blur: (editor: Editor) => void` |
| `selection` | stable | Called when the caret or selection moved or changed; typing moves it too. | `selection: (selection: Selection) => void` |

## Events of `<rte-editor>`

| Event | Status |
| --- | --- |
| `rte-blur` | stable |
| `rte-change` | stable |
| `rte-focus` | stable |
| `rte-open` | experimental |
| `rte-ready` | stable |
| `rte-selection` | stable |

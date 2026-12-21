---
title: "Recipes"
description: "Short pages that do one thing the way it is meant to be done, each with code that is run by a test."
---

<!-- Written by scripts/rte-docs-pages.mjs from recipes/README.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

Short pages that do one thing the way it is meant to be done, each with code that is run by a test. The code on a page is what the
test ran, so it does not go stale: a change that breaks a recipe fails the build until the recipe or the change is fixed.

| Recipe | You want to |
| --- | --- |
| [A plugin of your own](/docs/rte/recipes/custom-plugin/) | add a command, a key, a toolbar item or a repair |
| [A toolbar of your own](/docs/rte/recipes/custom-toolbar/) | choose what the toolbar shows, or draw it yourself |
| [Theming](/docs/rte/recipes/theming/) | match your brand, switch light and dark, check your colors |
| [An upload endpoint](/docs/rte/recipes/upload-endpoint/) | store the images people add, and send them from the editor |
| [A strict content security policy](/docs/rte/recipes/content-security-policy/) | run the editor on a page that allows no inline script |
| [Forms and validation](/docs/rte/recipes/forms-and-validation/) | put the editor in a form, require it, show your own message |
| [Server rendering](/docs/rte/recipes/server-rendering/) | show a stored document, or use the editor in Next.js, Nuxt, SvelteKit or Angular |
| [Accessibility notes](/docs/rte/recipes/accessibility/) | what the page around the editor has to do |
| [Saving and loading](/docs/rte/recipes/saving-and-loading/) | load a document, save it as it is edited, and cope with a failed save |

## How the code is checked

A fenced block marked `js run:<name>` is run with Node against the built packages, followed by checks of what it should have done
(`pnpm check:recipes`, `tools/check-recipes.mjs`). A block marked `js page:<name>` is run on a real page in Chromium, Firefox and WebKit
as part of the browser checks (`tools/browser-checks/recipes.mjs`), with the page's own markup and a stand-in for the server, and the
checks press the keys and click the buttons a person would. A block with no such mark is a fragment of one that is, or output. A block
that no check covers fails the test.

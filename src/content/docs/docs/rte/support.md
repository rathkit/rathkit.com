---
title: "Support, deprecation and versions"
description: "What the editor promises about versions, which releases get fixes, how a name is deprecated before it is removed, and how security fixes are made."
---

<!-- Written by scripts/rte-docs-pages.mjs from RELEASING.md at v0.8.0-beta.0. Do not edit: change it in the RTE repository and run the script again. -->

What is promised about versions once the editor is 1.0, and how the beta behaves until then. The words "stable" and "experimental" are the ones in the stability lists above; the sentence "a release" means a version tag.

**Versions.** From 1.0 the editor follows semantic versioning. All the packages are released together under one version, and the version number says what a release may do:

- A **patch** (1.2.3 to 1.2.4) fixes defects and nothing else. It does not add a name, remove or change a stable one, change a default, or raise the support window. It may change the HTML the editor writes only where that output was wrong (a character that was not escaped, markup that did not match the document), and the changelog says so. It may carry a security fix.
- A **minor** (1.2 to 1.3) adds: new names, new commands, new options, new plugins, and changes to what is experimental. It may deprecate a stable name. It may move the browser support window up by one major version of each browser, and the oldest Node version it tests, when that Node version has reached its end of life; the changelog of the release before says it will. It never removes or changes a stable name.
- A **major** (1.x to 2.0) is the only release that removes or changes a stable name, a stable plugin member or a default, and only for what a minor release deprecated at least six months before. The plugin API version (`PLUGIN_API_VERSION`) goes up in the same release when a stable plugin member changed.

Before 1.0 the rules of "Semantic versioning in 0.x" apply: a minor may break, a patch does not, and what is stable is announced the way the stability section says.

**What is supported.** One line of releases gets fixes at a time, and a second gets security fixes:

- The **latest minor of the current major** gets every fix: defects, security, and browser changes inside the support window.
- The **previous major** gets security fixes, and fixes for a defect that makes it unusable in a browser inside the support window, for twelve months after the release of the next major's `.0`. After that it gets nothing.
- Nothing older is supported, and a pre-release (alpha, beta, release candidate) is supported until the next pre-release or the stable release of its line is out. Before 1.0, only the latest release is supported.

A fix is made on `main` first, then taken to each supported line as a patch release of that line. A fix for a supported line is not held for the next minor.

**Deprecation.** A stable name, option, command or event is removed only after it was deprecated, and the deprecation is announced in every place a person could meet it:

1. The changelog of the release that deprecates it, under its own heading, with what to use instead and the release that removes it.
2. A doc comment `@deprecated` on the name, which editors show where it is used, and a line in the page that documents it.
3. A `deprecated` warning on the editor's `onWarning` channel, once when the editor is set up and never for the same use again, with a message that names the replacement (see `docs/ERRORS.md`). The thing keeps working.
4. The earliest removal is the next major, and not before six months after the release that deprecated it. Before 1.0 it is the minor after the deprecating one.

A deprecated name that is removed is a break and is listed in `tools/api-breaks.txt` the way any other is.

**Security fixes.** Reports go to the private channel in the [organization security policy](https://github.com/rathkit/.github/blob/main/SECURITY.md) (private vulnerability reporting on the repository) and are not discussed in the open until a fix is out. A fix is released as a patch of every supported line at once, with the changelog and a GitHub security advisory that names the versions affected and the version that fixes it. A fix that needs a behavior change, such as refusing an address scheme, is a patch, and it is described as a security fix rather than hidden in a list of changes. Releases keep the signatures and provenance described in `docs/VERIFY.md`, so a fixed release can be checked like any other.

**What does not change under these rules.** The supported browsers and Node versions are the ones in `docs/SUPPORT.md`, and what is checked there is checked on every change. A browser that leaves the support window stops being tested in a minor release, with a note one release before. The packages have no runtime dependencies, so a fix in one is not waiting on another project.

This is a section of [RELEASING.md](https://github.com/rathkit/rte/blob/v0.8.0-beta.0/docs/RELEASING.md), the release guide in the repository.

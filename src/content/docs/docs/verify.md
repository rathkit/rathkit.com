---
title: Verify a release
description: How to check that the RTE and Pack packages you install are the ones Rathkit released, with what they claim and nothing else.
---

Every claim on the [Security](/docs/security/) page about the packages can be checked
with commands you run yourself. Nothing here needs an account or a token. The steps below
are for RTE; [Pack](#pack) has its own section at the end.

## No dependencies, no install scripts

```sh
npm view @rathkit/rte-core@next dependencies
npm view @rathkit/rte-core@next scripts
```

The first prints nothing: the package has no `dependencies`. The second lists `test`,
`build` and `typecheck`, which are for people who work on the repository. None of
`preinstall`, `install`, `postinstall` or `prepare` is there, so installing a package runs
none of our code. In an empty project, `npm install --ignore-scripts @rathkit/rte-core@next`
adds only `@rathkit` packages, and `npm ls --all` shows nothing else.

## Provenance

```sh
npm audit signatures
```

Run it in a project that has installed the packages. It checks the registry signature of
every package and, for packages published from CI, the provenance statement that says which
repository, workflow and commit built them. The npm page of each package from
`0.1.0-alpha.3` through the beta also shows a provenance badge. `0.1.0-alpha.0` has none: it was published by
hand.

## The files on the release

Each [GitHub release](https://github.com/rathkit/rte/releases) carries the tarballs, a
`SHA256SUMS` file, a software bill of materials for each package, and a Sigstore signature
for `SHA256SUMS` made by the release workflow, with no key to manage. The release of `{{rte}}` has 58 files:
28 tarballs, 28 software bills of materials, `SHA256SUMS` and its signature bundle, so `sha256sum` checks 28 tarballs.

```sh
tag=v{{rte}}
gh release download "$tag" -R rathkit/rte
sha256sum --check --ignore-missing SHA256SUMS

cosign verify-blob SHA256SUMS \
  --bundle SHA256SUMS.sigstore.json \
  --certificate-identity-regexp "^https://github.com/rathkit/rte/\.github/workflows/release\.yml@refs/tags/${tag}$" \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

`sha256sum` should report every tarball as `OK`, and `cosign` should print `Verified OK`.
The identity says the signature came from the `release.yml` workflow of `rathkit/rte` on
that tag, and from nothing else.

## What npm serves is what was released

```sh
npm view @rathkit/rte-core@{{rte}} dist.shasum
sha1sum rathkit-rte-core-{{rte}}.tgz
```

The two values match. npm publishes the SHA-1 of the tarball; the release's `SHA256SUMS`,
which is signed, covers the same file.

## Software bill of materials

`rathkit-rte-core-{{rte}}.cdx.json` and its siblings are CycloneDX files. Each lists
the package and zero runtime components.

## Which versions

Use `0.1.0-alpha.3` or later, which includes the beta, `{{rte}}`. `0.1.0-alpha.0` was published by hand
and has no provenance. Neither does `@rathkit/rte-server@0.4.0-beta.1`, the first version of that package, which was
also published by hand. The sixteen `@rathkit/rte-compat-*` packages have provenance from `0.7.0-beta.2`; their first
version, `0.7.0-beta.1`, was published by hand and has none.
`0.1.0-alpha.1` and `0.1.0-alpha.2` exist only as GitHub pre-releases and were never on npm.

## Pack

Pack is eight packages: `@rathkit/pack` and one program package for each platform. The same
checks apply, with these commands.

### No dependencies, no install scripts

```sh
npm view @rathkit/pack@next dependencies
npm view @rathkit/pack@next scripts
npm view @rathkit/pack@next optionalDependencies
```

The first two print nothing. The third lists the seven platform packages, and your package
manager installs only the one that fits your machine. The same two checks on a platform
package, such as `@rathkit/pack-linux-x64-gnu@next`, also print nothing.

### Provenance

```sh
npm audit signatures
```

Run it in a project that has installed `@rathkit/pack`. Every package published from CI has
a provenance statement that says which repository, workflow and commit built it.

### The files on the release

Each [GitHub release](https://github.com/rathkit/pack/releases) carries one tarball per
platform, a `SHA256SUMS` file, a software bill of materials and a Sigstore signature for each
file, made by the release workflow.

```sh
tag=v{{pack}}
gh release download "$tag" -R rathkit/pack
sha256sum --check --ignore-missing SHA256SUMS

cosign verify-blob SHA256SUMS \
  --bundle SHA256SUMS.sigstore.json \
  --certificate-identity-regexp "^https://github.com/rathkit/pack/\.github/workflows/release\.yml@refs/tags/${tag}$" \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

`sha256sum` should report every tarball as `OK`, and `cosign` should print `Verified OK`.

### What npm serves is what was released

The program inside the npm package is the binary on the release. On Linux with x64 and
glibc:

```sh
tar -xzOf rathkit-pack-{{pack}}-linux-x64-gnu.tar.gz --wildcards '*/rkp' | sha256sum
sha256sum node_modules/@rathkit/pack-linux-x64-gnu/bin/rkp
```

The two values match, and the release's signed `SHA256SUMS` covers the tarball.

From `0.1.0-alpha.2`, the signed `SHA256SUMS` also lists the eight npm tarballs and the crate, so what a
registry serves can be compared with it directly. In a folder that has the release's `SHA256SUMS`:

```sh
npm pack @rathkit/pack@{{pack}}
curl -sL https://crates.io/api/v1/crates/rathkit-pack/{{pack}}/download -o rathkit-pack-{{pack}}.crate
sha256sum --check --ignore-missing SHA256SUMS
```

`sha256sum` reports `rathkit-pack-{{pack}}.tgz` and `rathkit-pack-{{pack}}.crate` as `OK`. The same check can be made
for the seven platform packages, with `npm pack @rathkit/pack-linux-x64-gnu@{{pack}}` and so on.

### Software bill of materials

```sh
node -e "console.log(require('./rathkit-pack-{{pack}}.sbom.cdx.json').components.length)"
```

This prints `0`: the SBOM lists no components.

### crates.io

The crate `rathkit-pack` has no dependencies either, and the source in it is the source of the
tag:

```sh
curl -s -A rathkit-verify https://crates.io/api/v1/crates/rathkit-pack/{{pack}}/dependencies
curl -sL https://crates.io/api/v1/crates/rathkit-pack/{{pack}}/download -o rathkit-pack.crate
tar -xzf rathkit-pack.crate
git clone --branch v{{pack}} https://github.com/rathkit/pack
diff -r pack/src rathkit-pack-{{pack}}/src
```

The first command prints `{"dependencies":[]}` and `diff` prints nothing. crates.io answers an API
call that sends no User-Agent with HTTP 403, so the first command sets one with `-A` (any name
will do); the download needs none. For a version published by the release workflow, crates.io also
records which workflow run and commit published it, in the `trustpub_data` field of the answer to
`curl -s -A rathkit-verify https://crates.io/api/v1/crates/rathkit-pack/{{pack}}`.

### Which versions

Use `0.1.0-alpha.1` or later. `0.1.0-alpha.0` was published by hand and has no provenance,
on npm and on crates.io. The [repository's guide](https://github.com/rathkit/pack/blob/main/docs/verifying.md)
covers the same checks in more detail.

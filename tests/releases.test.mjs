// Asks the npm registry, so that the site never advertises a version nobody can install.
// A registry that cannot be reached skips the test; a version it does not know fails it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const releases = JSON.parse(readFileSync('src/data/releases.json', 'utf8'));
const packages = { rte: '@rathkit/rte-core', pack: '@rathkit/pack', nx: '@rathkit/nx-plugin' };

for (const [key, entry] of Object.entries(releases)) {
  test(`every ${key} version in releases.json is on npm`, async (t) => {
    assert.ok(packages[key], `no npm package is listed for "${key}"`);
    let published;
    try {
      const reply = await fetch(`https://registry.npmjs.org/${packages[key]}`, {
        headers: { accept: 'application/vnd.npm.install-v1+json' },
        signal: AbortSignal.timeout(15000),
      });
      if (!reply.ok) return t.skip(`registry answered ${reply.status}`);
      published = Object.keys((await reply.json()).versions);
    } catch (error) {
      return t.skip(`registry not reachable: ${error.message}`);
    }
    for (const [field, found] of Object.entries(entry)) {
      if (field === 'sri') continue; // a hash, checked against the installed package in rte-extras.test.mjs
      assert.ok(published.includes(found), `${packages[key]} ${found} is not published`);
    }
  });
}

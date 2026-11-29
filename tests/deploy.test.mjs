import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('a deploy runs the checks and tests before the upload', () => {
  const yml = readFileSync('.github/workflows/deploy.yml', 'utf8');
  const upload = yml.indexOf('- name: Upload over FTPS');
  assert.ok(upload > 0);
  for (const command of ['run: pnpm build', 'run: pnpm check', 'run: pnpm test']) {
    const at = yml.indexOf(command);
    assert.ok(at > 0 && at < upload, command);
  }
});

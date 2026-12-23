import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../../../../tools/start.mjs', import.meta.url));

test('npm start names a sample only when asked, so starter/.env can choose it', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'sorus-start-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  // Stands in for npm and prints what it was asked to run.
  const npm = join(dir, 'npm.mjs');
  await writeFile(npm, 'console.log(JSON.stringify(process.argv.slice(2)));');
  const start = (...args: string[]) =>
    spawnSync(process.execPath, [script, ...args], { env: { ...process.env, npm_execpath: npm }, encoding: 'utf8' });

  for (const [args, expected] of [
    [[], []],
    [['--fixture', 'minimal-site'], ['--fixture', 'minimal-site']],
    [['momiji'], ['--sample', 'momiji']],
    [['momiji', '--fixture', 'minimal-site'], ['--sample', 'momiji', '--fixture', 'minimal-site']],
  ]) {
    const { status, stdout, stderr } = start(...args);
    assert.equal(status, 0, stderr);
    assert.deepEqual(JSON.parse(stdout.trim().split('\n').at(-1)!), ['run', 'dev', '--', '--open', ...expected]);
  }

  const unknown = start('nashi');
  assert.equal(unknown.status, 1);
  assert.equal(unknown.stdout, '');
  assert.match(unknown.stderr, /作例 "nashi" は見つかりませんでした/);
  assert.match(unknown.stderr, /kasumi/);
});

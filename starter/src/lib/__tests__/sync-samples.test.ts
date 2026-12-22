import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../../', import.meta.url));

// The script edits files next to itself, so run a copy and leave the kit untouched.
for (const [name, eol] of [['LF', '\n'], ['CRLF', '\r\n']]) {
  test(`sync:samples keeps ${name} line endings`, async (t) => {
    const kit = await mkdtemp(join(tmpdir(), 'sorus-sync-'));
    t.after(() => rm(kit, { recursive: true, force: true }));
    for (const file of ['starter/scripts/sync-samples.mjs', 'starter/src/lib/sorus-design.ts']) {
      await cp(join(root, file), join(kit, file));
    }
    await mkdir(join(kit, 'samples/my-site'), { recursive: true });
    await writeFile(join(kit, 'samples/my-site/sample.json'),
      JSON.stringify({ slug: 'my-site', name: 'My site', category: 'Test', summary: 'Test' }));
    const files = ['starter/package.json', 'starter/.env.example', '.env.example'];
    for (const file of files) {
      const source = await readFile(join(root, file), 'utf8');
      await writeFile(join(kit, file), source.replace(/\r?\n/g, eol));
    }

    const sync = spawnSync(process.execPath, [join(kit, 'starter/scripts/sync-samples.mjs')], { encoding: 'utf8' });
    assert.equal(sync.status, 0, sync.stderr);
    for (const file of files) {
      const updated = await readFile(join(kit, file), 'utf8');
      assert.match(updated, /my-site/, file);
      assert.deepEqual([...new Set(updated.match(/\r?\n/g))], [eol], file);
    }
  });
}

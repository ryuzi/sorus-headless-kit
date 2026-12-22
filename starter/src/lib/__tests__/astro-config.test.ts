import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const env = {
  ...process.env,
  // Process variables take precedence over a developer's local .env file.
  SORUS_DATA_URL: '',
  SORUS_USE_FIXTURES: '',
  SORUS_FIXTURE_SET: 'minimal-site',
  SORUS_SAMPLE: 'shosai',
  ASTRO_TELEMETRY_DISABLED: '1',
};

test('astro build stops with setup instructions unless a data source is chosen', async (t) => {
  const outDir = await mkdtemp(join(tmpdir(), 'sorus-build-'));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  const build = spawnSync(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build', '--outDir', outDir], {
    cwd: root, env, encoding: 'utf8', timeout: 120_000,
  });
  assert.ifError(build.error);
  assert.notEqual(build.status, 0);
  const output = build.stdout + build.stderr;
  assert.match(output, /公開する内容の取得先がないため、ビルドを中止しました/);
  assert.match(output, /SORUS_DATA_URL=https:\/\//);
  assert.match(output, /SORUS_USE_FIXTURES=1/);
  assert.match(output, /starter\/\.env/);
});

test('astro dev logs the selected data source and applies SORUS_SAMPLE', () => {
  const start = `
    import { dev } from 'astro';
    const server = await dev({ server: { host: '127.0.0.1', port: 0, open: false } });
    try {
      if (!process.env.SORUS_DATA_URL) {
        const response = await fetch('http://127.0.0.1:' + server.address.port + '/preview');
        if (!response.ok) throw new Error('Fixture preview returned HTTP ' + response.status);
        console.log((await response.text()).match(/<html[^>]*>/)?.[0]);
      }
    } finally {
      await server.stop();
    }
  `;
  for (const [dataUrl, dataSource] of [
    ['', 'サンプル（fixtures/minimal-site）'],
    ['https://data.example.test/published', 'https://data.example.test/published'],
    ['https://alice:hunter2@example.invalid/?token=tok123', 'https://example.invalid/'],
    ['https:/alice:hunter2@example.invalid/', 'https://https/…/'],
  ]) {
    const dev = spawnSync(process.execPath, ['--input-type=module', '--eval', start], {
      cwd: root, env: { ...env, SORUS_DATA_URL: dataUrl }, encoding: 'utf8', timeout: 60_000,
    });
    assert.ifError(dev.error);
    assert.equal(dev.status, 0, dev.stdout + dev.stderr);
    assert.ok(dev.stdout.includes(`データ元: ${dataSource}`), dev.stdout);
    assert.doesNotMatch(dev.stdout + dev.stderr, /alice|hunter2|tok123/);
    if (!dataUrl) assert.match(dev.stdout, /<html[^>]*data-design="shosai"/);
  }
});

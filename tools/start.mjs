import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

function npm(...args) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd: new URL('../starter/', import.meta.url),
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (!existsSync(new URL('../starter/node_modules/', import.meta.url))) npm('ci');
npm('run', 'dev:kasumi', '--', '--open');

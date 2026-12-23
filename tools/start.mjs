import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { getDesignPreset, SAMPLE_SLUGS } from '../starter/src/lib/sorus-design.ts';

function npm(...args) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd: new URL('../starter/', import.meta.url),
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const flags = process.argv.slice(2);
const name = flags[0]?.startsWith('-') ? undefined : flags.shift();
// Without a name, starter/.env chooses the sample.
if (name) {
  try {
    flags.unshift('--sample', getDesignPreset(name));
  } catch {
    console.error(`作例 ${JSON.stringify(name)} は見つかりませんでした。`);
    console.error(`選べる作例は ${SAMPLE_SLUGS.join('、')} です。`);
    console.error('一覧から名前を選び、npm start momiji のように実行してください。');
    process.exit(1);
  }
}

if (!existsSync(new URL('../starter/node_modules/', import.meta.url))) npm('ci');
npm('run', 'dev', '--', '--open', ...flags);

import { spawn } from 'node:child_process';
import { constants } from 'node:os';
import { fileURLToPath } from 'node:url';
import { getDesignPreset } from '../src/lib/sorus-design.ts';

const env = { ...process.env };
const args = process.argv.slice(2);
let sample = args[0] && !args[0].startsWith('-') ? args.shift() : undefined;
const flags = [];
while (args.length) {
  const arg = args.shift();
  const option = /^--(sample|design|fixture)(?:=(.*))?$/.exec(arg);
  if (!option) {
    flags.push(arg);
    continue;
  }
  const value = option[2] ?? args.shift();
  if (!value?.trim() || value.startsWith('-')) {
    console.error(arg + ' requires a value');
    process.exit(1);
  }
  if (option[1] === 'fixture') {
    Object.assign(env, { SORUS_USE_FIXTURES: '1', SORUS_FIXTURE_SET: value });
  } else sample = value;
}
try {
  if (sample !== undefined) env.SORUS_SAMPLE = getDesignPreset(sample);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
if (!flags.includes('--ignore-lock') && !flags.includes('--force')) flags.push('--force');

const cwd = new URL('../', import.meta.url);
const bin = fileURLToPath(new URL('node_modules/astro/bin/astro.mjs', cwd));
const astro = spawn(process.execPath, [bin, 'dev', ...flags], { cwd, env, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => astro.kill(signal));
astro.on('exit', (code, signal) => { process.exitCode = code ?? (128 + constants.signals[signal]); });

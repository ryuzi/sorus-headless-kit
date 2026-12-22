import { spawn } from 'node:child_process';
import { constants } from 'node:os';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  options: {
    sample: { type: 'string' },
    design: { type: 'string' },
    fixture: { type: 'string' },
    help: { type: 'boolean' },
  },
  allowPositionals: true,
});
if (values.help) {
  console.log('Usage: node scripts/dev-preset.mjs [--sample slug | --design slug | slug] [--fixture fixture]');
  process.exit(0);
}

const env = { ...process.env };
const sample = values.sample ?? values.design ?? positionals[0];
if (sample !== undefined) env.SORUS_SAMPLE = sample;
if (values.fixture !== undefined) Object.assign(env, { SORUS_USE_FIXTURES: '1', SORUS_FIXTURE_SET: values.fixture });

const cwd = new URL('../', import.meta.url);
const bin = fileURLToPath(new URL('node_modules/astro/bin/astro.mjs', cwd));
const astro = spawn(process.execPath, [bin, 'dev'], { cwd, env, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => astro.kill(signal));
astro.on('exit', (code, signal) => { process.exitCode = code ?? (128 + constants.signals[signal]); });

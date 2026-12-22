import { readFileSync, writeFileSync } from 'node:fs';
import { SAMPLE_SLUGS } from '../src/lib/sorus-design.ts';

const file = new URL('../package.json', import.meta.url);
const source = readFileSync(file, 'utf8');
const eol = source.includes('\r\n') ? '\r\n' : '\n';
const pkg = JSON.parse(source);
const { dev, ...scripts } = pkg.scripts;
for (const [key, command] of Object.entries(scripts)) {
  if (command.startsWith(dev + ' --sample ')) delete scripts[key];
}
const aliases = Object.fromEntries(SAMPLE_SLUGS.map(slug => ['dev:' + slug, dev + ' --sample ' + slug]));
for (const key of Object.keys(aliases)) {
  if (key in scripts) throw new Error('Existing script: ' + key);
}
pkg.scripts = { dev, ...aliases, ...scripts };
const updated = JSON.stringify(pkg, null, 2).replaceAll('\n', eol) + eol;
if (updated !== source) writeFileSync(file, updated);

for (const path of ['../.env.example', '../../.env.example']) {
  const env = new URL(path, import.meta.url);
  const comment = '# Select ' + SAMPLE_SLUGS.join(', ') + ' (default: kasumi).';
  writeFileSync(env, readFileSync(env, 'utf8').replace(/^# Select .*\(default.*$/m, comment));
}

import { readFileSync, writeFileSync } from 'node:fs';
import { SAMPLE_SLUGS } from '../src/lib/sorus-design.ts';

const file = new URL('../package.json', import.meta.url);
const pkg = JSON.parse(readFileSync(file, 'utf8'));
const { dev, ...scripts } = pkg.scripts;
for (const [key, command] of Object.entries(scripts)) {
  if (command.startsWith(dev + ' --sample ')) delete scripts[key];
}
const aliases = Object.fromEntries(SAMPLE_SLUGS.map(slug => ['dev:' + slug, dev + ' --sample ' + slug]));
for (const key of Object.keys(aliases)) {
  if (key in scripts) throw new Error('Existing script: ' + key);
}
pkg.scripts = { dev, ...aliases, ...scripts };
writeFileSync(file, JSON.stringify(pkg, null, 2) + '\n');

for (const path of ['../.env.example', '../../.env.example']) {
  const env = new URL(path, import.meta.url);
  const comment = '# Select ' + SAMPLE_SLUGS.join(', ') + ' (default: kasumi).';
  writeFileSync(env, readFileSync(env, 'utf8').replace(/^# Select .*\(default.*$/m, comment));
}

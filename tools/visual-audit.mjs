import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDesignPreset, SAMPLE_SLUGS } from '../starter/src/lib/sorus-design.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const starter = join(root, 'starter');
const catalog = join(root, 'samples');
const fixtures = ['sample-site', 'minimal-site'];
const minimumContrast = 4.5;
const pairs = [
  ['--text', '--canvas'],
  ['--text', '--surface'],
  ['--muted', '--canvas'],
  ['--muted', '--surface'],
  ['--accent', '--canvas'],
  ['--accent', '--surface'],
  ['--on-accent', '--accent'],
];
const tokens = new Set(pairs.flat());

function discoverSamples() {
  const samples = new Map();
  for (const entry of readdirSync(catalog, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const directory = join(catalog, entry.name);
    const manifest = join(directory, 'sample.json');
    if (!statSync(manifest, { throwIfNoEntry: false })) continue;

    const label = `samples/${entry.name}/sample.json`;
    const sample = JSON.parse(readFileSync(manifest, 'utf8'));
    if (!sample || !SAMPLE_SLUGS.includes(sample.slug) || sample.slug !== entry.name) {
      throw new Error(`${label}: slug must match its directory and be registered in sorus-design.ts`);
    }
    for (const field of ['name', 'category', 'summary', 'fontsUrl']) {
      if (typeof sample[field] !== 'string' || !sample[field].trim()) {
        throw new Error(`${label}: ${field} must be a non-empty string`);
      }
    }
    const fonts = URL.parse(sample.fontsUrl);
    if (fonts?.origin !== 'https://fonts.googleapis.com' || fonts.pathname !== '/css2' ||
      fonts.username || fonts.password || fonts.hash || !fonts.searchParams.getAll('family').some((family) => family.trim())) {
      throw new Error(`${label}: fontsUrl must point to a Google Fonts CSS2 stylesheet with a font family`);
    }
    samples.set(sample.slug, join(directory, 'style.css'));
  }
  for (const slug of SAMPLE_SLUGS) {
    if (!samples.has(slug)) throw new Error(`Missing samples/${slug}/sample.json for a registered sample`);
  }
  return samples;
}

const cssTokens = /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\\[\s\S]|[\[\](){},;]|\b(?:and|or)\b/gi;

function* topLevelTokens(source) {
  let depth = 0;
  for (const match of source.matchAll(cssTokens)) {
    const [token] = match;
    if (token === '(' || token === '[') depth++;
    else if (token === ')' || token === ']') depth--;
    else if (depth === 0) yield match;
  }
}

function splitTopLevel(source, separator) {
  const parts = [];
  let start = 0;
  for (const match of topLevelTokens(source)) {
    const [token] = match;
    const { index } = match;
    if (token.toLowerCase() !== separator) continue;
    const surroundedBySpace = /\s/.test(source[index - 1] ?? '') && /\s/.test(source[index + token.length] ?? '');
    if (separator !== ',' && !surroundedBySpace) continue;
    parts.push(source.slice(start, index).trim());
    start = index + token.length;
  }
  parts.push(source.slice(start).trim());
  return parts;
}

// Follow the scope of each rule without treating strings, comments or function arguments as delimiters.
function parseCss(source) {
  const css = source.replace(cssTokens, (token) => token.startsWith('/*') ? token.replace(/[^\r\n]/g, ' ') : token);
  const items = [];
  const stack = [items];
  let start = 0;
  let line = 1;
  for (const match of topLevelTokens(css)) {
    const [token] = match;
    const { index } = match;
    if (token !== '{' && token !== '}' && token !== ';') continue;
    const segment = css.slice(start, index);
    const head = segment.trim();
    line += segment.match(/^\s*/)[0].split('\n').length - 1;
    const item = { head, line };
    if (head) stack.at(-1).push(item);
    if (token === '{') {
      item.children = [];
      stack.push(item.children);
    } else if (token === '}') {
      if (stack.length === 1) throw new Error(`Unmatched } on line ${line}`);
      stack.pop();
    }
    line += segment.trimStart().split('\n').length - 1;
    start = index + 1;
  }
  if (stack.length !== 1) throw new Error('Unclosed CSS block');
  const tail = css.slice(start).trim();
  if (tail) items.push({ head: tail, line });
  return items;
}

// A conditional guard must require the feature on every alternative path.
function requiresFeature(condition, feature) {
  const queries = splitTopLevel(condition, ',');
  if (queries.length > 1) return queries.every((query) => requiresFeature(query, feature));
  const alternatives = splitTopLevel(condition, 'or');
  if (alternatives.length > 1) return alternatives.every((part) => requiresFeature(part, feature));
  if (/^not\b/i.test(condition.trim())) return false;
  const clauses = splitTopLevel(condition, 'and');
  if (clauses.length > 1) return clauses.some((clause) => requiresFeature(clause, feature));
  const wrapped = /^\(([\s\S]*)\)$/.exec(condition.trim());
  return Boolean(wrapped && (feature.test(wrapped[1].trim()) || requiresFeature(wrapped[1], feature)));
}

function isPaletteSelector(selector, preset, context) {
  return splitTopLevel(selector, ',').some((part) => {
    if (context.inRule && !(context.palette && part.startsWith('&'))) return false;
    const compound = part.replace(/^&/, '');
    if (!compound) return context.palette;
    const design = /\[\s*data-design\s*=\s*(?:"([\w-]+)"|'([\w-]+)'|([\w-]+))\s*\]/i.exec(compound);
    if (!design) return /^(?:html)?:root$/i.test(compound);
    return (design[1] ?? design[2] ?? design[3]) === preset && /^(?:html|:root)?$/i.test(compound.replace(design[0], ''));
  });
}

const number = '[+-]?(?:\\d*\\.\\d+|\\d+)(?:e[+-]?\\d+)?';
const oklch = new RegExp(`^oklch\\(\\s*(${number})(%)?\\s+(${number})(%)?\\s+(${number})(deg|grad|rad|turn)?\\s*\\)$`, 'i');
const turnLengths = { deg: 360, grad: 400, rad: 2 * Math.PI, turn: 1 };
const important = /\s*!\s*important\s*$/i;

function linearSrgb(color) {
  if (/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(color)) {
    let hex = color.slice(1);
    if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
    return hex.match(/../g).map((channel) => {
      const value = Number.parseInt(channel, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
  }

  const match = oklch.exec(color);
  if (!match) throw new Error(`Expected an opaque #RGB, #RRGGBB or oklch() color, received ${color}`);
  const [, lightness, lightnessPercent, chroma, chromaPercent, hue, unit = 'deg'] = match;
  if (![lightness, chroma, hue].every((component) => Number.isFinite(Number(component)))) {
    throw new Error(`Non-finite oklch() component in ${color}`);
  }
  const l = Number(lightness) / (lightnessPercent ? 100 : 1);
  const c = Math.max(0, Number(chroma)) * (chromaPercent ? 0.004 : 1);
  const fullTurn = turnLengths[unit.toLowerCase()];
  const radians = (Number(hue) % fullTurn) / fullTurn * (2 * Math.PI);
  const a = c * Math.cos(radians);
  const b = c * Math.sin(radians);

  if (l <= 0) return [0, 0, 0];
  if (l >= 1) return [1, 1, 1];
  // CSS Color 4 OKLab → XYZ D65 → linear sRGB, combining the last two matrices.
  // Clip out-of-gamut channels for this sRGB audit.
  const long = (l + 0.3963377773761749 * a + 0.2158037573099136 * b) ** 3;
  const medium = (l - 0.1055613458156586 * a - 0.0638541728258133 * b) ** 3;
  const short = (l - 0.0894841775298119 * a - 1.2914855480194092 * b) ** 3;
  const channels = [
    +4.076741636075958 * long - 3.307711539258062 * medium + 0.230969903182104 * short,
    -1.268437973285032 * long + 2.609757349287689 * medium - 0.341319376002657 * short,
    -0.004196076138676 * long - 0.703418617935936 * medium + 1.707614694074612 * short,
  ];
  if (!channels.every(Number.isFinite)) throw new Error(`Cannot convert ${color} to sRGB`);
  return channels.map((channel) => Math.max(0, Math.min(1, channel)));
}

function luminance(color) {
  const [red, green, blue] = linearSrgb(color);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(one, two) {
  return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
}

function auditContrast(file, mode, palette, issues) {
  const colors = new Map();
  for (const token of tokens) {
    const value = palette.get(token);
    if (value === undefined) {
      issues.push(`${file} [${mode}] Missing ${token}`);
      continue;
    }
    try {
      colors.set(token, luminance(value));
    } catch (error) {
      issues.push(`${file} [${mode}] ${token}: ${error.message}`);
    }
  }
  for (const [foreground, background] of pairs) {
    if (!colors.has(foreground) || !colors.has(background)) continue;
    const ratio = contrast(colors.get(foreground), colors.get(background));
    if (ratio < minimumContrast) {
      issues.push(`${file} [${mode}] ${foreground} on ${background}: ${ratio.toPrecision(8)}:1 (requires ${minimumContrast}:1)`);
    }
  }
}

function auditStylesheet(source, file, preset) {
  const issues = [];
  const light = new Map();
  const dark = new Map();
  const layers = new Set();
  let hasDarkTokens = false;

  function visit(items, context) {
    for (const { head, line, children } of items) {
      const location = `${file}:${line}`;
      const atRule = /^@([a-z-]+)\b\s*([\s\S]*)$/i.exec(head);
      const rule = atRule?.[1].toLowerCase();
      const condition = atRule?.[2];
      if (rule === 'view-transition' && !context.motion) {
        issues.push(`${location} @view-transition requires @media (prefers-reduced-motion: no-preference)`);
      }
      if (children) {
        if (rule === 'layer') layers.add(condition);
        if (!context.layered && (!rule || /^(?:-[a-z]+-)?keyframes$/.test(rule))) {
          issues.push(`${location} ${head} must be inside @layer`);
        }
        const media = rule === 'media' ? condition : '';
        const supports = rule === 'supports' ? condition : '';
        visit(children, {
          layered: Boolean(context.layered || rule === 'layer'),
          propertyRegistration: context.topLevel && rule === 'property',
          inRule: atRule ? context.inRule : true,
          palette: atRule ? context.palette : Boolean(preset && isPaletteSelector(head, preset, context)),
          darkOnly: context.darkOnly || requiresFeature(media, /^prefers-color-scheme\s*:\s*dark$/i),
          lightOnly: context.lightOnly || requiresFeature(media, /^prefers-color-scheme\s*:\s*light$/i),
          motion: context.motion || requiresFeature(media, /^prefers-reduced-motion\s*:\s*no-preference$/i),
          timeline: context.timeline || requiresFeature(supports, /^animation-timeline\s*:\s*\S/i),
        });
        continue;
      }

      const declaration = /^([\w-]+)\s*:\s*([\s\S]*)$/.exec(head);
      if (!declaration) continue;
      const [, name, rawValue] = declaration;
      const value = rawValue.replace(important, '').trim();
      const property = name.toLowerCase();
      const registrationDescriptor = context.propertyRegistration && /^(syntax|inherits|initial-value)$/.test(property);
      if (!context.layered && !registrationDescriptor) issues.push(`${location} ${name} must be inside @layer`);
      if (property === 'animation-timeline' && !(context.motion && context.timeline)) {
        issues.push(`${location} animation-timeline requires both @supports (animation-timeline: …) and @media (prefers-reduced-motion: no-preference)`);
      }
      if (context.palette && tokens.has(name)) {
        if (!context.darkOnly) light.set(name, value);
        if (!context.lightOnly) dark.set(name, value);
        if (context.darkOnly && !context.lightOnly) hasDarkTokens = true;
      }
    }
  }

  visit(parseCss(source), { topLevel: true });
  if (preset) {
    for (const layer of ['tokens', 'design']) {
      if (!layers.has(layer)) issues.push(`${file} Missing @layer ${layer} block`);
    }
    if (!hasDarkTokens) issues.push(`${file} [dark] Missing palette overrides in @media (prefers-color-scheme: dark)`);
    auditContrast(file, 'light', light, issues);
    auditContrast(file, 'dark', dark, issues);
  }
  return issues;
}

function auditCss(samples, selected) {
  const src = join(starter, 'src');
  const styles = join(src, 'styles');
  const designs = new Map(selected.map((slug) => [samples.get(slug), slug]));
  const files = new Set([join(styles, 'motion.css')]);
  for (const file of designs.keys()) files.add(file);
  for (const entry of readdirSync(src, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.css')) continue;
    const file = join(entry.parentPath, entry.name);
    files.add(file);
  }

  const issues = [];
  for (const file of [...files].sort()) {
    const label = relative(root, file).split(sep).join('/');
    try {
      issues.push(...auditStylesheet(readFileSync(file, 'utf8'), label, designs.get(file)));
    } catch (error) {
      issues.push(`${label} ${error.code === 'ENOENT' ? 'Required CSS file is missing' : error.message}`);
    }
  }
  return issues;
}

const schemes = {
  kasumi: 'dark', kuro: 'dark', 'tech-docs': 'dark',
  kenchiku: 'light', garou: 'light', shinbun: 'light', shosai: 'light',
};

async function capture(preset) {
  const require = createRequire(join(starter, 'package.json'));
  const { chromium } = require('playwright-core');
  const sharp = require('sharp');
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 960, height: 768 }, colorScheme: schemes[preset],
    });
    // Serve only files from this build, without taking a port.
    const dist = join(starter, 'dist');
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== 'http://gallery.test') return route.abort();
      const path = join(dist, decodeURIComponent(url.pathname), url.pathname.endsWith('/') ? 'index.html' : '');
      if (relative(dist, path).startsWith('..') || !statSync(path, { throwIfNoEntry: false })?.isFile()) return route.abort();
      await route.fulfill({ path });
    });
    for (const [name, path] of [['front', '/'], ['list', '/articles/']]) {
      await page.goto('http://gallery.test' + path);
      if (name === 'front' && preset !== 'kasumi') {
        const focus = {
          shinbun: '.section-heading + .card-grid',
          kuro: '.section-heading + .card-grid',
          garou: '.gallery',
        }[preset] ?? '.card-grid';
        await page.locator(focus).first().evaluate(el =>
          window.scrollTo({ top: el.getBoundingClientRect().top - 115, behavior: 'instant' }));
      }
      await page.waitForTimeout(1800);
      const file = join(catalog, preset, 'preview-' + name + '.webp');
      await sharp(await page.screenshot()).webp({ quality: 88 }).toFile(file);
      if (preset === 'kasumi' && name === 'front') {
        const frames = [];
        for (let i = 0; i < 48; i++) {
          await page.evaluate(time => {
            for (const animation of document.getAnimations()) {
              animation.pause();
              animation.currentTime = time;
            }
          }, 2000 + i * 125);
          frames.push(await sharp(await page.screenshot()).resize(600).png().toBuffer());
        }
        await sharp(frames, { join: { animated: true } })
          .webp({ delay: 125, loop: 0, quality: 82 })
          .toFile(join(catalog, preset, 'preview-motion.webp'));
      }
    }
  } finally {
    await browser.close();
  }
}

async function auditBuilds(selected, previews) {
  const issues = [];
  const index = join(starter, 'dist', 'index.html');
  const indexStats = () => statSync(index, { bigint: true, throwIfNoEntry: false });
  for (const preset of selected) {
    for (const fixture of fixtures) {
      const label = `${preset} / ${fixture}`;
      console.log(`Build ${label}`);
      const before = indexStats();
      const result = spawnSync('npm run build', {
        cwd: starter,
        env: { ...process.env, SORUS_USE_FIXTURES: '1', SORUS_FIXTURE_SET: fixture, SORUS_SAMPLE: preset },
        shell: true,
        stdio: 'inherit',
      });
      if (result.status !== 0) {
        issues.push(`${label} npm run build failed (${result.error?.message ?? result.signal ?? `exit ${result.status}`})`);
        continue;
      }

      const after = indexStats();
      if (!after?.isFile() || (after.ino === before?.ino && after.ctimeNs === before.ctimeNs)) {
        issues.push(`${label} Build did not write starter/dist/index.html`);
        continue;
      }
      const html = readFileSync(index, 'utf8');
      const attribute = /<html\b[^>]*?\sdata-design\s*=\s*(["'])([^"']*)\1/i.exec(html);
      if (previews && fixture === 'sample-site') await capture(preset);
      if (attribute?.[2] !== preset) {
        issues.push(`${label} starter/dist/index.html is missing data-design="${preset}" on <html>`);
      }
    }
  }
  return issues;
}

function selfTest() {
  function check(condition, message) {
    if (!condition) throw new Error(`Self-test failed: ${message}`);
  }
  function near(actual, expected, message) {
    check(Math.abs(actual - expected) < 1e-7, `${message} (${actual} vs ${expected})`);
  }

  near(luminance('#fff'), 1, 'white');
  near(luminance('#123'), 0.0150224194, 'short hex expansion');
  near(luminance('#808080'), 0.2158605001, 'sRGB transfer function');
  near(luminance('oklch(50% 0 0)'), 0.125, 'neutral OKLCH');
  near(luminance('oklch(0.6279553639 0.2576833038 29.23388028deg)'), 0.2126, 'OKLCH approximation of sRGB red');
  const blue = luminance('oklch(0.5 0.15 240)');
  near(blue, 0.1342013943, 'out-of-gamut OKLCH clipped to sRGB');
  near(luminance('oklch(50% 0.15 240deg)'), blue, 'OKLCH percent lightness and deg hue');
  near(luminance(`oklch(0.5 0.15 ${4 * Math.PI / 3}rad)`), blue, 'OKLCH rad hue');
  near(luminance('oklch(0.5 0.15 0.666666666666667turn)'), blue, 'OKLCH turn hue');
  near(contrast(luminance('#000'), luminance('#fff')), 21, 'black on white');
  check(contrast(luminance('#767676'), 1) >= minimumContrast, '#767676 on white passes AA');
  check(contrast(luminance('#777777'), 1) < minimumContrast, '#777777 on white fails AA');

  const file = 'synthetic.css';
  const registration = "@property --angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }";
  check(auditStylesheet(registration, file).length === 0, 'top-level custom property registration');
  const unlayered = auditStylesheet(`${registration} .bad { color: red; }`, file);
  check(unlayered.length === 2 && unlayered.every((issue) => issue.endsWith('must be inside @layer')), 'unlayered style rule and declaration after registration');
  const invalidDescriptor = auditStylesheet(registration.replace('inherits: false;', 'color: red;'), file);
  check(invalidDescriptor.length === 1 && invalidDescriptor[0].endsWith('color must be inside @layer'), 'only registration descriptors are exempt');

  const palette = `
    @charset "UTF-8";
    @import "other.css" layer(base);
    @layer base, tokens, design, motion;
    @layer tokens {
      :root {
        &[data-design="kenchiku"] {
          --canvas: #fff;
          --surface: #ffffff;
          --text: oklch(0.2 0 0);
          --muted: #767676;
          --accent: #123;
          --on-accent: #fff;
          .component { --text: #fff; }
          @media (prefers-color-scheme: dark) {
            --canvas: #000;
            --surface: #000;
            --text: #fff;
            --muted: #aaa;
            --accent: oklch(90% 0 0);
            --on-accent: #000;
          }
        }
      }
    }
    @layer design {
      [data-design="kenchiku"] .example { color: var(--text); }
    }
    @layer motion {
      @media screen and (prefers-reduced-motion: no-preference) {
        @view-transition { navigation: auto }
        @supports ((animation-timeline: view()) and (animation-range: entry)) {
          .example { animation-timeline: view(block); animation-range: entry 0% entry 45%; }
        }
      }
      /* @view-transition { navigation: auto; } */
      .example { content: "}; animation-timeline: scroll(); /*"; }
    }
  `;
  check(auditStylesheet(palette, file, 'kenchiku').length === 0, 'nested light/dark palettes and guarded motion');
  check(auditStylesheet(palette.replace('@layer design {', '@layer extra {'), file, 'kenchiku')
    .some((issue) => issue.endsWith('Missing @layer design block')), 'required sample layers');
  const lowContrast = auditStylesheet(palette.replace('#aaa', '#111'), file, 'kenchiku');
  check(lowContrast.length === 2 && lowContrast.every((issue) => issue.includes('[dark] --muted on')), 'dark contrast diagnostics');
  const accentContrast = auditStylesheet(palette
    .replace('--surface: #ffffff', '--surface: #f5f5f5')
    .replace('--muted: #767676', '--muted: #123')
    .replace('--accent: #123', '--accent: #767676')
    .replace('--surface: #000', '--surface: #111')
    .replace('--accent: oklch(90% 0 0)', '--accent: #767676'), file, 'kenchiku');
  check(accentContrast.length === 2 && ['light', 'dark'].every((mode) =>
    accentContrast.some((issue) => issue.includes(`[${mode}] --accent on --surface`))), 'accent contrast on light and dark surfaces');

  const layerViolations = auditStylesheet(`
    @layer base { .layered { color: red } }
    .unlayered {}
    @media (width > 0px) { .nested-unlayered {} }
    @keyframes unlayered {}
    color: red;
  `, file);
  check(layerViolations.length === 4 &&
    layerViolations.every((issue) => issue.endsWith('must be inside @layer')), 'unlayered rules, keyframes and declarations');

  const violations = auditStylesheet(`
    @layer motion {
      @media (prefers-reduced-motion: no-preference), screen {
        @view-transition { navigation: auto }
      }
      @supports (animation-timeline: scroll()) {
        .missing-motion { animation-timeline: scroll() }
      }
      @media (prefers-reduced-motion: no-preference) {
        @supports (display: grid) or (animation-timeline: scroll()) {
          .missing-support { animation-timeline: scroll() }
        }
      }
    }
  `, file);
  check(violations.length === 3, 'motion and feature support violations');
  check(violations[0].startsWith(`${file}:4 @view-transition`), 'motion diagnostic has the opening line');
  check(violations.filter((issue) => issue.includes('animation-timeline requires')).length === 2, 'both timeline guards are required');
  const reducedMotion = `
    @layer motion {
      @media (prefers-reduced-motion: reduce) {
        *, *::before { animation-duration: 0.01ms !important; }
      }
    }
  `;
  check(auditStylesheet(reducedMotion, file).length === 0, 'near-zero animation-duration is allowed');
  console.log('PASS visual audit self-test');
}

async function main(args) {
  const options = new Set();
  let filter;
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === '--sample' || arg === '--preset') {
      const value = args[++index];
      if (!value?.trim() || value.startsWith('-')) throw new Error(`${arg} requires one of: ${SAMPLE_SLUGS.join(', ')}`);
      filter = getDesignPreset(value);
    } else if (['--previews', '--help', '--css-only', '--self-test'].includes(arg)) {
      options.add(arg);
    } else {
      throw new Error(`Unknown option ${arg}. See --help.`);
    }
  }
  if (options.has('--help')) {
    console.log(`Usage: node tools/visual-audit.mjs [--css-only] [--sample <slug> | --preset <slug>]
  --previews       Refresh the gallery (see README.md)
  --css-only       Check CSS contrast and motion without building
  --sample <slug>  Check one sample (${SAMPLE_SLUGS.join(', ')})
  --preset <slug>  Alias for --sample
  --self-test      Run synthetic CSS and color conversion checks
  --help           Show this message`);
    return;
  }
  if (options.has('--self-test')) {
    selfTest();
    return;
  }

  const samples = discoverSamples();
  const selected = filter ? [filter] : [...samples.keys()];
  const issues = auditCss(samples, selected);
  if (!options.has('--css-only')) issues.push(...await auditBuilds(selected, options.has('--previews')));
  if (issues.length) {
    for (const issue of issues) console.error(issue);
    process.exitCode = 1;
  } else {
    console.log(`PASS visual audit (${selected.join(', ')}${options.has('--css-only') ? '; CSS only' : ''})`);
  }
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

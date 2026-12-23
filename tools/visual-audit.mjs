import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, globSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDesignMeta, getDesignPreset, SAMPLE_SLUGS } from '../starter/src/lib/sorus-design.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const starter = join(root, 'starter');
const catalog = join(root, 'samples');
const fixtures = ['sample-site', 'minimal-site'];
// Light and dark screens take turns in the README banner. Samples not named here follow at the end.
const bannerOrder = ['kasumi', 'kuro', 'momiji', 'tech-docs', 'kenchiku', 'shosai', 'yunagi', 'shinbun', 'garou'];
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
const require = createRequire(join(starter, 'package.json'));
const { chromium } = require('playwright-core');
const selectors = require('postcss-selector-parser');

function checkScope(selector, preset) {
  return selectors().astSync(selector).nodes.every(branch => {
    const first = branch.nodes[0];
    return first.type === 'attribute' && first.attribute === 'data-design' &&
      first.operator === '=' && first.value === preset && !first.insensitive;
  });
}

// Inspect the browser's parsed rules, including branches inactive at this viewport.
function inspectRules({ source, sample }) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(source);
  const issues = [];
  const scopes = [];
  const layers = new Set();
  function visit(rules, layer, motion = false, timeline = false, scoped = false) {
    for (const rule of rules) {
      if (rule instanceof CSSLayerBlockRule) {
        layers.add(rule.name);
        visit(rule.cssRules, rule.name, motion, timeline, scoped);
        continue;
      }
      if (rule instanceof CSSPropertyRule) continue;
      if (!layer && (rule.style || rule instanceof CSSKeyframesRule)) {
        issues.push('outside @layer: ' + rule.cssText.slice(0, 60));
      }
      if (sample && !scoped && rule instanceof CSSStyleRule) scopes.push(rule.selectorText);
      if (rule instanceof CSSViewTransitionRule && !motion) issues.push('unguarded @view-transition');
      if (rule.style?.animationTimeline && rule.style.animationTimeline !== 'auto' && !(motion && timeline)) {
        issues.push('unguarded animation-timeline: ' + rule.selectorText);
      }
      if (rule.cssRules) {
        const media = rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches &&
          rule.conditionText.includes('prefers-reduced-motion: no-preference');
        // Evaluate again as if animation-timeline were unsupported. An OR
        // branch that still applies is not a feature guard.
        const supports = rule instanceof CSSSupportsRule && CSS.supports(rule.conditionText) &&
          !CSS.supports(rule.conditionText.replaceAll('animation-timeline:', 'unsupported-timeline:'));
        visit(rule.cssRules, layer, motion || media, timeline || supports, scoped || rule instanceof CSSStyleRule);
      }
    }
  }
  visit(sheet.cssRules);
  if (sample) for (const layer of ['tokens', 'design']) {
    if (!layers.has(layer)) issues.push('missing @layer ' + layer);
  }
  return { issues, scopes };
}

async function auditSource(page, preset, source) {
  const { issues, scopes } = await page.evaluate(inspectRules, { source, sample: !!preset });
  for (const selector of scopes) {
    if (!checkScope(selector, preset)) issues.push('unscoped selector: ' + selector);
  }
  return issues;
}

function measure({ pairs, minimumContrast, reducedMotion }) {
  const issues = [];
  const probe = document.body.appendChild(document.createElement('span'));
  const style = getComputedStyle(probe);
  const body = getComputedStyle(document.body);
  const font = body.fontFamily;
  probe.style.fontFamily = 'var(--font-body)';
  if (!CSS.supports('font-family', body.getPropertyValue('--font-body')) || style.fontFamily.split(',')[0] !== font.split(',')[0]) {
    issues.push('body font does not match --font-body: ' + font);
  }
  // Let the browser convert CSS colors (including wide gamut colors) to sRGB.
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function luminance(color) {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (a !== 255) issues.push('expected opaque color: ' + color);
    function linear(channel) {
      const v = channel / 255;
      return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    }
    return .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b);
  }
  const palette = {};
  for (const [fg, bg] of pairs) {
    probe.style.color = 'var(' + fg + ')';
    probe.style.backgroundColor = 'var(' + bg + ')';
    palette[fg] = style.color;
    palette[bg] = style.backgroundColor;
    const a = luminance(style.color);
    const b = luminance(style.backgroundColor);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (ratio < minimumContrast) issues.push(fg + ' / ' + bg + ' contrast ' + ratio.toFixed(2));
  }
  for (const token of Object.keys(palette)) {
    if (!CSS.supports('color', style.getPropertyValue(token))) issues.push('invalid color ' + token);
  }
  probe.remove();
  const active = document.getAnimations().filter(animation => animation.playState === 'running');
  if (reducedMotion === 'reduce') {
    for (const animation of active) issues.push('motion under reduce: ' + (animation.animationName ?? animation.transitionProperty ?? animation.constructor.name));
    for (const el of document.querySelectorAll('*')) {
      const computed = getComputedStyle(el);
      if (computed.animationTimeline !== 'auto' || computed.viewTransitionName !== 'none' && el !== document.documentElement) {
        issues.push('motion under reduce: ' + el.tagName);
      }
    }
  }
  return { issues, palette, font, animations: active.length, design: document.documentElement.dataset.design };
}

async function auditPage(page, preset, label, load) {
  const issues = [];
  for (const reducedMotion of ['no-preference', 'reduce']) {
    let light;
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme, reducedMotion });
      await load();
      const result = await page.evaluate(measure, { pairs, minimumContrast, reducedMotion });
      if (result.design !== preset) issues.push('expected data-design=' + preset);
      if (light && JSON.stringify(light) === JSON.stringify(result.palette)) issues.push('missing dark palette');
      light = result.palette;
      issues.push(...result.issues.map(issue => colorScheme + ' ' + reducedMotion + ' ' + issue));
      if (colorScheme === 'light' && reducedMotion === 'no-preference') console.log(label, result.font, result.animations, 'animations');
    }
  }
  return issues.map(issue => label + ' ' + issue);
}

async function serve(page, dist, online = false) {
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://gallery.test') return online ? route.continue() : route.abort();
    const path = join(dist, decodeURIComponent(url.pathname), url.pathname.endsWith('/') ? 'index.html' : '');
    if (relative(dist, path).startsWith('..') || !statSync(path, { throwIfNoEntry: false })?.isFile()) return route.abort();
    await route.fulfill({ path });
  });
}

// Wait for visible images and for animations that end. Ambient loops and scroll-driven animations never do.
async function waitForOpening(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled([...document.images]
      .filter(image => {
        const { top, bottom } = image.getBoundingClientRect();
        return bottom > 0 && top < innerHeight;
      })
      .map(image => image.decode()));
    await Promise.allSettled(document.getAnimations()
      .filter(animation => animation.playState === 'running' && animation.timeline instanceof DocumentTimeline &&
        Number.isFinite(animation.effect.getComputedTiming().endTime))
      .map(animation => animation.finished));
    // Let the last frame reach the screen.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

// Pictures use the sample's own web fonts, unlike the audit, which stays offline.
async function openForCapture(browser, preset, dist, options) {
  const page = await browser.newPage(options);
  await serve(page, dist, true);
  return {
    page,
    async open(path) {
      await page.goto('http://gallery.test' + path);
      await waitForOpening(page);
      if (getDesignMeta(preset).fontsUrl && !await page.evaluate(() => [...document.fonts].some(font => font.status === 'loaded'))) {
        throw new Error('web fonts did not load; check the network connection');
      }
    },
  };
}

const loop = { frames: 48, fade: 8, delay: 125 };

// Only the ambient loops are left after the opening. Step them by hand, so frames are evenly spaced.
async function record(page, shoot) {
  const frames = [];
  for (let i = 0; i < loop.frames + loop.fade; i++) {
    await page.evaluate(step => {
      for (const animation of document.getAnimations()) {
        if (!(animation.timeline instanceof DocumentTimeline)) continue;
        animation.pause();
        animation.currentTime += step;
      }
    }, i ? loop.delay : 0);
    frames.push(await shoot());
  }
  // A scene does not end where it began, so the frames past the end melt into the first ones.
  const tail = frames.splice(loop.frames);
  tail.forEach((end, i) => {
    const weight = (i + 1) / (loop.fade + 1);
    frames[i] = Buffer.from(frames[i].map((value, j) => value * weight + end[j] * (1 - weight)));
  });
  return frames;
}

async function saveLoop(frames, width, height, quality, file) {
  await require('sharp')(Buffer.concat(frames), { raw: { width, height: height * frames.length, pageHeight: height, channels: 3 } })
    .webp({ delay: frames.map(() => loop.delay), loop: 0, quality })
    .toFile(file);
}

async function capture(browser, preset, dist) {
  const settings = getDesignMeta(preset).capture;
  if (!settings) throw new Error(preset + '/sample.json requires capture.scheme for --previews');
  const { scheme, focus, offset = 115, width = 960, motion } = settings;
  const sharp = require('sharp');
  const { page, open } = await openForCapture(browser, preset, dist, { colorScheme: scheme });
  try {
    for (const [name, path] of [['front', '/'], ['list', '/articles/']]) {
      const viewportWidth = name === 'front' ? width : 960;
      await page.setViewportSize({ width: viewportWidth, height: Math.round(viewportWidth * 0.8) });
      await open(path);
      if (name === 'front' && focus) {
        await page.locator(focus).first().evaluate((el, inset) =>
          window.scrollTo({ top: el.getBoundingClientRect().top - inset, behavior: 'instant' }), offset);
        await waitForOpening(page);
      }
      await sharp(await page.screenshot()).resize(960, 768).webp({ quality: 88 })
        .toFile(join(catalog, preset, 'preview-' + name + '.webp'));
      if (motion && name === 'front') {
        const frames = await record(page, async () =>
          sharp(await page.screenshot()).resize(600, 480).removeAlpha().raw().toBuffer());
        await saveLoop(frames, 600, 480, 82, join(catalog, preset, 'preview-motion.webp'));
      }
    }
  } finally {
    await page.close();
  }
}

// The README banner: the phone-sized front page of every sample, side by side, cropped to the title and the scene.
const strip = { width: 240, height: 448 };

async function recordStrip(browser, preset, colorScheme, dist) {
  const { page, open } = await openForCapture(browser, preset, dist, { viewport: { width: 390, height: 844 }, colorScheme });
  try {
    await open('/');
    const top = await page.locator('.hero').evaluate(hero => Math.ceil(hero.getBoundingClientRect().top));
    const clip = { x: 0, y: top, width: 390, height: 728 };
    return await record(page, async () => require('sharp')(await page.screenshot({ clip }))
      .resize(strip.width, strip.height).removeAlpha().raw().toBuffer());
  } finally {
    await page.close();
  }
}

// Lay the strips out in rows that each fill the width.
async function layStrips(strips, rows, width) {
  const sharp = require('sharp');
  const perRow = Math.ceil(strips.length / rows);
  const cells = [];
  let top = 0;
  for (let start = 0; start < strips.length; start += perRow) {
    const row = strips.slice(start, start + perRow);
    const height = Math.round(width / row.length * strip.height / strip.width);
    for (const [i, input] of row.entries()) {
      const left = Math.round(i * width / row.length);
      const right = Math.round((i + 1) * width / row.length);
      cells.push({
        input: await sharp(input, { raw: { ...strip, channels: 3 } }).resize(right - left, height, { fit: 'fill' }).png().toBuffer(),
        left, top,
      });
    }
    top += height;
  }
  const data = await sharp({ create: { width, height: top, channels: 3, background: 'black' } })
    .composite(cells).removeAlpha().raw().toBuffer();
  return { data, height: top };
}

async function makeBanner(browser) {
  const sharp = require('sharp');
  const samples = [...bannerOrder.filter(slug => SAMPLE_SLUGS.includes(slug)), ...SAMPLE_SLUGS.filter(slug => !bannerOrder.includes(slug))];
  const builds = [];
  const recordings = [];
  let failure;
  try {
    // Builds share a cache, so they run one by one. Each finished one is recorded while the next is built.
    for (const [i, preset] of samples.entries()) {
      if (failure) throw failure;
      const dist = mkdtempSync(join(starter, '.audit-'));
      builds.push(dist);
      await build(preset, 'sample-site', dist);
      // A recording can fail while the next build runs, so note it here and stop before starting another.
      const recording = recordStrip(browser, preset, i % 2 ? 'dark' : 'light', dist);
      recording.catch(error => { failure ??= new Error(preset + ': ' + error.message); });
      recordings.push(recording);
    }
    const loops = await Promise.all(recordings).catch(error => { throw failure ?? error; });
    const images = join(root, 'docs', 'images');
    mkdirSync(images, { recursive: true });
    await Promise.all([
      ['banner', Math.ceil(samples.length / 10), 2016, 1440],
      ['banner-narrow', Math.ceil(samples.length / 5), 1080, 720],
    ].map(async ([name, rows, stillWidth, motionWidth]) => {
      const still = await layStrips(loops.map(frames => frames[loop.frames / 2]), rows, stillWidth);
      await sharp(still.data, { raw: { width: stillWidth, height: still.height, channels: 3 } })
        .webp({ quality: 86 }).toFile(join(images, name + '.webp'));
      const frames = await Promise.all(loops[0].map((_, i) => layStrips(loops.map(frames => frames[i]), rows, motionWidth)));
      await saveLoop(frames.map(({ data }) => data), motionWidth, frames[0].height, 80, join(images, name + '-motion.webp'));
    }));
  } finally {
    await Promise.allSettled(recordings);
    for (const dist of builds) rmSync(dist, { recursive: true, force: true });
  }
  console.log('Banner: ' + samples.join(', '));
}

async function build(preset, fixture, dist) {
  const child = spawn('npm run build -- --outDir ' + relative(starter, dist), {
    cwd: starter, shell: true, stdio: 'inherit',
    env: { ...process.env, SORUS_USE_FIXTURES: '1', SORUS_FIXTURE_SET: fixture, SORUS_SAMPLE: preset },
  });
  const [code] = await once(child, 'exit');
  if (code !== 0) throw new Error(preset + ' build failed: ' + code);
}

// A visitor's own site brings a long title and a cover photo. The words must stay clear of the photo while they share a row.
async function auditOpening(page) {
  await page.evaluate(() => {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    hero.classList.replace('hero--typographic', 'hero-with-image');
    hero.querySelector('h1').textContent = '東京現代美術館所蔵作品展特別企画二〇二六年十二月開催記念特設展示室御案内';
    const lede = hero.querySelector('.lede');
    if (lede) lede.textContent = '現代美術の展覧会と常設作品を展示する小さな美術館のご案内です。お近くにお越しの際はぜひお立ち寄りください。';
    if (hero.querySelector(':scope > img')) return;
    const photo = new Image(1200, 675);
    photo.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675"/>');
    hero.append(photo);
  });
  const issues = [];
  for (const width of [700, 800, 900, 1000, 1100, 1280]) {
    await page.setViewportSize({ width, height: 700 });
    const covered = await page.evaluate(async () => {
      const photo = document.querySelector('.hero > img');
      if (!photo) return [];
      await photo.decode();
      const frame = photo.getBoundingClientRect();
      return [...document.querySelectorAll('.hero :is(h1, .lede)')].filter(element => {
        const text = document.createRange();
        text.selectNodeContents(element);
        return [...text.getClientRects()].some(line => line.left < frame.right && line.right > frame.left &&
          line.top < frame.bottom && line.bottom > frame.top);
      }).map(element => element.localName === 'h1' ? 'title' : 'introduction');
    });
    if (covered.length) issues.push(`long ${covered.join(' and ')} meets the cover photo at ${width}px`);
  }
  return issues;
}

async function auditBuilds(browser, preset, previews) {
  const issues = [];
  for (const fixture of fixtures) {
    const label = preset + ' / ' + fixture;
    const dist = mkdtempSync(join(starter, '.audit-'));
    try {
      await build(preset, fixture, dist);
      const page = await browser.newPage();
      try {
        await serve(page, dist);
        for (const path of ['/', '/articles/']) {
          issues.push(...await auditPage(page, preset, label + path, () => page.goto('http://gallery.test' + path)));
          if (path === '/') {
            const reveal = getDesignMeta(preset).sectionReveal;
            const mismatch = await page.locator('.front-section').evaluateAll((sections, expected) =>
              sections.some(section => section.classList.contains('reveal-in') !== expected), reveal);
            if (mismatch) issues.push(label + ' sectionReveal does not match the manifest');
            if (fixture === 'sample-site') issues.push(...(await auditOpening(page)).map(issue => label + ' ' + issue));
          }
        }
        if (previews && fixture === 'sample-site') await capture(browser, preset, dist);
      } finally {
        await page.close();
      }
    } catch (error) {
      issues.push(label + ' ' + error.message);
    } finally {
      rmSync(dist, { recursive: true, force: true });
    }
  }
  return issues;
}

async function audit(browser, selected, options) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const issues = [];
  const shared = [];
  for (const file of globSync('src/**/*.css', { cwd: starter })) {
    const source = readFileSync(join(starter, file), 'utf8');
    shared.push(source);
    for (const issue of await auditSource(page, null, source)) issues.push(file + ' ' + issue);
  }
  for (const preset of selected) {
    const source = readFileSync(join(catalog, preset, 'style.css'), 'utf8');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const issue of await auditSource(page, preset, source)) issues.push(preset + ' ' + issue);
    if (options.has('--css-only')) {
      issues.push(...await auditPage(page, preset, preset, async () => {
        await page.setContent('<html data-design="' + preset + '"><body><h1>Sample</h1></body></html>');
        await page.addStyleTag({ content: ['@layer reset, tokens, base, layout, components, design, motion;', ...shared, source].join('\n') });
      }));
    } else {
      issues.push(...await auditBuilds(browser, preset, options.has('--previews')));
    }
  }
  return issues;
}

async function selfTest(browser) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const source = `@layer tokens {
    [data-design="test"] { --text:black; --muted:black; --accent:black; --surface:white; --canvas:white; --on-accent:white; --font-body:system-ui }
    @media (prefers-color-scheme:dark) { [data-design="test"] { --surface:#eee } }
  }
  @layer design { [data-design="test"] body { font-family:var(--font-body) } }`;
  assert.deepEqual(await auditSource(page, 'test', source), []);
  const check = (label, extra = '') => auditPage(page, 'test', label, async () => {
    await page.setContent('<html data-design="test"><body>test</body></html>');
    await page.addStyleTag({ content: source + extra });
  });
  assert.deepEqual(await check('valid'), []);
  const broken = await check('broken', ':root { --text: color-mix(in srgb, white 98%, black) }');
  const failure = broken.find(issue => issue.includes('--text / --canvas contrast'));
  assert.ok(failure);
  console.log('Expected failure:', failure);
  const motion = await check('motion', '@keyframes spin { to { rotate: 1turn } } body { animation: spin 1s infinite }');
  assert.ok(motion.some(issue => issue.includes('motion under reduce: spin')));
  const opening = css => page.setContent(`<style>.hero { position:relative } .hero > img { position:absolute; inset:0 0 auto auto; width:40% } ${css}</style>
    <header class="hero hero--typographic"><div class="hero-copy"><h1>Sample</h1><p class="lede">Sample</p></div></header>`);
  await opening('.hero-copy { max-width:55% }');
  assert.deepEqual(await auditOpening(page), []);
  await opening('');
  assert.ok((await auditOpening(page)).some(issue => issue.includes('title and introduction meets the cover photo at 1000px')));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setContent(`<style>
    @keyframes enter { from { opacity:0 } } @keyframes drift { to { translate:9px } }
    p { animation:enter .3s .3s backwards } i { animation:drift 1s infinite }
  </style><p>opening</p><i>ambient</i>`);
  await waitForOpening(page);
  assert.deepEqual(await page.evaluate(() => [
    getComputedStyle(document.querySelector('p')).opacity,
    document.getAnimations().map(animation => animation.animationName),
  ]), ['1', ['drift']]);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [css, message] of [
    ['@layer tokens { :root { color:red } }', 'unscoped'],
    ['@layer design { [data-design=test] body, p { color:red } }', 'unscoped'],
    ['body { color:red }', 'outside @layer'],
    ['@view-transition { navigation:auto }', 'unguarded @view-transition'],
    ['@media (prefers-reduced-motion:no-preference), screen { @view-transition { navigation:auto } }', 'unguarded @view-transition'],
    ['@media (prefers-reduced-motion:no-preference) { @supports (display:grid) or (animation-timeline:view()) { body { animation-timeline:view() } } }', 'unguarded animation-timeline'],
    ['body { animation-timeline:view() }', 'unguarded animation-timeline'],
  ]) assert.ok((await auditSource(page, 'test', source + css)).some(issue => issue.includes(message)), message);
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
    } else if (['--previews', '--banner', '--help', '--css-only', '--self-test'].includes(arg)) {
      options.add(arg);
    } else {
      throw new Error(`Unknown option ${arg}. See --help.`);
    }
  }
  if (options.has('--help')) {
    console.log(`Usage: node tools/visual-audit.mjs [--css-only] [--sample <slug> | --preset <slug>]
  --previews       Refresh each sample's preview images (see docs/samples.md)
  --banner         Only refresh the README banner, from every sample
  --css-only       Check CSS contrast and motion without building
  --sample <slug>  Check one sample (${SAMPLE_SLUGS.join(', ')})
  --preset <slug>  Alias for --sample
  --self-test      Run browser regression checks
  --help           Show this message`);
    return;
  }
  const selected = filter ? [filter] : SAMPLE_SLUGS;
  if (!selected.length) throw new Error('No sample manifests found');
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  let issues;
  try {
    if (options.has('--self-test')) return await selfTest(browser);
    if (options.has('--banner')) return await makeBanner(browser);
    issues = await audit(browser, selected, options);
  } finally {
    await browser.close();
  }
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

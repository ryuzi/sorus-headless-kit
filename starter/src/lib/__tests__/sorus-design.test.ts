import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { getDesignMeta, getDesignPreset, SAMPLE_SLUGS, hasMatchingLeadingHeading, viewTransitionId } from '../sorus-design.ts';

test('selects a sample from SORUS_SAMPLE only and defaults to kenchiku', (t) => {
  for (const name of ['SORUS_SAMPLE', 'SORUS_DESIGN']) {
    const previous = process.env[name];
    delete process.env[name];
    t.after(() => {
      if (previous === undefined) delete process.env[name];
      else process.env[name] = previous;
    });
  }

  assert.deepEqual(SAMPLE_SLUGS, ['kenchiku', 'shosai', 'shinbun', 'kuro', 'garou', 'tech-docs', 'kasumi']);
  for (const value of [undefined, '', '   ']) assert.equal(getDesignPreset(value), 'kenchiku');

  process.env.SORUS_DESIGN = 'garou';
  assert.equal(getDesignPreset(), 'kenchiku');

  for (const sample of SAMPLE_SLUGS) {
    assert.equal(getDesignPreset(` ${sample} `), sample);
    process.env.SORUS_SAMPLE = sample;
    assert.equal(getDesignPreset(), sample);
  }
  process.env.SORUS_SAMPLE = 'garou';
  assert.equal(getDesignPreset('shinbun'), 'shinbun');
  process.env.SORUS_SAMPLE = 'unknown';
  assert.throws(() => getDesignPreset(), /SORUS_SAMPLE.*unknown.*kenchiku, shosai, shinbun, kuro, garou, tech-docs, kasumi/);
  for (const value of ['architectural', 'editorial', 'kinetic', '../samples', 'constructor', '__proto__']) {
    assert.throws(() => getDesignPreset(value), /Unknown SORUS_SAMPLE value/);
  }
});

test('returns the catalog metadata and intended font families for every sample', async () => {
  const families = {
    kenchiku: ['JetBrains Mono:wght@400;500', 'Noto Sans JP:wght@400;500;700', 'Plus Jakarta Sans:wght@400;600;700'],
    shosai: ['Cormorant Garamond:ital,wght@0,400;0,600;1,400', 'Noto Sans JP:wght@400;500', 'Shippori Mincho:wght@400;500;700'],
    shinbun: ['IBM Plex Mono:wght@400;500', 'Noto Sans JP:wght@400;500;700', 'Playfair Display:wght@600;700', 'Zen Old Mincho:wght@500;700'],
    kuro: ['Noto Sans JP:wght@400;500;700', 'Space Mono:wght@400;700', 'Syne:wght@600;700;800'],
    garou: ['Instrument Serif', 'Inter:wght@400;500;700', 'Noto Sans JP:wght@400;500;700', 'Shippori Mincho:wght@400;500;700'],
    'tech-docs': ['Inter:wght@400;500;600;700', 'JetBrains Mono:wght@400;500', 'Noto Sans JP:wght@400;500;700'],
    kasumi: [
      'Cormorant Garamond:ital,wght@0,400;0,500;0,600;1,400', 'IBM Plex Mono:wght@400;500',
      'Noto Sans JP:wght@400;500;700', 'Plus Jakarta Sans:wght@400;500;600;700', 'Shippori Mincho:wght@400;500;600;700',
    ],
  };
  for (const sample of SAMPLE_SLUGS) {
    const manifest = new URL(`../../../../samples/${sample}/sample.json`, import.meta.url);
    const { slug, name, category, summary, fontsUrl } = JSON.parse(await readFile(manifest, 'utf8'));
    assert.equal(slug, sample);
    assert.deepEqual(getDesignMeta(sample), { label: name, name, category, summary, fontsUrl });
    const url = new URL(fontsUrl);
    assert.equal(url.origin, 'https://fonts.googleapis.com');
    assert.equal(url.searchParams.get('display'), 'swap');
    assert.deepEqual(url.searchParams.getAll('family'), families[sample]);
  }
});

test('generates stable CSS identifiers without losing Japanese slug distinctions', () => {
  const name = viewTransitionId('article', '制作ノート');
  assert.match(name, /^[a-zA-Z][a-zA-Z0-9_-]+$/);
  assert.equal(name, viewTransitionId('article', '制作ノート'));
  assert.notEqual(name, viewTransitionId('article', '制作ノーツ'));
  assert.notEqual(name, viewTransitionId('page', '制作ノート'));
  assert.notEqual(viewTransitionId('article-ja', 'a-b'), viewTransitionId('article-ja-a', 'b'));
  assert.notEqual(viewTransitionId('article', 'a/b'), viewTransitionId('article', 'a%2Fb'));
  assert.match(viewTransitionId('稿 #', '🗺️ /「見本」'), /^[a-zA-Z][a-zA-Z0-9_-]+$/);
});

test('detects a matching leading home heading', () => {
  assert.equal(hasMatchingLeadingHeading(
    ' \n<h2 id="overview"> SORUS  と\n Astro をつなぐ </h2>\n  <p>本文</p>\n',
    'SORUS と Astro をつなぐ',
  ), true);
  assert.equal(hasMatchingLeadingHeading(
    '<h1> Connect <em>SORUS</em> &amp; &lt;Astro&gt; &quot;today&#39;s guide&quot; </h1>\n',
    `  connect sorus & <astro> "today's guide" `,
  ), true);
});

test('requires the complete title in the leading heading', () => {
  for (const html of [
    '<h1>Welcome <em>to SORUS</em></h1>',
    '  <h2 id="overview">Details</h2>\n<h2>Welcome</h2>',
    '  <p>Welcome</p>\n',
    '<p>Intro</p>\n<h1>Welcome</h1>',
  ]) {
    assert.equal(hasMatchingLeadingHeading(html, 'Welcome'), false);
  }
});

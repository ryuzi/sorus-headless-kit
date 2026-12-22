import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { DESIGN_PRESETS, getDesignMeta, getDesignPreset, SAMPLE_SLUGS, stripLeadingDuplicateHeading, viewTransitionId } from '../sorus-design.ts';

test('resolves samples, defaults and legacy aliases with the documented precedence', (t) => {
  for (const name of ['SORUS_SAMPLE', 'SORUS_DESIGN']) {
    const previous = process.env[name];
    delete process.env[name];
    t.after(() => {
      if (previous === undefined) delete process.env[name];
      else process.env[name] = previous;
    });
  }

  assert.deepEqual(SAMPLE_SLUGS, ['kenchiku', 'shosai', 'shinbun', 'kuro', 'garou', 'tech-docs']);
  assert.equal(DESIGN_PRESETS, SAMPLE_SLUGS);
  assert.equal(getDesignPreset(), 'kenchiku');
  assert.equal(getDesignPreset(''), 'kenchiku');
  assert.equal(getDesignPreset('   '), 'kenchiku');

  const aliases = { architectural: 'kenchiku', editorial: 'shosai', kinetic: 'kuro' };
  const inputs = [...SAMPLE_SLUGS.map((sample) => [sample, sample]), ...Object.entries(aliases)];
  for (const [value, expected] of inputs) {
    assert.equal(getDesignPreset(` ${value} `), expected);
    process.env.SORUS_DESIGN = value;
    assert.equal(getDesignPreset(), expected);
    delete process.env.SORUS_DESIGN;
    process.env.SORUS_SAMPLE = value;
    assert.equal(getDesignPreset(), expected);
    delete process.env.SORUS_SAMPLE;
  }

  process.env.SORUS_DESIGN = 'editorial';
  process.env.SORUS_SAMPLE = 'garou';
  assert.equal(getDesignPreset(), 'garou');
  assert.equal(getDesignPreset('shinbun'), 'shinbun');
  process.env.SORUS_SAMPLE = '';
  assert.equal(getDesignPreset(), 'kenchiku');
  process.env.SORUS_SAMPLE = 'unknown';
  assert.throws(() => getDesignPreset(), /SORUS_SAMPLE.*unknown.*kenchiku, shosai, shinbun, kuro, garou, tech-docs/);
  for (const value of ['../samples', 'constructor', '__proto__']) {
    assert.throws(() => getDesignPreset(value), /Unknown SORUS_SAMPLE or SORUS_DESIGN value/);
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

test('removes a matching leading home heading', () => {
  assert.equal(stripLeadingDuplicateHeading(
    ' \n<h2 id="overview"> SORUS  と\n Astro をつなぐ </h2>\n  <p>本文</p>\n',
    'SORUS と Astro をつなぐ',
  ), '<p>本文</p>\n');
  assert.equal(stripLeadingDuplicateHeading(
    '<h1> Connect <em>SORUS</em> &amp; &lt;Astro&gt; &quot;today&#39;s guide&quot; </h1>\n',
    `  connect sorus & <astro> "today's guide" `,
  ), '');
});

test('preserves HTML when only a later heading matches or no heading matches', () => {
  for (const html of [
    '  <h2 id="overview">Details</h2>\n<h2>Welcome</h2>',
    '  <p>Welcome</p>\n',
    '<p>Intro</p>\n<h1>Welcome</h1>',
  ]) {
    assert.equal(stripLeadingDuplicateHeading(html, 'Welcome'), html);
  }
});

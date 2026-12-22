import assert from 'node:assert/strict';
import { glob, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { getDesignMeta, getDesignPreset, SAMPLE_SLUGS, hasMatchingLeadingHeading, viewTransitionId } from '../sorus-design.ts';

test('selects a sample from SORUS_SAMPLE only and defaults to kasumi', (t) => {
  for (const name of ['SORUS_SAMPLE', 'SORUS_DESIGN']) {
    const previous = process.env[name];
    delete process.env[name];
    t.after(() => {
      if (previous === undefined) delete process.env[name];
      else process.env[name] = previous;
    });
  }

  for (const value of [undefined, '', '   ']) assert.equal(getDesignPreset(value), 'kasumi');

  process.env.SORUS_DESIGN = 'garou';
  assert.equal(getDesignPreset(), 'kasumi');

  for (const sample of SAMPLE_SLUGS) {
    assert.equal(getDesignPreset(` ${sample} `), sample);
    process.env.SORUS_SAMPLE = sample;
    assert.equal(getDesignPreset(), sample);
  }
  // Longer than every slug in the catalog, so no copied sample can have this name.
  const missing = [...SAMPLE_SLUGS, 'missing'].join('-');
  process.env.SORUS_SAMPLE = missing;
  assert.equal(getDesignPreset(SAMPLE_SLUGS[0]), SAMPLE_SLUGS[0]);
  assert.throws(() => getDesignPreset(), new RegExp(`SORUS_SAMPLE.*${missing}.*Expected one of`));
  for (const value of [missing, '../samples', '__proto__', 'toString']) {
    assert.throws(() => getDesignPreset(value), /Unknown SORUS_SAMPLE value/);
  }
});

test('returns the catalog metadata for every manifest', async () => {
  const files = await Array.fromAsync(glob('*/sample.json', { cwd: new URL('../../../../samples/', import.meta.url) }));
  assert.deepEqual(SAMPLE_SLUGS, files.sort().map(file => file.split(/[\\/]/)[0]));
  for (const sample of SAMPLE_SLUGS) {
    const manifest = new URL(`../../../../samples/${sample}/sample.json`, import.meta.url);
    const { slug, name, category, summary, fontsUrl, iconUrl, sectionReveal = true, capture } = JSON.parse(await readFile(manifest, 'utf8'));
    assert.equal(slug, sample);
    const meta = getDesignMeta(sample);
    if (iconUrl === undefined) assert.match(meta.iconUrl, /^data:image\/svg\+xml,/);
    assert.deepEqual(meta, { label: name, name, category, summary, fontsUrl, iconUrl: iconUrl ?? meta.iconUrl, sectionReveal, capture });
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

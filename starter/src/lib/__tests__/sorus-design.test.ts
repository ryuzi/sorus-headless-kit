import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DESIGN_PRESETS, getDesignMeta, getDesignPreset, stripLeadingDuplicateHeading, viewTransitionId } from '../sorus-design.ts';

test('resolves supported design presets and defaults', () => {
  const previous = process.env.SORUS_DESIGN;
  try {
    delete process.env.SORUS_DESIGN;
    assert.equal(getDesignPreset(), 'architectural');
    process.env.SORUS_DESIGN = 'editorial';
    assert.equal(getDesignPreset(), 'editorial');
    assert.equal(getDesignPreset(''), 'architectural');
    assert.equal(getDesignPreset('   '), 'architectural');
    for (const preset of DESIGN_PRESETS) assert.equal(getDesignPreset(preset), preset);
    assert.throws(() => getDesignPreset('unknown'), /SORUS_DESIGN.*unknown.*architectural, editorial, kinetic/);
  } finally {
    if (previous === undefined) delete process.env.SORUS_DESIGN;
    else process.env.SORUS_DESIGN = previous;
  }
});

test('loads the exact font families and weights for each design', () => {
  const families = {
    architectural: ['JetBrains Mono:wght@400;500', 'Noto Sans JP:wght@400;500;700', 'Plus Jakarta Sans:wght@400;600;700'],
    editorial: ['Cormorant Garamond:ital,wght@0,400;0,600;1,400', 'Noto Sans JP:wght@400;500', 'Shippori Mincho:wght@400;500;700'],
    kinetic: ['Noto Sans JP:wght@400;500;700', 'Space Mono:wght@400;700', 'Syne:wght@600;700;800'],
  };
  for (const preset of DESIGN_PRESETS) {
    const url = new URL(getDesignMeta(preset).fontsUrl);
    assert.equal(url.origin, 'https://fonts.googleapis.com');
    assert.equal(url.searchParams.get('display'), 'swap');
    assert.deepEqual(url.searchParams.getAll('family'), families[preset]);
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

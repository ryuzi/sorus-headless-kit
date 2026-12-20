import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  extractOrigin,
  resolveAssetUrl,
  resolveFeaturedImage,
  resolveHtmlAssets,
  resolveSrcset,
  validatePreviewUrl,
} from '../sorus-url.ts';

const origin = 'https://data.example.test:8443';

test('resolves local asset URLs and preserves external URLs and fragments', () => {
  assert.equal(resolveAssetUrl('/uploads/cover.png', origin + '/'), origin + '/uploads/cover.png');
  assert.equal(resolveAssetUrl('/og-image/site.png', ''), '/og-image/site.png');
  for (const value of ['https://elsewhere.test/a.png', '//cdn.test/a.png', '#toc', 'data:image/png,abc']) {
    assert.equal(resolveAssetUrl(value, origin), value);
  }
});

test('resolves srcset candidates without changing descriptors, data URLs, or formatting', () => {
  const srcset = 'data:image/svg+xml,%3Csvg%3E 1x,\n  /uploads/wide.png 2x, https://cdn.test/wider.png 3x';
  assert.equal(resolveSrcset(srcset, origin), srcset.replace('/uploads/', origin + '/uploads/'));
  assert.equal(
    resolveSrcset('/uploads/a.png, /uploads/b.png', origin),
    origin + '/uploads/a.png, ' + origin + '/uploads/b.png',
  );
});

test('resolves the featured image without changing its metadata or the input', () => {
  const image = { src: '/uploads/cover.png', alt: 'Cover', width: 800, height: 400 };
  assert.deepEqual(resolveFeaturedImage(image, origin), { ...image, src: origin + image.src });
  assert.equal(image.src, '/uploads/cover.png');
  assert.equal(resolveFeaturedImage(undefined, origin), undefined);
  assert.deepEqual(resolveFeaturedImage({ ...image, srcset: image.src + ' 1x' }, origin), {
    ...image, src: origin + image.src, srcset: origin + image.src + ' 1x',
  });
});

test('rewrites asset attributes in HTML while preserving page links and literal text', () => {
  const untouched = [
    '<a href="/about">About</a>',
    '<a href="#toc">Contents</a>',
    '<img src="https://cdn.test/image.png">',
    '<img src="//cdn.test/uploads/image.png">',
    '<!-- <img src="/uploads/comment.png"> -->',
    '<code>src="/uploads/example.png"</code>',
    '<textarea><img src="/uploads/text.png"></textarea>',
    '<div title=\'Example: src="/uploads/attribute.png" > end\'>Test</div>',
  ].join('\n');
  const html = [
    '<IMG alt="1 > 0" SRC = \'/uploads/a.png?x=1&amp;y=2\' data-src="/uploads/lazy.png">',
    '<img srcset="/uploads/a.png 1x, /uploads/b.png 2x, /normal.png 3x">',
    '<a href=/attachments/notes.txt>Notes</a>',
    '<a href=" /og-image/site.png ">OG Image</a>',
    untouched,
  ].join('\n');
  const expected = [
    '<IMG alt="1 > 0" SRC = \'' + origin + '/uploads/a.png?x=1&amp;y=2\' data-src="/uploads/lazy.png">',
    '<img srcset="' + origin + '/uploads/a.png 1x, ' + origin + '/uploads/b.png 2x, /normal.png 3x">',
    '<a href=' + origin + '/attachments/notes.txt>Notes</a>',
    '<a href=" ' + origin + '/og-image/site.png ">OG Image</a>',
    untouched,
  ].join('\n');
  assert.equal(resolveHtmlAssets(html, origin), expected);
  assert.equal(resolveHtmlAssets(html, ''), html);
});

test('accepts the three loopback hosts and extracts their URL origin', () => {
  for (const authority of ['127.0.0.1:4000', 'localhost', '[::1]:9443']) {
    const url = validatePreviewUrl('http://' + authority + '/_preview/Tok_en-123.json');
    assert.ok(url instanceof URL);
    assert.equal(extractOrigin(url), 'http://' + authority);
  }
  assert.equal(
    extractOrigin(validatePreviewUrl('HTTPS://LOCALHOST:443/_preview/token.json')),
    'https://localhost',
  );
  assert.equal(extractOrigin('https://data.example.test/site/api-data/site.json'), 'https://data.example.test');
});

test('rejects non-loopback authorities, non-canonical hosts, and unsafe preview paths', () => {
  const invalid = [
    'http://example.test/_preview/token.json',
    'http://192.168.0.3/_preview/token.json',
    'http://localhost.example.test/_preview/token.json',
    'http://127.0.0.2/_preview/token.json',
    'http://127.1/_preview/token.json',
    'http://2130706433/_preview/token.json',
    'http://%6cocalhost/_preview/token.json',
    'http://localhost./_preview/token.json',
    'http://[::ffff:127.0.0.1]/_preview/token.json',
    'http://[0:0:0:0:0:0:0:1]/_preview/token.json',
    'ftp://localhost/_preview/token.json',
    '//localhost/_preview/token.json',
    'http://user:pass@localhost/_preview/token.json',
    'http://@localhost/_preview/token.json',
    'http://localhost:99999/_preview/token.json',
    'http://localhost/_preview/token.json?',
    'http://localhost/_preview/token.json#',
    'http://localhost/_preview/token.json?other=1',
    'http://localhost/_preview/token.json#top',
    'http://localhost/_preview/../_preview/token.json',
    'http://localhost/_preview/%2e%2e/_preview/token.json',
    'http://localhost/_preview/sub/token.json',
    'http://localhost/_preview/%74oken.json',
    'http://localhost/_preview/.json',
    'http://localhost/_preview/token.json/',
    'http://localhost/_PREVIEW/token.json',
    'http://localhost\\_preview\\token.json',
    'http://local\thost/_preview/token.json',
    'http://localhost/_preview/token.json\n',
  ];
  for (const raw of invalid) {
    assert.throws(() => validatePreviewUrl(raw), /Invalid SORUS preview URL/, JSON.stringify(raw));
  }
});

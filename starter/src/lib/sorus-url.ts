import type { FeaturedImage } from './sorus-types.ts';

function isAssetPath(raw: string): boolean {
  return /^\/(?:uploads|attachments|og-image)\//.test(raw);
}

export function resolveAssetUrl(raw: string, dataOrigin: string): string {
  if (!dataOrigin || !raw.startsWith('/') || raw.startsWith('//')) return raw;
  return dataOrigin.replace(/\/+$/, '') + raw;
}

function mapSrcset(srcset: string, resolve: (url: string) => string): string {
  // The URL ends at whitespace. Internal commas are valid in URLs, including
  // data URLs. Trailing commas end candidates with no descriptor.
  const candidate = /[\t\n\f\r ,]*([^\t\n\f\r ]+)/y;
  const descriptors = /(?:\([^)]*\)|[^,(])*?,|[\s\S]*$/y;
  let result = '';
  let cursor = 0;

  while (cursor < srcset.length) {
    candidate.lastIndex = cursor;
    const match = candidate.exec(srcset);
    if (!match) break;
    const token = match[1];
    const url = token.replace(/,+$/, '');
    const start = candidate.lastIndex - token.length;
    result += srcset.slice(cursor, start) + resolve(url);

    cursor = candidate.lastIndex;
    if (token === url) {
      descriptors.lastIndex = cursor;
      descriptors.exec(srcset);
      cursor = descriptors.lastIndex;
    }
    result += srcset.slice(start + url.length, cursor);
  }
  return result + srcset.slice(cursor);
}

export function resolveSrcset(srcset: string, dataOrigin: string): string {
  return mapSrcset(srcset, (url) => resolveAssetUrl(url, dataOrigin));
}

export function resolveFeaturedImage(
  image: FeaturedImage | undefined,
  dataOrigin: string,
): FeaturedImage | undefined {
  if (!image) return undefined;
  return {
    ...image,
    src: resolveAssetUrl(image.src, dataOrigin),
    ...(image.srcset === undefined ? {} : { srcset: resolveSrcset(image.srcset, dataOrigin) }),
  };
}

// Match complete tag tokens so markup-looking text in comments, raw-text
// elements and quoted attributes is left alone.
const tag = /<!--[\s\S]*?(?:-->|$)|<(script|style|textarea|title|xmp|iframe|noembed|noframes)(?=[\s/>])(?:[^"'<>]|"[^"]*"|'[^']*')*>[\s\S]*?(?:<\/\1\s*>|$)|<\/?[a-z][a-z\d:-]*(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
const attribute = /(\s+)([^\s"'<>/=]+)(?:(\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

export function resolveHtmlAssets(html: string, dataOrigin: string): string {
  if (!dataOrigin) return html;
  const resolve = (url: string) => isAssetPath(url) ? resolveAssetUrl(url, dataOrigin) : url;
  return html.replace(tag, (markup: string, rawText: string | undefined) => {
    if (rawText || markup.startsWith('<!') || markup.startsWith('</')) return markup;
    return markup.replace(attribute, (attr, space, name, equals, double, single, bare) => {
      if (!equals) return attr;
      const key = name.toLowerCase();
      const value = (double ?? single ?? bare) as string;
      let resolved: string;
      if (key === 'srcset') {
        resolved = mapSrcset(value, resolve);
      } else if (key === 'src' || key === 'href') {
        resolved = value.replace(/^(\s*)(\S+)(\s*)$/, (_, before, url, after) =>
          before + resolve(url) + after);
      } else {
        return attr;
      }
      const quote = double !== undefined ? '"' : single !== undefined ? "'" : '';
      return space + name + equals + quote + resolved + quote;
    });
  });
}

export function validatePreviewUrl(raw: string): URL {
  // Check the literal authority and path before WHATWG URL parsing, which
  // normalizes IPv4 spellings, encoded dot segments and backslashes.
  const match = /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::[0-9]+)?(\/_preview\/[A-Za-z0-9_-]+\.json)$/i.exec(raw);
  if (match?.[0] === raw && /^\/_preview\/[A-Za-z0-9_-]+\.json$/.test(match[1])) {
    try {
      return new URL(raw);
    } catch {
      // The URL parser also checks the port range.
    }
  }
  throw new Error('Invalid SORUS preview URL.');
}

export function extractOrigin(url: string | URL): string {
  return new URL(url).origin;
}

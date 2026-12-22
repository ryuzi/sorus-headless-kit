import { globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

interface Manifest {
  slug: string;
  name: string;
  category: string;
  summary: string;
  fontsUrl?: string;
  iconUrl?: string;
  sectionReveal?: boolean;
  capture?: { scheme: 'light' | 'dark'; focus?: string; offset?: number; width?: number };
}

// Astro bundles this module into a different directory during static rendering.
const catalog = import.meta.env?.SSR
  ? resolve('../samples')
  : fileURLToPath(new URL('../../../samples/', import.meta.url));
// Inline, so browsers do not request a missing /favicon.ico.
const defaultIcon = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><circle cx='16' cy='16' r='14' fill='%231b4c5b'/><circle cx='16' cy='16' r='5' fill='white'/></svg>";
const designMeta = new Map<string, Manifest>();
for (const path of globSync('*/sample.json', { cwd: catalog }).sort()) {
  const sample: Manifest = JSON.parse(readFileSync(resolve(catalog, path), 'utf8'));
  if (sample.slug !== path.split(/[\\/]/)[0] || !/^[a-z0-9-]+$/.test(sample.slug)) {
    throw new Error(path + ': slug must match its directory');
  }
  for (const field of ['name', 'category', 'summary'] as const) {
    if (typeof sample[field] !== 'string' || !sample[field].trim()) throw new Error(path + ': invalid ' + field);
  }
  if (sample.fontsUrl !== undefined && (typeof sample.fontsUrl !== 'string' ||
      !/^(https?:\/\/|\/(?!\/))/.test(sample.fontsUrl) || !URL.canParse(sample.fontsUrl, 'https://localhost'))) {
    throw new Error(path + ': invalid fontsUrl');
  }
  if (sample.iconUrl !== undefined && (typeof sample.iconUrl !== 'string' ||
      !/^(https?:\/\/|\/(?!\/)|data:image\/)/.test(sample.iconUrl))) {
    throw new Error(path + ': invalid iconUrl');
  }
  if (sample.sectionReveal !== undefined && typeof sample.sectionReveal !== 'boolean') {
    throw new Error(path + ': invalid sectionReveal');
  }
  const { capture } = sample;
  if (capture !== undefined && (!capture || !['light', 'dark'].includes(capture.scheme) ||
      (capture.focus !== undefined && (typeof capture.focus !== 'string' || !capture.focus.trim())) ||
      (capture.offset !== undefined && !Number.isFinite(capture.offset)) ||
      (capture.width !== undefined && (!Number.isInteger(capture.width) || capture.width <= 0)))) {
    throw new Error(path + ': invalid capture');
  }
  designMeta.set(sample.slug, sample);
}
export const SAMPLE_SLUGS = [...designMeta.keys()];
export type SampleSlug = string;

export function getDesignPreset(raw?: string): SampleSlug {
  const value = (raw ?? process.env.SORUS_SAMPLE ?? import.meta.env?.SORUS_SAMPLE)?.trim();
  if (!value && designMeta.has('kasumi')) return 'kasumi';
  const sample = SAMPLE_SLUGS.find((slug) => slug === value);
  if (!sample) {
    throw new Error(`Unknown SORUS_SAMPLE value ${JSON.stringify(value)}. Expected one of: ${SAMPLE_SLUGS.join(', ')}.`);
  }
  return sample;
}

export function getDesignMeta(sample: SampleSlug) {
  const { name, category, summary, fontsUrl, iconUrl = defaultIcon, sectionReveal = true, capture } = designMeta.get(sample)!;
  return { label: name, name, category, summary, fontsUrl, iconUrl, sectionReveal, capture };
}

const headingEntities: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

export function hasMatchingLeadingHeading(html: string, title: string): boolean {
  const heading = /^\s*<h([1-6])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/i.exec(html);
  if (!heading) return false;

  const text = heading[2].replace(/<[^>]*>/g, '').replace(
    /&(?:amp|lt|gt|quot|#39);/g,
    (entity) => headingEntities[entity],
  );
  const normalize = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();
  return normalize(text) === normalize(title);
}

function encodeTransitionPart(value: string): string {
  // Delimit code points to keep distinct Unicode strings and slug boundaries intact.
  return Array.from(value, (character) => character.codePointAt(0)!.toString(36)).join('_');
}

export function viewTransitionId(prefix: string, slug: string): string {
  return `sorus-${encodeTransitionPart(prefix)}-${encodeTransitionPart(slug)}`;
}

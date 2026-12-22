import kenchiku from '../../../samples/kenchiku/sample.json' with { type: 'json' };
import shosai from '../../../samples/shosai/sample.json' with { type: 'json' };
import shinbun from '../../../samples/shinbun/sample.json' with { type: 'json' };
import kuro from '../../../samples/kuro/sample.json' with { type: 'json' };
import garou from '../../../samples/garou/sample.json' with { type: 'json' };
import techDocs from '../../../samples/tech-docs/sample.json' with { type: 'json' };

export const SAMPLE_SLUGS = ['kenchiku', 'shosai', 'shinbun', 'kuro', 'garou', 'tech-docs'] as const;
export type SampleSlug = (typeof SAMPLE_SLUGS)[number];

export const DESIGN_PRESETS = SAMPLE_SLUGS;
export type DesignPreset = SampleSlug;

const designMeta = {
  kenchiku, shosai, shinbun, kuro, garou, 'tech-docs': techDocs,
} satisfies Record<SampleSlug, { slug: string; name: string; category: string; summary: string; fontsUrl: string }>;

const legacyAliases = new Map<string, SampleSlug>([
  ['architectural', 'kenchiku'],
  ['editorial', 'shosai'],
  ['kinetic', 'kuro'],
]);

export function getDesignPreset(raw?: string): SampleSlug {
  const value = (raw ?? process.env.SORUS_SAMPLE ?? import.meta.env?.SORUS_SAMPLE ??
    process.env.SORUS_DESIGN ?? import.meta.env?.SORUS_DESIGN)?.trim();
  if (!value) return 'kenchiku';
  const sample = legacyAliases.get(value) ?? SAMPLE_SLUGS.find((slug) => slug === value);
  if (!sample) {
    throw new Error(`Unknown SORUS_SAMPLE or SORUS_DESIGN value ${JSON.stringify(value)}. Expected one of: ${SAMPLE_SLUGS.join(', ')}.`);
  }
  return sample;
}

export function getDesignMeta(sample: SampleSlug) {
  const { name, category, summary, fontsUrl } = designMeta[sample];
  return { label: name, name, category, summary, fontsUrl };
}

const headingEntities: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

export function stripLeadingDuplicateHeading(html: string, title: string): string {
  const heading = /^\s*<h([1-6])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/i.exec(html);
  if (!heading) return html;

  const text = heading[2].replace(/<[^>]*>/g, '').replace(
    /&(?:amp|lt|gt|quot|#39);/g,
    (entity) => headingEntities[entity],
  );
  const normalize = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();
  return normalize(text) === normalize(title) ? html.slice(heading[0].length).trimStart() : html;
}

function encodeTransitionPart(value: string): string {
  // Delimit code points to keep distinct Unicode strings and slug boundaries intact.
  return Array.from(value, (character) => character.codePointAt(0)!.toString(36)).join('_');
}

export function viewTransitionId(prefix: string, slug: string): string {
  return `sorus-${encodeTransitionPart(prefix)}-${encodeTransitionPart(slug)}`;
}

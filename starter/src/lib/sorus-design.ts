export const DESIGN_PRESETS = ['architectural', 'editorial', 'kinetic'] as const;

export type DesignPreset = (typeof DESIGN_PRESETS)[number];

const designMeta = {
  architectural: {
    label: 'Architectural',
    fontsUrl: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Noto+Sans+JP:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap',
  },
  editorial: {
    label: 'Editorial',
    fontsUrl: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Noto+Sans+JP:wght@400;500&family=Shippori+Mincho:wght@400;500;700&display=swap',
  },
  kinetic: {
    label: 'Kinetic',
    fontsUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Space+Mono:wght@400;700&family=Syne:wght@600;700;800&display=swap',
  },
} as const;

export function getDesignPreset(raw?: string): DesignPreset {
  const value = (raw ?? process.env.SORUS_DESIGN ?? import.meta.env?.SORUS_DESIGN)?.trim();
  if (!value) return 'architectural';
  const preset = DESIGN_PRESETS.find((candidate) => candidate === value);
  if (!preset) {
    throw new Error(`Unknown SORUS_DESIGN ${JSON.stringify(value)}. Expected one of: ${DESIGN_PRESETS.join(', ')}.`);
  }
  return preset;
}

export function getDesignMeta(preset: DesignPreset) {
  return designMeta[preset];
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

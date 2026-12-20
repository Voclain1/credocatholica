/**
 * Utility for parsing and segmenting Responsorial Psalms into liturgical stanzas.
 */

export interface PsalmStanza {
  stanzaNumber: number;
  label?: string; // Optional verse segment label e.g. "3-4" or "2-3"
  text: string;
}

export interface FormattedResponsorialPsalm {
  citationRef: string;
  response: string | null;
  stanzas: PsalmStanza[];
  isCanticle: boolean;
  copyrightInfo: string;
}

/**
 * Checks if a citation reference is a Biblical Canticle (e.g., Isaiah 12, Daniel 3, Luke 1).
 */
export function isBiblicalCanticle(citationRef: string): boolean {
  const normalized = citationRef.toLowerCase().trim();
  const canticleBooks = [
    'isaiah',
    'isaias',
    'jeremiah',
    'jeremias',
    'daniel',
    'habakkuk',
    'habacuc',
    'luke',
    'exodus',
    'deuteronomy',
    'tobit',
    'judith',
    '1 samuel',
    'wisdom',
    'sirach',
    'ecclesiasticus',
  ];
  return canticleBooks.some((book) => normalized.startsWith(book));
}

/**
 * Extracts segment labels from citationRef if present (e.g. "Psalm 37:3-4, 5-6, 27-28, 39-40" -> ["3-4", "5-6", "27-28", "39-40"]).
 */
export function extractCitationSegments(citationRef: string): string[] {
  const parts = citationRef.split(':');
  if (parts.length < 2) return [];
  const versePart = parts[1].trim();
  // Split on commas not inside parentheses
  const segments = versePart.split(',').map((s) => s.trim()).filter(Boolean);
  return segments;
}

/**
 * Segment Psalm text into distinct liturgical stanzas.
 * Prefers double newlines (\n\n) as primary stanza boundary, or single newlines with stanza headers.
 */
export function formatResponsorialPsalm(
  citationRef: string,
  rawText: string,
  rawResponse?: string | null,
  copyrightInfo: string = 'Public Domain (Douay-Rheims)'
): FormattedResponsorialPsalm {
  const response = rawResponse?.trim() ? rawResponse.trim() : null;
  const isCanticle = isBiblicalCanticle(citationRef);
  const segments = extractCitationSegments(citationRef);

  // Normalize newlines
  const normalizedText = rawText.replace(/\r\n/g, '\n').trim();

  // Split into raw stanzas by double newline or blank lines
  let rawBlocks = normalizedText
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  // If text is a single block without double newlines, try splitting on stanza verse numbers or segment boundaries
  if (rawBlocks.length === 1 && rawText.includes('\n')) {
    const lines = normalizedText.split('\n').map((l) => l.trim()).filter(Boolean);
    // If lines group nicely into 3-6 line stanzas, group every 3-4 lines
    if (lines.length >= 6) {
      const grouped: string[] = [];
      const chunkSize = Math.ceil(lines.length / (segments.length || 4));
      for (let i = 0; i < lines.length; i += chunkSize) {
        grouped.push(lines.slice(i, i + chunkSize).join('\n'));
      }
      rawBlocks = grouped;
    }
  }

  const stanzas: PsalmStanza[] = rawBlocks.map((blockText, index) => {
    const label = segments[index] ? segments[index] : undefined;
    return {
      stanzaNumber: index + 1,
      label,
      text: blockText,
    };
  });

  return {
    citationRef,
    response,
    stanzas,
    isCanticle,
    copyrightInfo,
  };
}

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { resolveScripture, sha256 } from './scripture-source.js';

const specs = [
  { slug: 'magnificat', reference: 'Luke 1:46-55', count: 10, disposition: 'RESTORATION_CANDIDATE', note: 'Exact biblical quotation includes the narrative introduction in verse 46. A prayer-form extraction and doxology require separate explicit review.' },
  { slug: 'benedictus', reference: 'Luke 1:68-79', count: 12, disposition: 'RESTORATION_CANDIDATE', note: 'Complete biblical passage; any liturgical translation or doxology is separate.' },
  { slug: 'nunc-dimittis', reference: 'Luke 2:29-32', count: 4, disposition: 'COMPARISON_ONLY', note: 'Existing text contains all four verse ideas; do not automatically replace a traditional variant.' },
] as const;
const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== '--output') {
  throw new Error('Usage: tsx scripts/content-audit/prepare-canticles.ts --output /private/new-canticle-candidates.json');
}
const inventory = JSON.parse(readFileSync(new URL('./evidence/foundational-prayer-batch-2026-12-11.json', import.meta.url), 'utf8')) as {
  records: { slug: string; body_md5: string; latin_md5: string | null }[];
};
const candidates = specs.map(spec => {
  const current = inventory.records.filter(record => record.slug === spec.slug);
  if (current.length !== 1) throw new Error('Missing or duplicate original fingerprint: ' + spec.slug);
  const result = resolveScripture(spec.reference);
  if (result.status !== 'RESOLVED') throw new Error(spec.slug + ': ' + result.reason);
  if (result.verses.length !== spec.count) throw new Error('Unexpected verse coverage: ' + spec.slug);
  return {
    slug: spec.slug,
    observedBefore: { bodyMd5: current[0].body_md5, latinMd5: current[0].latin_md5 },
    candidate: { bodyText: result.text, sha256: sha256(result.text), verses: result.verses, sourceUrl: result.sourceUrl, sourceSha256: result.sourceSha256, sourceEdition: 'Project Gutenberg eBook 1581, Challoner revision' },
    disposition: spec.disposition,
    note: spec.note,
    rightsReview: 'PENDING_JURISDICTION_AND_EDITION_CONFIRMATION',
    doctrinalReview: 'PENDING',
    publicationAuthorized: false,
  };
});
writeFileSync(resolve(args[1]), JSON.stringify({ formatVersion: 1, scope: 'Draft biblical quotations, not approved liturgical formulas', publicationAuthorized: false, candidates }, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
console.log('Prepared ' + candidates.length + ' review candidates; no database connected or changed.');

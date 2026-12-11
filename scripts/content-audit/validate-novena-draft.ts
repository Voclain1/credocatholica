import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type Day = { day: number; editorialTopic: string; originalFingerprints: Record<string, string | null>; replacementText: string | null };
type Entry = { slug: string; source: string; edition: string; rights: string; mode: string; components: string[]; doctrinalReview: string; fullTextRestoration: string; publicationAuthorized: boolean; days: Day[] };
type Batch = { publicationAuthorized: boolean; records: Entry[] };

export function validateDraftBatch(batch: Batch): string[] {
  const errors: string[] = [];
  if (batch.publicationAuthorized !== false) errors.push('Draft batch cannot authorize publication.');
  const seen = new Set<string>();
  for (const entry of batch.records) {
    const prefix = entry.slug + ': ';
    if (!entry.slug || seen.has(entry.slug)) errors.push(prefix + 'Missing or duplicate slug.');
    seen.add(entry.slug);
    if (!entry.source?.startsWith('https://') || !entry.edition?.trim() || !entry.rights?.trim()) errors.push(prefix + 'Missing source, edition or rights state.');
    if (!['DISTINCT_DAILY_TEXT', 'DISTINCT_INTENTIONS_SHARED_CHAPLET', 'SAME_FORM_EACH_DAY'].includes(entry.mode)) errors.push(prefix + 'Unknown prayer structure.');
    if (!entry.components?.length || entry.components.some(c => !c.trim())) errors.push(prefix + 'Missing devotional components.');
    if (entry.publicationAuthorized !== false || entry.doctrinalReview !== 'PENDING' || entry.fullTextRestoration !== 'BLOCKED_PENDING_SOURCE_RIGHTS') errors.push(prefix + 'Invalid draft review state.');
    if (entry.days.length !== 9 || [...entry.days].sort((a,b) => a.day-b.day).some((day,i) => day.day !== i+1)) errors.push(prefix + 'Expected exactly days 1 through 9.');
    for (const day of entry.days) {
      if (!day.editorialTopic?.trim()) errors.push(prefix + 'Missing day topic.');
      if (day.replacementText !== null) errors.push(prefix + 'Protected text must not be inserted in this source-only batch.');
      for (const field of ['title','intention','prayer','reflection']) {
        const value = day.originalFingerprints[field];
        if (field === 'reflection' && value === null) continue;
        if (typeof value !== 'string' || !/^[a-f0-9]{32}$/.test(value)) errors.push(prefix + 'Invalid original ' + field + ' fingerprint on day ' + day.day);
      }
    }
  }
  if (!seen.size) errors.push('Empty batch.');
  return errors;
}

const input = process.argv[2];
if (input) {
  const batch = JSON.parse(readFileSync(resolve(input), 'utf8')) as Batch;
  const errors = validateDraftBatch(batch);
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
  else console.log('Draft structure validated: ' + batch.records.length + ' novenas, ' + batch.records.reduce((n,r)=>n+r.days.length,0) + ' days. No publication authorization or database writes.');
}

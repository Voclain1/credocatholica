# Full content recovery and reverification — December 11, 2026

## Policy
Preserve every existing record, including incorrect and unpublished material, without endorsing it. Recovered is not verified. Keep the original snapshot immutable and private; corrections are separate, individually evidenced revisions. No automatic publication, deletion, seed rerun or production write. Existing public content is not certified by this recovery; serious errors require separately reviewed mitigation.

## Recovery order
1. From the actual deployed environment, identify the exact deployment source/commit and recover any untracked Rosary/navigation code. Save an immutable production PostgreSQL backup (provider snapshot or pg_dump, encrypted private storage), and test restoration in a disposable environment. Do not commit backups to GitHub.
2. Run the explicit read-only content capture using a restricted connection injected securely in that environment. Do not paste credentials into chat, the command line or git.

   ```sh
   pnpm content:recover --output-dir /absolute/private/new-content-snapshot
   ```

   CONTENT_RECOVERY_DATABASE_URL must already be set to the intended database. The command creates a private new directory outside the repository, exports all rows and columns of the 23 known content/migration tables, including draft states, joins, all novena days, lesson records, Scripture sets and metadata. It uses one read-only repeatable-read snapshot. Each table is JSON Lines, with a SHA-256 and row count in the final manifest. Missing expected tables fail; unknown public tables are reported for manual inspection, never silently captured. An incomplete directory without a final manifest is not a complete snapshot. This is not a substitute for a full database/asset backup.
3. Recover original WordPress WXR/DB exports, media and source files if available; preserve them as historical witnesses, not authorities. Recover public sitemap URLs, all linked day/lesson/query variants, Rosary content and media, recording URL/status/body hash and capture timestamp. Compare database rows, live URLs, legacy sources and deployed static content; report every missing item or orphan. Public-site crawl alone cannot recover unpublished records.
4. Reconcile the inventory and prove recovery with matching counts and hashes, a restore exercise, and coverage of all actual deployed content stores, including unknown tables and static assets. Only then declare the entire corpus recovered.
5. Run the database/repository audits on the recovery environment, not by overwriting production.

## Verification register (one entry per text or claim, not merely per page)
Stable record ID and slug, field/day/lesson identifier, original snapshot hash and exact text, content type, claimed source, authoritative source and edition/translation, exact locator and capture date, discrepancy, proposed replacement, reviewer, review date, disposition, approved revision hash. Use statuses RECOVERED_UNVERIFIED, SOURCE_LOCATED, EXACT_MATCH, DISCREPANCY, SOURCE_UNAVAILABLE, DOCTRINAL_REVIEW_REQUIRED, APPROVED or REJECTED. These are proposed register statuses, not a schema migration. Exact match is not equivalent to approval.

## Sequence
- Prayers: every English/Latin text, prayer attribution, variant, usage and claimed indulgence. Verify authoritative editions and distinguish original editorial introductions.
- Novenas: opening/closing prayers, every day, historical origin and intentions; distinguish traditional text from newly composed reflections. No implied guaranteed outcomes.
- Rosary/devotions: mysteries, weekday mapping and legitimate variations; identify ecclesial status and separate devotional claims from doctrine.
- Liturgy/Scripture: exact selected translation, verse segments, psalm versification, lectionary reading selection, dates and calendars. Use the existing exact-source gate; source text match alone does not verify lectionary suitability.
- Saints: names, dates, ecclesial status, historical claims, patronages, source citations, regional observances.
- Catechism/documents: exact reference, issuing authority, edition, quotation versus summary, copyright/permission. Verify formation pathways, lessons and reflections against authoritative sources; label editorial explanations.
- Assets: provenance, rights and permissions. Do not distribute restricted texts or images without permission.

Human qualified doctrinal review remains authoritative. Every correction has a before/after diff; approval and safe rollback are required before a production mutation. No bulk AI paraphrasing of canonical texts.

## Current limitations
The October 22 audit and its evidence are preserved in PR #1. Current public homepage advertises 89 prayers, 27 novenas, 108 saints and 15 pathways; these are not independently reconciled database counts. Production database URL and original exports are not available in this session, and live sitemap retrieval failed. No new production snapshot or corpus verification is claimed. Recovery code is draft and requires disposable-database integration and restore validation; no build or test pass is asserted for the new code.


## Mandatory reproduction queue (owner directive)
Every missing or partially recovered content item must enter the reproduction queue with its stable key, title, original URL/locator, missing fields, recovery attempt evidence and priority. An access-blocked item remains tracked as RECOVERY_ACCESS_PENDING until the relevant recovery source has actually been checked; do not infer that content is lost solely because a database cannot be accessed. Reconcile all sources before certifying completeness.

Generate an exclusive, private JSON queue from the reconciled inventory (keep the inventory and queue outside the public repository):
```sh
pnpm content:queue-reproduction --inventory /private/reconciled-inventory.json --output /private/new-reproduction-queue.json
```
The inventory is a JSON array; each record requires key, domain, title, originalLocator, state (RECOVERED, PARTIAL, MISSING or ACCESS_BLOCKED), missingFields (array of strings) and recoveryEvidence (array of strings). Use one stable key per item or independently recoverable unit, including novena days and lessons. Missing, partial and access-blocked items require identified gaps and evidence. Fully recovered items are excluded from the queue but remain subject to reverification. P1 covers prayers, novenas, devotions, Rosary and liturgy/Scripture. Other domains are P2 by default; elevate individual doctrinally significant issues during review.

Canonical prayers, Scripture, liturgy and authoritative documents must be restored from identifiable permitted sources, never recreated from memory or generated as substitutes. For unrecoverable editorial material, write a new, explicitly identified reconstruction with authoritative citations; do not claim it is identical to the lost text. For partial records, preserve recovered portions in the archive and address missing fields individually. Retain original URLs whenever possible. Where source or permissions are unavailable, keep the entry blocked rather than fabricate or republish. Every reproduction must pass source verification and qualified human review before release. A recovered item found later supersedes the reproduction task only after reconciliation; preserve the task history. The queue does not publish or write to the database.

The queue generator is implemented as a draft; it has not yet been executed on a reconciled production inventory or tested in CI. No actual missing-item count is established.

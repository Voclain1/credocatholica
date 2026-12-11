# Daily Encounter — approved roadmap

Decision date: 11 December 2026.

## Confirmed owner decisions

- Name: **Daily Encounter** (approved explicitly).
- Introduce daily reflections/devotionals grounded in the daily Mass readings and Scripture as a core Catholic companion feature.
- Finish outstanding content restoration, redesign and functional/infrastructure work first. This document is not approval to launch, publish or divert the current restoration sprint.
- Maintain the highest standard of original content and source fidelity: no fabricated, paraphrased or incomplete canonical texts; distinguish original editorial reflections from Scripture and Church teaching.

## Approved feature direction

Daily Mass readings, verse of the day, original doctrinally sound reflection, practical life application, reflection questions, prayer of the day, spiritual challenge, and saint connection when relevant. Avoid generic repeated templates. Future notifications, bookmarks, journaling, sharing and app integration are extensions, not immediate implementation requirements.

## Proposed implementation gates (technical decisions not yet approved)

- Select the intended regional liturgical calendar and approved lectionary edition before authoring; never equate a matching Bible verse with verified Mass reading selection. Retain feast, date, reading set, reference, edition and rights evidence. Handle optional memorials and alternative readings explicitly.
- Use a calendar date plus calendar/reading-set identity, not UTC date alone; support local day boundaries. Do not silently substitute another jurisdiction's reading schedule.
- Separate canonical reading text, attributed quotations, original editorial reflection and original prayer. Source references and doctrinal review are mandatory; confirm permissions before reproducing protected texts.
- Draft, source-check, doctrinal review, approval, scheduled publication and correction/version history. Block unapproved or incomplete devotional entries. Provide an honest unavailable state rather than fabricated fallback content.
- Test calendar boundaries, feast precedence, variant readings, rights restrictions, publication permissions, source links, mobile readability and accessibility. Preserve a clear audit trail and rollback path.

## Sequencing

1. Existing content recovery/reverification and restoration.
2. Sacred Modernism redesign and deployed-source reconciliation.
3. Resolve outstanding functionality and infrastructure issues.
4. Daily Encounter implementation and editorial workflow.
5. Remaining Catholic companion features and mobile app foundation.

No database, application route, scheduler or published content is introduced by this roadmap.

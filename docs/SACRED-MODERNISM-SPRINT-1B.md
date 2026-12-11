# Sacred Modernism — Sprint 1A/1B

## Scope
User-approved direction: mobile-first, clean, colourful Catholic companion. This draft implements homepage, global tokens, responsive header/menu and footer. It is not a complete site redesign or a doctrinal review.

## Design system
- Navy #172B4D; ivory #FAF8F3; white #FFFFFF; burgundy #752B40; Marian blue #416A9B; decorative gold #B48B42, darker gold #846325 for text.
- Colourful resource tiles have dark text on pale backgrounds. The daily feature uses the returned liturgical colour; no fabricated day, season or reading is displayed if unavailable.
- Keep existing font families and canonical route paths. The cross mark is a provisional UI brand mark, not an approved replacement logo.
- Use explicit focus states, visible labels or accessible names, native links/forms, reduced-motion support and mobile-friendly touch controls.

## Release blocker: source/deployment discrepancy
Inspected main at 39e4889d83e33830ed4f191fcd9b70e3dd0ae415 and fix/content-source-integrity at dbb6dc33feec6ebb2431e1361334eba19682ee9a. The live site has a different homepage, /rosary with guided stepper, and mobile navigation absent from the inspected main source. The live homepage also showed Saturday/Joyful on Friday 2026-12-11, while /rosary showed Sorrowful.
Do not deploy this branch or merge it into a production-triggering branch until the exact deployed commit/tree and any uncommitted deployment source have been recovered and reconciled. Do not create a substitute Rosary route or silently remove live capabilities. Port the design onto the recovered baseline, preserving URLs, search, navigation, Rosary, content, and reading interactions. Record the actual deployed revision.
The current UTC date strategy remains unchanged; date/timezone and Rosary accuracy require a separately tested correction on the real deployment baseline.

## Acceptance gates (not yet verified)
1. Confirm deployed-source parity; inventory all public routes and compare route/link and feature coverage.
2. Run pnpm lint, pnpm typecheck, pnpm build, pnpm platform:test and pnpm test:liturgy against the reconciled revision, using safe test/preview configuration.
3. Browser screenshots at 320, 375, 390, 768, 1024, 1440px; no overflow, clipped text, overlapping menu or horizontal scrolling.
4. Verify keyboard navigation, Escape and focus restoration for mobile menu, search form, 44px targets, colour contrast (WCAG AA), 200% zoom, reduced motion and print.
5. Test all daily theme variants and FOUND, EMPTY, ERROR cases. Validate source-provided dates and headings, no invented celebrations.
6. Verify canonical routes, metadata, sitemap, robots, and public content access; compare preview with production. Keep production data untouched.
7. Obtain visual review and explicit merge/release sign-off after passing gates.

## Out of scope
All detail pages, actual Rosary implementation, dark mode, personalisation, Bible, mobile app, content editing, database migrations and production release. No canonical prayer, Scripture or doctrine changes in this draft.

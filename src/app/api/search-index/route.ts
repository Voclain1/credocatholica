import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withBuildFallback } from '@/lib/build-fallback';

/**
 * Static search index for the client-side /search page.
 *
 * Previously every /search?q=... request ran seven Prisma queries
 * server-side (private, no-store, uncacheable). This route handler is
 * prerendered once and ISR-regenerated every 24h; the browser downloads
 * the index from the CDN and filters locally, so search costs no
 * function CPU per query.
 *
 * Field selection mirrors performGlobalSearch (src/lib/search/service.ts):
 * same published-only scope, same searchable fields, same snippets and
 * hrefs. Searchable body text is capped per item to bound index size;
 * matches deep inside very long texts beyond the cap will not surface
 * here (the /api/search endpoint remains available unchanged).
 */
export const revalidate = 86400;

const SEARCH_TEXT_CAP = 4000;

export interface SearchIndexItem {
  id: string;
  title: string;
  slug: string;
  type: 'SAINT' | 'PRAYER' | 'NOVENA' | 'CATECHISM' | 'CHURCH_DOCUMENT' | 'FORMATION_PATHWAY' | 'FORMATION_LESSON';
  typeLabel: string;
  snippet: string;
  href: string;
  searchText: string;
}

function cap(parts: (string | null | undefined)[]): string {
  return parts
    .filter((p): p is string => !!p)
    .join('\n')
    .slice(0, SEARCH_TEXT_CAP)
    .toLowerCase();
}

async function buildIndex(): Promise<SearchIndexItem[]> {
  const [saints, prayers, novenas, catechismEntries, churchDocuments, formationPathways, formationLessons] =
    await Promise.all([
      prisma.saint.findMany({ where: { publicationStatus: 'PUBLISHED' } }),
      prisma.prayer.findMany({ where: { publicationStatus: 'PUBLISHED' } }),
      prisma.novena.findMany({ where: { publicationStatus: 'PUBLISHED' } }),
      prisma.catechismEntry.findMany({ where: { publicationStatus: 'PUBLISHED' } }),
      prisma.churchDocument.findMany({ where: { publicationStatus: 'PUBLISHED' } }),
      prisma.formationPathway.findMany({ where: { publicationStatus: 'PUBLISHED' } }),
      prisma.formationLesson.findMany({
        where: { module: { pathway: { publicationStatus: 'PUBLISHED' } } },
        include: { module: { include: { pathway: true } } },
      }),
    ]);

  const items: SearchIndexItem[] = [];

  for (const s of saints) {
    items.push({
      id: s.id,
      title: s.name,
      slug: s.slug,
      type: 'SAINT',
      typeLabel: 'Saint Biography',
      snippet: s.titleTeaser || s.biography.slice(0, 140) + '...',
      href: `/saints/${s.slug}`,
      searchText: cap([s.name, s.fullName, s.biography]),
    });
  }

  for (const p of prayers) {
    items.push({
      id: p.id,
      title: p.title,
      slug: p.slug,
      type: 'PRAYER',
      typeLabel: 'Catholic Prayer',
      snippet: p.bodyText.slice(0, 140) + '...',
      href: `/prayers/${p.slug}`,
      searchText: cap([p.title, p.latinTitle, p.bodyText]),
    });
  }

  for (const n of novenas) {
    items.push({
      id: n.id,
      title: n.title,
      slug: n.slug,
      type: 'NOVENA',
      typeLabel: '9-Day Novena',
      snippet: n.summary.slice(0, 140) + '...',
      href: `/novenas/${n.slug}`,
      searchText: cap([n.title, n.summary]),
    });
  }

  for (const c of catechismEntries) {
    items.push({
      id: c.id,
      title: c.title,
      slug: c.slug,
      type: 'CATECHISM',
      typeLabel: `Catechism (CCC ${c.paragraphStart}-${c.paragraphEnd})`,
      snippet: c.bodyText.slice(0, 140) + '...',
      href: `/catechism/${c.slug}`,
      searchText: cap([c.title, c.bodyText]),
    });
  }

  for (const doc of churchDocuments) {
    items.push({
      id: doc.id,
      title: doc.title,
      slug: doc.slug,
      type: 'CHURCH_DOCUMENT',
      typeLabel: 'Church Document',
      snippet: doc.summary.slice(0, 140) + '...',
      href: `/church-documents/${doc.slug}`,
      searchText: cap([doc.title, doc.latinTitle, doc.summary]),
    });
  }

  for (const fp of formationPathways) {
    items.push({
      id: fp.id,
      title: fp.title,
      slug: fp.slug,
      type: 'FORMATION_PATHWAY',
      typeLabel: 'Formation Pathway',
      snippet: fp.summary.slice(0, 140) + '...',
      href: `/learn/${fp.slug}`,
      searchText: cap([fp.title, fp.summary]),
    });
  }

  for (const fl of formationLessons) {
    items.push({
      id: fl.id,
      title: fl.title,
      slug: fl.slug,
      type: 'FORMATION_LESSON',
      typeLabel: 'Formation Lesson',
      snippet: fl.summary.slice(0, 140) + '...',
      href: `/learn/${fl.module.pathway.slug}/${fl.module.slug}/${fl.slug}`,
      searchText: cap([fl.title, fl.summary, fl.bodyText]),
    });
  }

  return items;
}

export async function GET() {
  const items = await withBuildFallback(buildIndex, []);
  return NextResponse.json(
    { items },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
      },
    },
  );
}

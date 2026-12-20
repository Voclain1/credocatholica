import { prisma } from '@/lib/prisma';

export interface SearchResultItem {
  id: string;
  title: string;
  slug: string;
  type: 'SAINT' | 'PRAYER' | 'NOVENA' | 'CATECHISM' | 'CHURCH_DOCUMENT' | 'FORMATION_PATHWAY' | 'FORMATION_LESSON';
  typeLabel: string;
  snippet: string;
  href: string;
  exactTitleMatch?: boolean;
}

export async function performGlobalSearch(query: string, typeFilter?: string): Promise<SearchResultItem[]> {
  const q = query.trim();
  if (!q || q.length < 2) return [];

  const rawResults: SearchResultItem[] = [];

  const [saints, prayers, novenas, catechismEntries, churchDocuments, formationPathways, formationLessons] =
    await Promise.all([
      (!typeFilter || typeFilter === 'SAINT')
        ? prisma.saint.findMany({
            where: {
              publicationStatus: 'PUBLISHED',
              OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { fullName: { contains: q, mode: 'insensitive' } },
                { biography: { contains: q, mode: 'insensitive' } },
              ],
            },
            take: 10,
          })
        : Promise.resolve([]),
      (!typeFilter || typeFilter === 'PRAYER')
        ? prisma.prayer.findMany({
            where: {
              publicationStatus: 'PUBLISHED',
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { latinTitle: { contains: q, mode: 'insensitive' } },
                { bodyText: { contains: q, mode: 'insensitive' } },
              ],
            },
            take: 10,
          })
        : Promise.resolve([]),
      (!typeFilter || typeFilter === 'NOVENA')
        ? prisma.novena.findMany({
            where: {
              publicationStatus: 'PUBLISHED',
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { summary: { contains: q, mode: 'insensitive' } },
              ],
            },
            take: 10,
          })
        : Promise.resolve([]),
      (!typeFilter || typeFilter === 'CATECHISM')
        ? prisma.catechismEntry.findMany({
            where: {
              publicationStatus: 'PUBLISHED',
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { bodyText: { contains: q, mode: 'insensitive' } },
              ],
            },
            take: 10,
          })
        : Promise.resolve([]),
      (!typeFilter || typeFilter === 'CHURCH_DOCUMENT')
        ? prisma.churchDocument.findMany({
            where: {
              publicationStatus: 'PUBLISHED',
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { latinTitle: { contains: q, mode: 'insensitive' } },
                { summary: { contains: q, mode: 'insensitive' } },
              ],
            },
            take: 10,
          })
        : Promise.resolve([]),
      (!typeFilter || typeFilter === 'FORMATION_PATHWAY')
        ? prisma.formationPathway.findMany({
            where: {
              publicationStatus: 'PUBLISHED',
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { summary: { contains: q, mode: 'insensitive' } },
              ],
            },
            take: 10,
          })
        : Promise.resolve([]),
      (!typeFilter || typeFilter === 'FORMATION_LESSON')
        ? prisma.formationLesson.findMany({
            where: {
              module: {
                pathway: {
                  publicationStatus: 'PUBLISHED',
                },
              },
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { summary: { contains: q, mode: 'insensitive' } },
                { bodyText: { contains: q, mode: 'insensitive' } },
              ],
            },
            include: {
              module: {
                include: {
                  pathway: true,
                },
              },
            },
            take: 10,
          })
        : Promise.resolve([]),
    ]);

  for (const s of saints) {
    rawResults.push({
      id: s.id,
      title: s.name,
      slug: s.slug,
      type: 'SAINT',
      typeLabel: 'Saint Biography',
      snippet: s.titleTeaser || s.biography.slice(0, 140) + '...',
      href: `/saints/${s.slug}`,
    });
  }

  for (const p of prayers) {
    rawResults.push({
      id: p.id,
      title: p.title,
      slug: p.slug,
      type: 'PRAYER',
      typeLabel: 'Catholic Prayer',
      snippet: p.bodyText.slice(0, 140) + '...',
      href: `/prayers/${p.slug}`,
    });
  }

  for (const n of novenas) {
    rawResults.push({
      id: n.id,
      title: n.title,
      slug: n.slug,
      type: 'NOVENA',
      typeLabel: '9-Day Novena',
      snippet: n.summary.slice(0, 140) + '...',
      href: `/novenas/${n.slug}`,
    });
  }

  for (const c of catechismEntries) {
    rawResults.push({
      id: c.id,
      title: c.title,
      slug: c.slug,
      type: 'CATECHISM',
      typeLabel: `Catechism (CCC ${c.paragraphStart}-${c.paragraphEnd})`,
      snippet: c.bodyText.slice(0, 140) + '...',
      href: `/catechism/${c.slug}`,
    });
  }

  for (const doc of churchDocuments) {
    rawResults.push({
      id: doc.id,
      title: doc.title,
      slug: doc.slug,
      type: 'CHURCH_DOCUMENT',
      typeLabel: 'Church Document',
      snippet: doc.summary.slice(0, 140) + '...',
      href: `/church-documents/${doc.slug}`,
    });
  }

  for (const fp of formationPathways) {
    rawResults.push({
      id: fp.id,
      title: fp.title,
      slug: fp.slug,
      type: 'FORMATION_PATHWAY',
      typeLabel: 'Formation Pathway',
      snippet: fp.summary.slice(0, 140) + '...',
      href: `/learn/${fp.slug}`,
    });
  }

  for (const fl of formationLessons) {
    rawResults.push({
      id: fl.id,
      title: fl.title,
      slug: fl.slug,
      type: 'FORMATION_LESSON',
      typeLabel: 'Formation Lesson',
      snippet: fl.summary.slice(0, 140) + '...',
      href: `/learn/${fl.module.pathway.slug}/${fl.module.slug}/${fl.slug}`,
    });
  }

  // Rank results: Exact title matches first, then startsWith title matches, then contains
  const lowerQ = q.toLowerCase();
  return rawResults.sort((a, b) => {
    const aTitle = a.title.toLowerCase();
    const bTitle = b.title.toLowerCase();

    const aExact = aTitle === lowerQ;
    const bExact = bTitle === lowerQ;
    if (aExact && !bExact) return -1;
    if (!aExact && bExact) return 1;

    const aStarts = aTitle.startsWith(lowerQ);
    const bStarts = bTitle.startsWith(lowerQ);
    if (aStarts && !bStarts) return -1;
    if (!aStarts && bStarts) return 1;

    const aTitleContains = aTitle.includes(lowerQ);
    const bTitleContains = bTitle.includes(lowerQ);
    if (aTitleContains && !bTitleContains) return -1;
    if (!aTitleContains && bTitleContains) return 1;

    return a.title.localeCompare(b.title);
  });
}

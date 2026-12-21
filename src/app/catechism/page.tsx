import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { CatechismListing, CatechismListingView } from '@/components/listing/CatechismListing';
import { prisma } from '@/lib/prisma';
import { withBuildFallback } from '@/lib/build-fallback';

// Static ISR listing: the full published list is prerendered and cached at
// the CDN for 24h. ?pillar= filtering happens in the browser
// (CatechismListing) instead of forcing a dynamic render per request.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Catechism of the Catholic Church — Reference & Pillars',
  description:
    'Explore canonical references to the Catechism of the Catholic Church across the Four Pillars: Profession of Faith, Sacraments, Life in Christ, and Christian Prayer.',
};

export default async function CatechismIndexPage() {
  const catechismEntries = await withBuildFallback(
    () =>
      prisma.catechismEntry.findMany({
        where: { publicationStatus: 'PUBLISHED' },
        orderBy: { paragraphStart: 'asc' },
      }),
    [],
  );

  const entryItems = catechismEntries.map((cat) => ({
    id: cat.id,
    title: cat.title,
    slug: cat.slug,
    paragraphStart: cat.paragraphStart,
    paragraphEnd: cat.paragraphEnd,
    pillar: cat.pillar as string | null,
    summary: cat.bodyText,
  }));

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <EditorialSectionHeader
          kicker="Magisterial Reference"
          title="Catechism of the Catholic Church"
          subtitle="A structured reference library of canonical Catechism paragraph references, organized according to the Four Pillars of Catholic Doctrine."
        />

        <Suspense fallback={<CatechismListingView entries={entryItems} pillarFilter="" />}>
          <CatechismListing entries={entryItems} />
        </Suspense>
      </Container>
    </div>
  );
}

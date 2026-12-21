import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { SearchClient } from '@/components/listing/SearchClient';

// Static page: search runs in the browser over the ISR-cached
// /api/search-index instead of seven Prisma queries per request.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Search Library & Devotions — CredoCatholica',
  description: 'Search across Catholic saints, traditional prayers, 9-day novenas, Catechism entries, Church documents, and formation pathways on CredoCatholica.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function SearchPage() {
  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <div style={{ maxWidth: '44rem', margin: '0 auto' }}>
          <EditorialSectionHeader
            kicker="Universal Search"
            title="Search CredoCatholica"
            subtitle="Search saints, prayers, novenas, Catechism paragraphs, Church documents, and formation topics."
            centered
          />

          <Suspense fallback={null}>
            <SearchClient />
          </Suspense>
        </div>
      </Container>
    </div>
  );
}

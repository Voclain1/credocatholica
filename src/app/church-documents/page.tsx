import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { DocumentsListing, DocumentsListingView } from '@/components/listing/DocumentsListing';
import { prisma } from '@/lib/prisma';
import { withBuildFallback } from '@/lib/build-fallback';

// Static ISR listing: the full published list is prerendered and cached at
// the CDN for 24h. ?type= filtering happens in the browser
// (DocumentsListing) instead of forcing a dynamic render per request.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Church Documents Treasury — Conciliar & Papal Magisterium',
  description:
    'Explore authoritative Church documents, Vatican II conciliar constitutions, papal encyclicals, and apostolic exhortations on CredoCatholica.',
};

export default async function ChurchDocumentsIndexPage() {
  const documents = await withBuildFallback(
    () =>
      prisma.churchDocument.findMany({
        where: { publicationStatus: 'PUBLISHED' },
        orderBy: { title: 'asc' },
      }),
    [],
  );

  const documentItems = documents.map((doc) => ({
    id: doc.id,
    title: doc.title,
    slug: doc.slug,
    documentType: doc.documentType as string,
    author: doc.issuingAuthority || doc.latinTitle || undefined,
    promulgatedDate: doc.promulgationDate ? new Date(doc.promulgationDate).getFullYear().toString() : undefined,
    summary: doc.summary,
  }));

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <EditorialSectionHeader
          kicker="Magisterial Treasury"
          title="Church Documents & Magisterium"
          subtitle="A canonical reference repository of solemn conciliar constitutions, papal encyclicals, apostolic letters, and magisterial declarations."
        />

        <Suspense fallback={<DocumentsListingView documents={documentItems} typeFilter="" />}>
          <DocumentsListing documents={documentItems} />
        </Suspense>
      </Container>
    </div>
  );
}

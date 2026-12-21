import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { SaintsListing, SaintsListingView } from '@/components/listing/SaintsListing';
import { prisma } from '@/lib/prisma';
import { withBuildFallback } from '@/lib/build-fallback';

// Static ISR listing: the full published list is prerendered and cached at
// the CDN for 24h. ?q= / ?letter= / ?patronage= filtering happens in the
// browser (SaintsListing) instead of forcing a dynamic render per request.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Catholic Saints Library — Biographies, Patronages & Feast Days',
  description:
    'Explore the canonical Catholic Saints library on CredoCatholica, featuring factual biographies, patronages, vocations, feast days, and associated prayers.',
};

export default async function SaintsIndexPage() {
  const [saints, patronages] = await withBuildFallback(
    () =>
      Promise.all([
        prisma.saint.findMany({
          where: { publicationStatus: 'PUBLISHED' },
          include: {
            patronages: { include: { patronage: true } },
            vocations: { include: { vocation: true } },
          },
          orderBy: { name: 'asc' },
        }),
        prisma.patronage.findMany({
          orderBy: { name: 'asc' },
        }),
      ]),
    [[], []],
  );

  const saintItems = saints.map((saint) => ({
    id: saint.id,
    name: saint.name,
    fullName: saint.fullName,
    biography: saint.biography,
    slug: saint.slug,
    feastDateMonth: saint.feastDateMonth,
    feastDateDay: saint.feastDateDay,
    primaryImageUrl: saint.primaryImageUrl,
    isDoctorOfTheChurch: saint.isDoctorOfTheChurch,
    isMartyr: saint.isMartyr,
    birthYear: saint.birthYear,
    deathYear: saint.deathYear,
    patronages: saint.patronages.map((p) => ({
      name: p.patronage.name,
      slug: p.patronage.slug,
    })),
  }));
  const patronageItems = patronages.map((p) => ({ id: p.id, name: p.name, slug: p.slug }));

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <EditorialSectionHeader
          kicker="Sanctorale Treasury"
          title="Catholic Saints & Hagiography"
          subtitle="A canonical reference repository of holy men and women who witnessed to Jesus Christ through heroic virtue, martyrdom, and dedicated vocations."
        />

        <Suspense
          fallback={
            <SaintsListingView
              saints={saintItems}
              patronages={patronageItems}
              q=""
              letter=""
              patronageSlug=""
            />
          }
        >
          <SaintsListing saints={saintItems} patronages={patronageItems} />
        </Suspense>
      </Container>
    </div>
  );
}

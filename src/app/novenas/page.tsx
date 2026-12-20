import React from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { NovenaCard } from '@/components/ui/NovenaCard';
import { prisma } from '@/lib/prisma';
import { withBuildFallback } from '@/lib/build-fallback';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Catholic Novenas Library — 9-Day Devotions & Prayers',
  description:
    'Pray traditional Catholic 9-day novenas on CredoCatholica, including the Novena to the Holy Spirit, Divine Mercy Novena, Saint Joseph Novena, and Saint Jude Novena.',
};

export default async function NovenasIndexPage() {
  const novenas = await withBuildFallback(() => prisma.novena.findMany({
    where: { publicationStatus: 'PUBLISHED' },
    include: {
      saint: true,
      days: { orderBy: { dayNumber: 'asc' } },
    },
    orderBy: { title: 'asc' },
  }), []);

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <EditorialSectionHeader
          kicker="Devotional Treasury"
          title="Catholic Novenas Library"
          subtitle="A canonical treasury of traditional nine-day novenas, structured with ordered daily intentions, exact prayer text, and complete day navigation."
        />

        {/* Novenas Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {novenas.map((novena) => (
            <NovenaCard
              key={novena.id}
              title={novena.title}
              slug={novena.slug}
              saintName={novena.saint?.name}
              saintSlug={novena.saint?.slug}
              summary={novena.summary}
              daysCount={novena.days.length || 9}
            />
          ))}
        </div>
      </Container>
    </div>
  );
}


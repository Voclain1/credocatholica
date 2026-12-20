import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { CatechismCard } from '@/components/ui/CatechismCard';
import { prisma } from '@/lib/prisma';
import { CatechismPillar } from '@/generated/prisma/client';

export const metadata: Metadata = {
  title: 'Catechism of the Catholic Church — Reference & Pillars',
  description:
    'Explore canonical references to the Catechism of the Catholic Church across the Four Pillars: Profession of Faith, Sacraments, Life in Christ, and Christian Prayer.',
};

export default async function CatechismIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ pillar?: string }>;
}) {
  const params = await searchParams;
  const pillarFilter = params.pillar?.trim().toUpperCase() || '';

  const whereClause: any = {
    publicationStatus: 'PUBLISHED',
  };

  if (pillarFilter && Object.values(CatechismPillar).includes(pillarFilter as CatechismPillar)) {
    whereClause.pillar = pillarFilter as CatechismPillar;
  }

  const catechismEntries = await prisma.catechismEntry.findMany({
    where: whereClause,
    orderBy: { paragraphStart: 'asc' },
  });

  const pillars: { key: CatechismPillar; label: string }[] = [
    { key: 'PART_1_PROFESSION_OF_FAITH', label: 'Part 1: Creed' },
    { key: 'PART_2_SACRAMENTS', label: 'Part 2: Sacraments' },
    { key: 'PART_3_LIFE_IN_CHRIST', label: 'Part 3: Morality' },
    { key: 'PART_4_CHRISTIAN_PRAYER', label: 'Part 4: Prayer' },
  ];

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <EditorialSectionHeader
          kicker="Magisterial Reference"
          title="Catechism of the Catholic Church"
          subtitle="A structured reference library of canonical Catechism paragraph references, organized according to the Four Pillars of Catholic Doctrine."
        />

        {/* Pillar Filter Tabs */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            justifyContent: 'center',
            marginBottom: '2.5rem',
          }}
        >
          <Link
            href="/catechism"
            style={{
              padding: '0.375rem 0.875rem',
              borderRadius: '2px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              textDecoration: 'none',
              fontFamily: 'var(--font-sans)',
              border: '1px solid var(--parchment-border)',
              backgroundColor: !pillarFilter ? 'var(--color-primary)' : 'var(--parchment-surface)',
              color: !pillarFilter ? '#ffffff' : 'var(--color-primary)',
            }}
          >
            All Pillars
          </Link>
          {pillars.map((p) => (
            <Link
              key={p.key}
              href={`/catechism?pillar=${p.key}`}
              style={{
                padding: '0.375rem 0.875rem',
                borderRadius: '2px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                textDecoration: 'none',
                fontFamily: 'var(--font-sans)',
                border: '1px solid var(--parchment-border)',
                backgroundColor: pillarFilter === p.key ? 'var(--color-primary)' : 'var(--parchment-surface)',
                color: pillarFilter === p.key ? '#ffffff' : 'var(--color-primary)',
              }}
            >
              {p.label}
            </Link>
          ))}
        </div>

        {/* Entries List */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {catechismEntries.map((cat) => {
            const pRef = cat.paragraphStart === cat.paragraphEnd ? `${cat.paragraphStart}` : `${cat.paragraphStart}–${cat.paragraphEnd}`;
            return (
              <CatechismCard
                key={cat.id}
                title={cat.title}
                slug={cat.slug}
                paragraphRef={pRef}
                pillar={cat.pillar?.replace(/_/g, ' ')}
                summary={cat.bodyText}
              />
            );
          })}
        </div>
      </Container>
    </div>
  );
}


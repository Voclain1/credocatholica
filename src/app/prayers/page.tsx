import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { PrayerCard } from '@/components/ui/PrayerCard';
import { SacredBadge } from '@/components/ui/SacredBadge';
import { prisma } from '@/lib/prisma';
import { PrayerType } from '@/generated/prisma/client';

export const metadata: Metadata = {
  title: 'Catholic Prayers Library — Traditional Prayers & Devotions',
  description:
    'Browse traditional Catholic prayers, Marian devotions, creeds, litanies, and basic prayers with faithful traditional texts and documented provenance.',
};

export default async function PrayersIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const typeFilter = params.type?.trim().toUpperCase() || '';

  const whereClause: any = {
    publicationStatus: 'PUBLISHED',
  };

  if (typeFilter && Object.values(PrayerType).includes(typeFilter as PrayerType)) {
    whereClause.prayerType = typeFilter as PrayerType;
  }

  const prayers = await prisma.prayer.findMany({
    where: whereClause,
    include: {
      saints: { include: { saint: true } },
    },
    orderBy: { title: 'asc' },
  });

  const prayerTypes: PrayerType[] = [
    'BASIC',
    'MARIAN',
    'CREED',
    'DEVOTIONAL',
    'LITURGICAL',
    'CHAPLET',
    'LITANY',
    'NOVENA_PRAYER',
  ];

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <EditorialSectionHeader
          kicker="Devotional Treasury"
          title="Catholic Prayers & Formulas"
          subtitle="A canonical repository of Catholic prayers, ancient creeds, Marian antiphons, and traditional formulas preserved in faithful wording."
        />

        {/* Dedicated Rosary Highlight Banner */}
        <div
          style={{
            maxWidth: '44rem',
            margin: '0 auto 2.5rem',
            padding: '1.25rem 1.5rem',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--parchment-border)',
            borderLeft: '3px solid var(--color-secondary)',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-secondary)', fontFamily: 'var(--font-sans)' }}>
              Interactive Marian Devotion
            </span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.375rem', margin: '0.25rem 0 0.25rem', color: 'var(--color-primary)' }}>
              The Most Holy Rosary
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', margin: 0, fontFamily: 'var(--font-sans)' }}>
              Guided stepper & full devotional text for Joyful, Sorrowful, Glorious & Luminous Mysteries.
            </p>
          </div>
          <Link
            href="/rosary"
            style={{
              padding: '0.625rem 1.25rem',
              borderRadius: '4px',
              backgroundColor: 'var(--color-secondary)',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.875rem',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              fontFamily: 'var(--font-sans)',
            }}
          >
            Pray the Rosary &rarr;
          </Link>
        </div>

        {/* Filter Tabs */}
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
            href="/prayers"
            style={{
              padding: '0.375rem 0.875rem',
              borderRadius: '2px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              textDecoration: 'none',
              fontFamily: 'var(--font-sans)',
              border: '1px solid var(--parchment-border)',
              backgroundColor: !typeFilter ? 'var(--color-primary)' : 'var(--parchment-surface)',
              color: !typeFilter ? '#ffffff' : 'var(--color-primary)',
            }}
          >
            All Prayers
          </Link>
          {prayerTypes.map((t) => (
            <Link
              key={t}
              href={`/prayers?type=${t}`}
              style={{
                padding: '0.375rem 0.875rem',
                borderRadius: '2px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                textDecoration: 'none',
                fontFamily: 'var(--font-sans)',
                border: '1px solid var(--parchment-border)',
                backgroundColor: typeFilter === t ? 'var(--color-primary)' : 'var(--parchment-surface)',
                color: typeFilter === t ? '#ffffff' : 'var(--color-primary)',
              }}
            >
              {t.replace(/_/g, ' ')}
            </Link>
          ))}
        </div>

        {/* Prayers Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {prayers.map((prayer) => (
            <PrayerCard
              key={prayer.id}
              title={prayer.title}
              latinTitle={prayer.latinTitle}
              slug={prayer.slug}
              category={prayer.prayerType.replace(/_/g, ' ')}
              hasLatin={!!prayer.latinTitle || !!prayer.latinText}
              excerpt={prayer.bodyText}
            />
          ))}
        </div>
      </Container>
    </div>
  );
}


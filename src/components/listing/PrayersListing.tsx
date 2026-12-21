'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PrayerCard } from '@/components/ui/PrayerCard';

/**
 * Client-side filtering for the statically prerendered /prayers listing.
 * The ?type= filter that used to force a dynamic server render + Prisma
 * query on every request now runs in the browser over the full published
 * list shipped once by the ISR page (24h).
 */

export interface PrayerListItem {
  id: string;
  title: string;
  latinTitle: string | null;
  slug: string;
  prayerType: string;
  hasLatin: boolean;
  excerpt: string;
}

const PRAYER_TYPES = [
  'BASIC',
  'MARIAN',
  'CREED',
  'DEVOTIONAL',
  'LITURGICAL',
  'CHAPLET',
  'LITANY',
  'NOVENA_PRAYER',
];

export function PrayersListingView({
  prayers,
  typeFilter,
}: {
  prayers: PrayerListItem[];
  typeFilter: string;
}) {
  return (
    <>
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
          prefetch={false}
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
        {PRAYER_TYPES.map((t) => (
          <Link
            prefetch={false}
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
            hasLatin={prayer.hasLatin}
            excerpt={prayer.excerpt}
          />
        ))}
      </div>
    </>
  );
}

export function PrayersListing({ prayers }: { prayers: PrayerListItem[] }) {
  const searchParams = useSearchParams();
  const raw = searchParams.get('type')?.trim().toUpperCase() || '';
  const typeFilter = PRAYER_TYPES.includes(raw) ? raw : '';
  const filtered = typeFilter
    ? prayers.filter((p) => p.prayerType === typeFilter)
    : prayers;

  return <PrayersListingView prayers={filtered} typeFilter={typeFilter} />;
}

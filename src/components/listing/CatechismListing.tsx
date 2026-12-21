'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CatechismCard } from '@/components/ui/CatechismCard';

/**
 * Client-side filtering for the statically prerendered /catechism listing.
 * The ?pillar= filter that used to force a dynamic server render + Prisma
 * query on every request now runs in the browser over the full published
 * list shipped once by the ISR page (24h).
 */

export interface CatechismListItem {
  id: string;
  title: string;
  slug: string;
  paragraphStart: number;
  paragraphEnd: number;
  pillar: string | null;
  summary: string;
}

const PILLARS: { key: string; label: string }[] = [
  { key: 'PART_1_PROFESSION_OF_FAITH', label: 'Part 1: Creed' },
  { key: 'PART_2_SACRAMENTS', label: 'Part 2: Sacraments' },
  { key: 'PART_3_LIFE_IN_CHRIST', label: 'Part 3: Morality' },
  { key: 'PART_4_CHRISTIAN_PRAYER', label: 'Part 4: Prayer' },
];

export function CatechismListingView({
  entries,
  pillarFilter,
}: {
  entries: CatechismListItem[];
  pillarFilter: string;
}) {
  return (
    <>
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
          prefetch={false}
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
        {PILLARS.map((p) => (
          <Link
            prefetch={false}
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
        {entries.map((cat) => {
          const pRef = cat.paragraphStart === cat.paragraphEnd ? `${cat.paragraphStart}` : `${cat.paragraphStart}–${cat.paragraphEnd}`;
          return (
            <CatechismCard
              key={cat.id}
              title={cat.title}
              slug={cat.slug}
              paragraphRef={pRef}
              pillar={cat.pillar?.replace(/_/g, ' ')}
              summary={cat.summary}
            />
          );
        })}
      </div>
    </>
  );
}

export function CatechismListing({ entries }: { entries: CatechismListItem[] }) {
  const searchParams = useSearchParams();
  const raw = searchParams.get('pillar')?.trim().toUpperCase() || '';
  const pillarFilter = PILLARS.some((p) => p.key === raw) ? raw : '';
  const filtered = pillarFilter
    ? entries.filter((e) => e.pillar === pillarFilter)
    : entries;

  return <CatechismListingView entries={filtered} pillarFilter={pillarFilter} />;
}

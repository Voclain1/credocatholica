'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SaintCard } from '@/components/ui/SaintCard';

/**
 * Client-side filtering for the statically prerendered /saints listing.
 * The server page ships the full published list once (ISR, 24h); the
 * ?q= / ?letter= / ?patronage= filters that used to force a dynamic
 * server render + Prisma query on every request now run in the browser
 * with the same matching rules as the old Prisma where-clause.
 */

export interface SaintListItem {
  id: string;
  name: string;
  fullName: string | null;
  biography: string;
  slug: string;
  feastDateMonth: number | null;
  feastDateDay: number | null;
  primaryImageUrl: string | null;
  isDoctorOfTheChurch: boolean;
  isMartyr: boolean;
  birthYear: string | null;
  deathYear: string | null;
  patronages: { name: string; slug: string }[];
}

export interface PatronageListItem {
  id: string;
  name: string;
  slug: string;
}

const MONTH_NAMES = [
  '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function SaintsListingView({
  saints,
  patronages,
  q,
  letter,
  patronageSlug,
}: {
  saints: SaintListItem[];
  patronages: PatronageListItem[];
  q: string;
  letter: string;
  patronageSlug: string;
}) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  return (
    <>
      {/* Alphabet Filter Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.25rem',
          justifyContent: 'center',
          marginBottom: '2rem',
          padding: '0.75rem',
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--parchment-border)',
          borderRadius: '4px',
        }}
      >
        <Link
          prefetch={false}
          href="/saints"
          style={{
            padding: '0.25rem 0.625rem',
            borderRadius: '2px',
            fontSize: '0.8125rem',
            fontWeight: 600,
            textDecoration: 'none',
            fontFamily: 'var(--font-sans)',
            backgroundColor: !letter ? 'var(--color-primary)' : 'transparent',
            color: !letter ? '#ffffff' : 'var(--color-text)',
          }}
        >
          All
        </Link>
        {alphabet.map((char) => (
          <Link
            prefetch={false}
            key={char}
            href={`/saints?letter=${char}`}
            style={{
              padding: '0.25rem 0.5rem',
              borderRadius: '2px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              textDecoration: 'none',
              fontFamily: 'var(--font-sans)',
              backgroundColor: letter === char ? 'var(--color-primary)' : 'transparent',
              color: letter === char ? '#ffffff' : 'var(--color-text)',
            }}
          >
            {char}
          </Link>
        ))}
      </div>

      {/* Patronages Pills */}
      {patronages.length > 0 && (
        <div style={{ marginBottom: '2.5rem' }}>
          <h2
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--color-text-muted)',
              marginBottom: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            Filter by Patronage
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
            {patronages.map((p) => (
              <Link
                prefetch={false}
                key={p.id}
                href={`/saints?patronage=${p.slug}`}
                style={{
                  padding: '0.25rem 0.625rem',
                  borderRadius: '2px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  fontFamily: 'var(--font-sans)',
                  border: '1px solid var(--parchment-border)',
                  backgroundColor: patronageSlug === p.slug ? 'var(--color-secondary)' : 'var(--parchment-surface)',
                  color: patronageSlug === p.slug ? '#ffffff' : 'var(--color-primary)',
                }}
              >
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Saints Grid */}
      {saints.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '4rem 1rem',
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            border: '1px solid var(--parchment-border)',
          }}
        >
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1.0625rem', fontFamily: 'var(--font-sans)' }}>
            No saints found matching your filter selection.
          </p>
          <Link
            prefetch={false}
            href="/saints"
            style={{
              display: 'inline-block',
              marginTop: '1rem',
              color: 'var(--color-primary)',
              fontWeight: 600,
              fontFamily: 'var(--font-sans)',
            }}
          >
            Reset Filters →
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {saints.map((saint) => {
            const feastStr =
              saint.feastDateMonth && saint.feastDateDay
                ? `${MONTH_NAMES[saint.feastDateMonth]} ${saint.feastDateDay}`
                : null;
            const patronagesStr = saint.patronages.map((p) => p.name).join(', ');

            return (
              <SaintCard
                key={saint.id}
                title={saint.name}
                feastDate={feastStr}
                patronage={patronagesStr || null}
                imageUrl={saint.primaryImageUrl}
                slug={saint.slug}
                isDoctor={saint.isDoctorOfTheChurch}
                isMartyr={saint.isMartyr}
                century={saint.birthYear && saint.deathYear ? `${saint.birthYear}–${saint.deathYear}` : saint.deathYear ? `d. ${saint.deathYear}` : null}
                summary={saint.biography}
              />
            );
          })}
        </div>
      )}
      {/* q is part of the filter state but has no dedicated UI control,
          matching the previous server-rendered page. */}
      <span hidden data-q={q} />
    </>
  );
}

export function SaintsListing({
  saints,
  patronages,
}: {
  saints: SaintListItem[];
  patronages: PatronageListItem[];
}) {
  const searchParams = useSearchParams();
  const q = searchParams.get('q')?.trim() || '';
  const letter = searchParams.get('letter')?.trim().toUpperCase() || '';
  const patronageSlug = searchParams.get('patronage')?.trim() || '';

  const lowerQ = q.toLowerCase();
  const filtered = saints.filter((saint) => {
    if (q) {
      const matches =
        saint.name.toLowerCase().includes(lowerQ) ||
        (saint.fullName?.toLowerCase().includes(lowerQ) ?? false) ||
        saint.biography.toLowerCase().includes(lowerQ);
      if (!matches) return false;
    }
    if (letter && letter.length === 1 && letter >= 'A' && letter <= 'Z') {
      if (!saint.name.toUpperCase().startsWith(letter)) return false;
    }
    if (patronageSlug) {
      if (!saint.patronages.some((p) => p.slug === patronageSlug)) return false;
    }
    return true;
  });

  return (
    <SaintsListingView
      saints={filtered}
      patronages={patronages}
      q={q}
      letter={letter}
      patronageSlug={patronageSlug}
    />
  );
}

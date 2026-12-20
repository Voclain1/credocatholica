import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { DevotionalCard } from '@/components/ui/DevotionalCard';
import { SaintCard } from '@/components/ui/SaintCard';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = {
  title: 'Catholic Saints Library — Biographies, Patronages & Feast Days',
  description:
    'Explore the canonical Catholic Saints library on CredoCatholica, featuring factual biographies, patronages, vocations, feast days, and associated prayers.',
};

export default async function SaintsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; letter?: string; patronage?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || '';
  const letter = params.letter?.trim().toUpperCase() || '';
  const patronageSlug = params.patronage?.trim() || '';

  const whereClause: any = {
    publicationStatus: 'PUBLISHED',
  };

  if (q) {
    whereClause.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { fullName: { contains: q, mode: 'insensitive' } },
      { biography: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (letter && letter.length === 1 && letter >= 'A' && letter <= 'Z') {
    whereClause.name = { startsWith: letter, mode: 'insensitive' };
  }

  if (patronageSlug) {
    whereClause.patronages = {
      some: {
        patronage: {
          slug: patronageSlug,
        },
      },
    };
  }

  const [saints, patronages] = await Promise.all([
    prisma.saint.findMany({
      where: whereClause,
      include: {
        patronages: { include: { patronage: true } },
        vocations: { include: { vocation: true } },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.patronage.findMany({
      orderBy: { name: 'asc' },
    }),
  ]);

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const MONTH_NAMES = [
    '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <EditorialSectionHeader
          kicker="Sanctorale Treasury"
          title="Catholic Saints & Hagiography"
          subtitle="A canonical reference repository of holy men and women who witnessed to Jesus Christ through heroic virtue, martyrdom, and dedicated vocations."
        />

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
              const patronagesStr = saint.patronages.map((p) => p.patronage.name).join(', ');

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
      </Container>
    </div>
  );
}


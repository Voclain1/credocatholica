import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { PrayersListing, PrayersListingView } from '@/components/listing/PrayersListing';
import { prisma } from '@/lib/prisma';
import { withBuildFallback } from '@/lib/build-fallback';

// Static ISR listing: the full published list is prerendered and cached at
// the CDN for 24h. ?type= filtering happens in the browser (PrayersListing)
// instead of forcing a dynamic render per request.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Catholic Prayers Library — Traditional Prayers & Devotions',
  description:
    'Browse traditional Catholic prayers, Marian devotions, creeds, litanies, and basic prayers with faithful traditional texts and documented provenance.',
};

export default async function PrayersIndexPage() {
  const prayers = await withBuildFallback(
    () =>
      prisma.prayer.findMany({
        where: { publicationStatus: 'PUBLISHED' },
        include: {
          saints: { include: { saint: true } },
        },
        orderBy: { title: 'asc' },
      }),
    [],
  );

  const prayerItems = prayers.map((prayer) => ({
    id: prayer.id,
    title: prayer.title,
    latinTitle: prayer.latinTitle,
    slug: prayer.slug,
    prayerType: prayer.prayerType as string,
    hasLatin: !!prayer.latinTitle || !!prayer.latinText,
    excerpt: prayer.bodyText,
  }));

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
            prefetch={false}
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

        <Suspense fallback={<PrayersListingView prayers={prayerItems} typeFilter="" />}>
          <PrayersListing prayers={prayerItems} />
        </Suspense>
      </Container>
    </div>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { enumerateStaticParams } from '@/lib/static-params';
import { LitanyViewer } from '@/components/prayers/LitanyViewer';
import { Container } from '@/components/ui/Container';

interface Props {
  params: Promise<{ slug: string }>;
}

const CANONICAL_PRAYER_REDIRECTS: Record<string, string> = {
  'veni-creator-spiritus-full': 'veni-creator-spiritus',
  'the-angelus': 'angelus',
  'saint-michael-prayer': 'prayer-to-saint-michael',
  'spiritual-communion': 'act-of-spiritual-communion',
  'act-of-love': 'act-of-charity',
};

export const revalidate = 86400;

// Unknown slugs 404 at the edge with zero function/DB invocation.
// See src/lib/static-params.ts for the fail-safe enumeration contract.
export const dynamicParams = false;

export async function generateStaticParams() {
  return enumerateStaticParams('prayers', async () => {
    const rows = await prisma.prayer.findMany({
      where: { publicationStatus: 'PUBLISHED' },
      select: { slug: true },
    });
    const slugs = new Set([
      ...rows.map((r) => r.slug),
      ...Object.keys(CANONICAL_PRAYER_REDIRECTS),
    ]);
    return [...slugs].map((slug) => ({ slug }));
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (CANONICAL_PRAYER_REDIRECTS[slug]) {
    const canonicalSlug = CANONICAL_PRAYER_REDIRECTS[slug];
    const canonicalPrayer = await prisma.prayer.findUnique({ where: { slug: canonicalSlug } });
    if (canonicalPrayer) {
      const canonicalUrl = `https://credocatholica.com/prayers/${canonicalSlug}`;
      const title = `${canonicalPrayer.title} — Traditional Catholic Prayer`;
      const description = `Exact traditional text of ${canonicalPrayer.title} on CredoCatholica.`;
      return {
        title,
        description,
        alternates: { canonical: canonicalUrl },
        openGraph: {
          title,
          description,
          url: canonicalUrl,
          siteName: 'CredoCatholica',
          images: [{ url: '/og/og-prayer.png', width: 1200, height: 630, type: 'image/png', alt: title }],
          type: 'article',
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description,
          images: ['/og/og-prayer.png'],
        },
      };
    }
  }

  const prayer = await prisma.prayer.findUnique({ where: { slug } });
  if (!prayer || prayer.publicationStatus !== 'PUBLISHED') {
    return { title: '404: Prayer Not Found' };
  }

  const canonicalUrl = `https://credocatholica.com/prayers/${prayer.slug}`;
  const title = `${prayer.title} — Traditional Catholic Prayer`;
  const description = `Exact traditional text of ${prayer.title} on CredoCatholica, preserved according to Catholic liturgical and devotional tradition.`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'CredoCatholica',
      images: [{ url: '/og/og-prayer.png', width: 1200, height: 630, type: 'image/png', alt: title }],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og/og-prayer.png'],
    },
  };
}

export default async function PrayerDetailPage({ params }: Props) {
  const { slug } = await params;

  if (CANONICAL_PRAYER_REDIRECTS[slug]) {
    redirect(`/prayers/${CANONICAL_PRAYER_REDIRECTS[slug]}`);
  }

  const prayer = await prisma.prayer.findUnique({
    where: { slug },
    include: {
      saints: { include: { saint: true } },
    },
  });

  if (!prayer || prayer.publicationStatus !== 'PUBLISHED') {
    notFound();
  }

  const formatTypeLabel = (type: string) => {
    switch (type) {
      case 'MARIAN': return 'Marian Devotion';
      case 'CREED': return 'Profession of Faith';
      case 'LITANY': return 'Litany';
      case 'EUCHARISTIC': return 'Eucharistic Prayer';
      case 'ACT': return 'Act of Faith / Contrition';
      case 'PATRON': return 'Patronal Prayer';
      default: return type.replace(/_/g, ' ');
    }
  };

  return (
    <article style={{ paddingBottom: '5rem', backgroundColor: 'var(--color-background)' }}>
      {/* DEVOTIONAL HEADER HERO */}
      <header
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          paddingTop: '2.5rem',
          paddingBottom: '2.5rem',
          marginBottom: '3rem',
          textAlign: 'center',
        }}
      >
        <Container>
          <div style={{ maxWidth: '44rem', margin: '0 auto' }}>
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              style={{
                marginBottom: '1.25rem',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
              }}
            >
              <Link prefetch={false} href="/prayers" style={{ color: 'var(--color-sacred-gold)', textDecoration: 'none' }}>
                ← Prayers Treasury
              </Link>
            </nav>

            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                padding: '0.25rem 0.625rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-primary)',
                color: '#ffffff',
                display: 'inline-block',
                marginBottom: '0.875rem',
              }}
            >
              {formatTypeLabel(prayer.prayerType)}
            </span>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2.75rem',
                lineHeight: 1.2,
                color: 'var(--color-primary)',
                margin: '0 0 0.5rem',
              }}
            >
              {prayer.title}
            </h1>

            {prayer.latinTitle && (
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.375rem',
                  fontStyle: 'italic',
                  color: 'var(--color-sacred-gold)',
                  margin: '0 0 1rem',
                }}
              >
                {prayer.latinTitle}
              </p>
            )}

            {prayer.seasonalUse && (
              <p
                style={{
                  fontSize: '1rem',
                  color: 'var(--color-text-muted)',
                  lineHeight: 1.6,
                  maxWidth: '36rem',
                  margin: '0 auto',
                }}
              >
                {prayer.seasonalUse}
              </p>
            )}
          </div>
        </Container>
      </header>

      {/* DEVOTIONAL PRAYER BODY */}
      <Container>
        <div style={{ maxWidth: '44rem', margin: '0 auto' }}>
          {prayer.prayerType === 'LITANY' ? (
            <LitanyViewer title={prayer.title} latinTitle={prayer.latinTitle} bodyText={prayer.bodyText} />
          ) : (
            <section
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderLeft: '4px solid var(--color-sacred-gold)',
                borderRadius: 'var(--radius-md)',
                padding: '2.5rem 2rem',
                marginBottom: '3rem',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <h2
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--color-sacred-gold)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginTop: 0,
                  marginBottom: '1.25rem',
                  paddingBottom: '0.5rem',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                Traditional English Formula
              </h2>

              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.3125rem',
                  lineHeight: 1.85,
                  color: 'var(--color-primary)',
                  whiteSpace: 'pre-line',
                }}
              >
                {prayer.bodyText}
              </div>
            </section>
          )}

          {/* VERIFIED LATIN FORMULA (Textus Latinus) */}
          {prayer.latinText && prayer.latinText.trim().length > 20 && (
            <section
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderLeft: '4px solid var(--color-secondary)',
                borderRadius: 'var(--radius-md)',
                padding: '2.5rem 2rem',
                marginBottom: '3rem',
              }}
            >
              <h2
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--color-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginTop: 0,
                  marginBottom: '1.25rem',
                  paddingBottom: '0.5rem',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                Textus Latinus (Traditional Latin Formula)
              </h2>

              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  lineHeight: 1.85,
                  color: 'var(--color-primary)',
                  fontStyle: 'italic',
                  whiteSpace: 'pre-line',
                }}
              >
                {prayer.latinText}
              </div>
            </section>
          )}

          {/* ASSOCIATED SAINTS & DEVOTIONS */}
          {prayer.saints.length > 0 && (
            <section style={{ marginBottom: '3rem' }}>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.375rem',
                  color: 'var(--color-primary)',
                  marginTop: 0,
                  marginBottom: '1rem',
                }}
              >
                Associated Saints & Devotions
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {prayer.saints.map((sp) => (
                  <Link prefetch={false}
                    key={sp.id}
                    href={`/saints/${sp.saint.slug}`}
                    style={{
                      padding: '0.625rem 1.25rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-primary)',
                      fontWeight: 600,
                      textDecoration: 'none',
                      fontSize: '0.9375rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <span>{sp.saint.name}</span>
                    <span style={{ color: 'var(--color-sacred-gold)' }}>→</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* SOURCES & EDITORIAL NOTES (COLLAPSED / SECONDARY) */}
          <footer
            style={{
              padding: '1.5rem',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              color: 'var(--color-text-muted)',
              lineHeight: 1.6,
            }}
          >
            <h3
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--color-text-muted)',
                marginTop: 0,
                marginBottom: '0.5rem',
              }}
            >
              Sources & Text Preservation
            </h3>
            <p style={{ margin: 0 }}>
              Public domain traditional Catholic prayer formula preserved according to canonical Church tradition. Text verified against approved liturgical and devotional sources.
            </p>
          </footer>
        </div>
      </Container>
    </article>
  );
}

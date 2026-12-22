import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { enumerateStaticParams } from '@/lib/static-params';
import { SacredMediaGallery } from '@/components/saints/SacredMediaGallery';
import { EditorialContentRenderer } from '@/components/ui/EditorialContentRenderer';

interface Props {
  params: Promise<{ slug: string }>;
}

function formatHistoricalConfidence(confidence: string): string {
  switch (confidence) {
    case 'HISTORICALLY_DOCUMENTED':
      return 'Historically Documented';
    case 'STRONG_TRADITIONAL_SOURCES':
      return 'Scripture and ancient Christian tradition';
    case 'PIOUS_TRADITION':
      return 'Pious Tradition';
    default:
      return confidence.replace(/_/g, ' ');
  }
}

const CANONICAL_SAINT_REDIRECTS: Record<string, string> = {
  'saint-gregory-great': 'saint-gregory-the-great',
  'saint-hildegard-bingen': 'saint-hildegard-of-bingen',
  'saint-teresa-avila': 'saint-teresa-of-jesus',
  'saint-ignatius-antioch': 'saint-ignatius-of-antioch',
  'saint-faustina': 'saint-faustina-kowalska',
  'saint-ignatius-loyola': 'saint-ignatius-of-loyola',
  'saint-clare-assisi': 'saint-clare-of-assisi',
};

export const revalidate = 86400;

// Unknown slugs 404 at the edge with zero function/DB invocation.
// See src/lib/static-params.ts for the fail-safe enumeration contract.
export const dynamicParams = false;

export async function generateStaticParams() {
  return enumerateStaticParams('saints', async () => {
    const rows = await prisma.saint.findMany({
      where: { publicationStatus: 'PUBLISHED' },
      select: { slug: true },
    });
    // Canonical-redirect slugs must be enumerated too, or
    // dynamicParams=false would 404 those legacy URLs instead of redirecting.
    const slugs = new Set([
      ...rows.map((r) => r.slug),
      ...Object.keys(CANONICAL_SAINT_REDIRECTS),
    ]);
    return [...slugs].map((slug) => ({ slug }));
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  if (CANONICAL_SAINT_REDIRECTS[slug]) {
    const canonicalSlug = CANONICAL_SAINT_REDIRECTS[slug];
    const canonicalSaint = await prisma.saint.findUnique({ where: { slug: canonicalSlug } });
    if (canonicalSaint) {
      const canonicalUrl = `https://credocatholica.com/saints/${canonicalSlug}`;
      const title = `${canonicalSaint.name} — Biography, Patronages & Feast Day`;
      const description = canonicalSaint.titleTeaser || `Canonical Catholic profile of ${canonicalSaint.name}.`;
      return {
        title,
        description,
        alternates: { canonical: canonicalUrl },
        openGraph: {
          title,
          description,
          url: canonicalUrl,
          siteName: 'CredoCatholica',
          images: [{ url: '/og/og-saint.png', width: 1200, height: 630, type: 'image/png', alt: title }],
          type: 'article',
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description,
          images: ['/og/og-saint.png'],
        },
      };
    }
  }

  const saint = await prisma.saint.findUnique({ where: { slug } });
  if (!saint) return { title: 'Saint Not Found' };

  const canonicalUrl = `https://credocatholica.com/saints/${saint.slug}`;
  const title = `${saint.name} — Biography, Patronages & Feast Day`;
  const description = saint.titleTeaser || `Canonical Catholic profile of ${saint.name}, featuring biography, patronages, vocations, and prayers.`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'CredoCatholica',
      images: [{ url: '/og/og-saint.png', width: 1200, height: 630, type: 'image/png', alt: title }],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og/og-saint.png'],
    },
  };
}

export default async function SaintDetailPage({ params }: Props) {
  const { slug } = await params;

  if (CANONICAL_SAINT_REDIRECTS[slug]) {
    redirect(`/saints/${CANONICAL_SAINT_REDIRECTS[slug]}`);
  }

  const saint = await prisma.saint.findUnique({
    where: { slug },
    include: {
      patronages: { include: { patronage: true } },
      vocations: { include: { vocation: true } },
      celebrations: {
        include: {
          liturgicalDays: {
            include: { liturgicalDay: true },
          },
        },
      },
      prayers: {
        where: { prayer: { publicationStatus: 'PUBLISHED' } },
        include: { prayer: true },
      },
      novenaList: {
        where: { publicationStatus: 'PUBLISHED' },
      },
      sacredMedia: { orderBy: { isPrimary: 'desc' } },
    },
  });

  if (!saint || saint.publicationStatus !== 'PUBLISHED') {
    notFound();
  }

  const MONTH_NAMES = [
    '', 'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return (
    <article className="container" style={{ padding: '2.5rem 1rem 5rem', maxWidth: '54rem' }}>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" style={{ marginBottom: '1.5rem', fontSize: '0.875rem' }}>
        <Link prefetch={false} href="/saints" style={{ color: 'var(--color-secondary)', textDecoration: 'none', fontWeight: 500 }}>
          ← Saints Library
        </Link>
      </nav>

      {/* Main Header */}
      <header style={{ marginBottom: '2rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              padding: '0.25rem 0.625rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-primary)',
              color: '#ffffff',
            }}
          >
            {saint.ecclesialStatus.replace(/_/g, ' ')}
          </span>
          {saint.isDoctorOfTheChurch && (
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                padding: '0.25rem 0.625rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: '#1a2744',
                color: '#d4af37',
                border: '1px solid #9a7c3f',
              }}
            >
              Doctor of the Church
            </span>
          )}
          {saint.isMartyr && (
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                padding: '0.25rem 0.625rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-tertiary)',
                color: '#ffffff',
              }}
            >
              Martyr
            </span>
          )}
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.875rem, 5vw, 2.5rem)',
            lineHeight: 1.15,
            color: 'var(--color-primary)',
            margin: '0 0 0.75rem',
          }}
        >
          {saint.fullName || saint.name}
        </h1>

        {saint.titleTeaser && (
          <p style={{ fontSize: '1.125rem', color: 'var(--color-secondary)', fontWeight: 500, margin: 0, lineHeight: 1.4 }}>
            {saint.titleTeaser}
          </p>
        )}
      </header>

      {/* Quick Facts & Key Metadata */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '1rem',
          padding: '1rem 1.25rem',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderLeft: '3px solid var(--color-sacred-gold)',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '2rem',
        }}
      >
        {saint.feastDateMonth && saint.feastDateDay && (
          <div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {saint.slug === 'blessed-virgin-mary' ? 'Major Celebration' : 'Feast Day'}
            </span>
            <p style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', margin: '0.15rem 0 0' }}>
              {saint.slug === 'blessed-virgin-mary'
                ? 'Assumption (August 15)'
                : `${MONTH_NAMES[saint.feastDateMonth]} ${saint.feastDateDay}`}
            </p>
          </div>
        )}

        {(saint.birthYear || saint.deathYear) && (
          <div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Historical Period
            </span>
            <p style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', margin: '0.15rem 0 0' }}>
              {saint.birthYear || 'Unspecified'} — {saint.deathYear || 'Unspecified'}
            </p>
          </div>
        )}

        {saint.religiousOrder && (
          <div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Religious Affiliation
            </span>
            <p style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', margin: '0.15rem 0 0' }}>
              {saint.religiousOrder}
            </p>
          </div>
        )}

        <div>
          <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Historical Sources
          </span>
          <p style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-primary)', margin: '0.15rem 0 0' }}>
            {formatHistoricalConfidence(saint.historicalConfidence)}
          </p>
        </div>
      </section>

      {/* Sacred Media Gallery */}
      <SacredMediaGallery media={saint.sacredMedia} />

      {/* Biography & Hagiography */}
      <section style={{ marginBottom: '3.5rem' }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.875rem', color: 'var(--color-primary)', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
          Biography & Hagiography
        </h2>
        <EditorialContentRenderer content={saint.biography} />
      </section>

      {/* Related Liturgical Celebrations */}
      {saint.celebrations.length > 0 && (
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.875rem', color: 'var(--color-primary)', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
            Liturgical Celebrations
          </h2>
          <div style={{ display: 'grid', gap: '0.875rem' }}>
            {saint.celebrations.map((c) => (
              <div
                key={c.id}
                style={{
                  padding: '1.125rem 1.25rem',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', margin: 0, color: 'var(--color-primary)' }}>
                    {c.title}
                  </h3>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {c.rank.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Patronages & Vocations */}
      {(saint.patronages.length > 0 || saint.vocations.length > 0) && (
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.875rem', color: 'var(--color-primary)', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
            Patronages & State of Life
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
            {saint.patronages.length > 0 && (
              <div style={{ padding: '1.25rem', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                <h3 style={{ fontSize: '1.0625rem', fontFamily: 'var(--font-serif)', color: 'var(--color-secondary)', margin: '0 0 0.875rem' }}>
                  Patronages
                </h3>
                <ul style={{ paddingLeft: '1.25rem', margin: 0, lineHeight: 1.7 }}>
                  {saint.patronages.map((p) => (
                    <li key={p.id} style={{ fontSize: '0.9375rem', color: 'var(--color-text)' }}>
                      <strong>{p.patronage.name}</strong>: {p.patronage.description}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {saint.vocations.length > 0 && (
              <div style={{ padding: '1.25rem', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                <h3 style={{ fontSize: '1.0625rem', fontFamily: 'var(--font-serif)', color: 'var(--color-secondary)', margin: '0 0 0.875rem' }}>
                  State of Life / Vocations
                </h3>
                <ul style={{ paddingLeft: '1.25rem', margin: 0, lineHeight: 1.7 }}>
                  {saint.vocations.map((v) => (
                    <li key={v.id} style={{ fontSize: '0.9375rem', color: 'var(--color-text)' }}>
                      <strong>{v.vocation.name}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Associated Prayers */}
      {saint.prayers.length > 0 && (
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.875rem', color: 'var(--color-primary)', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
            Associated Prayers & Devotions
          </h2>
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {saint.prayers.map((sp) => (
              <div
                key={sp.id}
                style={{
                  padding: '1.25rem 1.5rem',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderLeft: '3px solid var(--color-secondary)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', margin: '0 0 0.5rem', color: 'var(--color-primary)' }}>
                  <Link prefetch={false} href={`/prayers/${sp.prayer.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    {sp.prayer.title}
                  </Link>
                </h3>
                <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-muted)', margin: '0 0 0.75rem', lineHeight: 1.6 }}>
                  {sp.prayer.bodyText.length > 180 ? `${sp.prayer.bodyText.slice(0, 180)}...` : sp.prayer.bodyText}
                </p>
                <Link prefetch={false}
                  href={`/prayers/${sp.prayer.slug}`}
                  style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-secondary)', textDecoration: 'none' }}
                >
                  Read Full Prayer →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Associated Novenas */}
      {saint.novenaList.length > 0 && (
        <section style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.875rem', color: 'var(--color-primary)', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
            Associated Novenas
          </h2>
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {saint.novenaList.map((nov) => (
              <div
                key={nov.id}
                style={{
                  padding: '1.25rem 1.5rem',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderLeft: '3px solid var(--color-sacred-gold)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', margin: '0 0 0.5rem', color: 'var(--color-primary)' }}>
                  <Link prefetch={false} href={`/novenas/${nov.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    {nov.title}
                  </Link>
                </h3>
                <p style={{ fontSize: '0.9375rem', color: 'var(--color-text)', margin: '0 0 0.75rem', lineHeight: 1.6 }}>
                  {nov.summary}
                </p>
                <Link prefetch={false}
                  href={`/novenas/${nov.slug}`}
                  style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-secondary)', textDecoration: 'none' }}
                >
                  Pray 9-Day Novena →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sources & Editorial Notes */}
      <footer
        style={{
          marginTop: '4rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--color-border)',
          fontSize: '0.8125rem',
          color: 'var(--color-text-muted)',
          lineHeight: 1.6,
        }}
      >
        <strong style={{ color: 'var(--color-primary)' }}>Sources & Editorial Notes:</strong>
        <p style={{ margin: '0.25rem 0 0' }}>
          This hagiographical entry has been reviewed according to CredoCatholica doctrinal and historical accuracy standards. Sourced from public domain ecclesiastical records including the Roman Martyrology, Catholic Encyclopedia, and classical hagiographies.
        </p>
      </footer>
    </article>
  );
}

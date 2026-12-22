import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { enumerateStaticParams } from '@/lib/static-params';
import { EditorialContentRenderer } from '@/components/ui/EditorialContentRenderer';

export const revalidate = 86400;

// Unknown slugs 404 at the edge with zero function/DB invocation.
// See src/lib/static-params.ts for the fail-safe enumeration contract.
export const dynamicParams = false;

export async function generateStaticParams() {
  return enumerateStaticParams('learn pathways', async () => {
    const rows = await prisma.formationPathway.findMany({
      where: { publicationStatus: 'PUBLISHED' },
      select: { slug: true },
    });
    return rows.map((r) => ({ slug: r.slug }));
  });
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pathway = await prisma.formationPathway.findUnique({ where: { slug } });
  if (!pathway) return { title: 'Pathway Not Found' };

  const canonicalUrl = `https://credocatholica.com/learn/${pathway.slug}`;
  const title = `${pathway.title} — Catholic Formation Pathway`;
  const description = pathway.summary;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'CredoCatholica',
      images: [{ url: '/og/og-learn.png', width: 1200, height: 630, type: 'image/png', alt: title }],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og/og-learn.png'],
    },
  };
}

interface PathwaySection {
  title: string;
  content: string;
}

function parsePathwaySections(description: string): PathwaySection[] {
  if (!description || !description.includes('## ')) {
    return [];
  }

  const rawBlocks = description.split(/\n(?=## )/);
  const sections: PathwaySection[] = [];

  for (const block of rawBlocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    const match = trimmed.match(/^##\s+([^\n]+)\n([\s\S]*)$/);
    if (match) {
      sections.push({
        title: match[1].trim(),
        content: match[2].trim(),
      });
    }
  }

  return sections;
}

export default async function PathwayDetailPage({ params }: Props) {
  const { slug } = await params;

  const pathway = await prisma.formationPathway.findUnique({
    where: { slug },
    include: {
      modules: {
        orderBy: { moduleOrder: 'asc' },
        include: {
          lessons: {
            orderBy: { lessonOrder: 'asc' },
            include: { catechismEntry: true, churchDocument: true },
          },
        },
      },
    },
  });

  if (!pathway || pathway.publicationStatus !== 'PUBLISHED') {
    notFound();
  }

  const totalLessons = pathway.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const structuredSections = parsePathwaySections(pathway.description);

  return (
    <article className="container" style={{ padding: '2.5rem 1rem 4rem', maxWidth: '48rem' }}>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" style={{ marginBottom: '1.5rem', fontSize: '0.875rem' }}>
        <Link prefetch={false} href="/learn" style={{ color: 'var(--color-secondary)', textDecoration: 'none', fontWeight: 500 }}>
          ← Formation Pathways
        </Link>
      </nav>

      {/* Main Header */}
      <header
        style={{
          marginBottom: '2.5rem',
          textAlign: 'center',
          borderBottom: '1px solid var(--color-border)',
          paddingBottom: '2rem',
        }}
      >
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
            display: 'inline-block',
            marginBottom: '0.75rem',
          }}
        >
          {pathway.modules.length} Modules • {totalLessons} Lessons
        </span>

        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '2.5rem',
            color: 'var(--color-primary)',
            margin: '0 0 0.75rem',
            lineHeight: 1.2,
          }}
        >
          {pathway.title}
        </h1>

        <p style={{ fontSize: '1.0625rem', color: 'var(--color-text-muted)', lineHeight: 1.6, margin: '0 0 1rem' }}>
          {pathway.summary}
        </p>

        {pathway.estimatedHours && (
          <p style={{ fontSize: '0.9375rem', color: 'var(--color-secondary)', fontWeight: 600, margin: 0 }}>
            Estimated Completion Time: ~{pathway.estimatedHours} Hours
          </p>
        )}
      </header>

      {/* Structured Pathway Context Sections */}
      {structuredSections.length > 0 && (
        <section style={{ display: 'grid', gap: '1.5rem', marginBottom: '3rem' }}>
          {structuredSections.map((sec, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: '1.5rem',
              }}
            >
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  color: 'var(--color-primary)',
                  marginTop: 0,
                  marginBottom: '0.75rem',
                  paddingBottom: '0.5rem',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                {sec.title}
              </h2>
              <EditorialContentRenderer content={sec.content} />
            </div>
          ))}
        </section>
      )}

      {/* Modules & Lessons List */}
      <h2
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.75rem',
          color: 'var(--color-primary)',
          marginBottom: '1.5rem',
          borderBottom: '2px solid var(--color-sacred-gold)',
          paddingBottom: '0.5rem',
        }}
      >
        Pathway Module Sequence
      </h2>

      <div style={{ display: 'grid', gap: '2rem' }}>
        {pathway.modules.map((mod) => (
          <section
            key={mod.id}
            style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem',
            }}
          >
            <div style={{ marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-secondary)', textTransform: 'uppercase' }}>
                Module {mod.moduleOrder}
              </span>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: 'var(--color-primary)', margin: '0.25rem 0 0.25rem' }}>
                <Link prefetch={false} href={`/learn/${pathway.slug}/${mod.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                  {mod.title}
                </Link>
              </h3>
              <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-muted)', margin: '0 0 0.5rem' }}>
                {mod.summary.split('\n\n')[0].replace(/^##\s+[^\n]+\n/, '')}
              </p>
              <Link prefetch={false}
                href={`/learn/${pathway.slug}/${mod.slug}`}
                style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-secondary)', textDecoration: 'none' }}
              >
                View Full Module Details & References →
              </Link>
            </div>

            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {mod.lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  style={{
                    padding: '1rem',
                    backgroundColor: 'var(--color-background)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '1.125rem', fontFamily: 'var(--font-serif)', margin: '0 0 0.25rem', color: 'var(--color-primary)' }}>
                      <Link prefetch={false} href={`/learn/${pathway.slug}/${mod.slug}/${lesson.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        Lesson {lesson.lessonOrder}: {lesson.title}
                      </Link>
                    </h4>
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', margin: 0 }}>
                      {lesson.summary}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    {lesson.catechismEntry && (
                      <span style={{ fontSize: '0.75rem', padding: '0.15rem 0.4rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-secondary)' }}>
                        CCC {lesson.catechismEntry.paragraphStart}-{lesson.catechismEntry.paragraphEnd}
                      </span>
                    )}
                    {lesson.churchDocument && (
                      <span style={{ fontSize: '0.75rem', padding: '0.15rem 0.4rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-primary)' }}>
                        {lesson.churchDocument.latinTitle || lesson.churchDocument.title}
                      </span>
                    )}
                    <Link prefetch={false}
                      href={`/learn/${pathway.slug}/${mod.slug}/${lesson.slug}`}
                      style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-secondary)', textDecoration: 'none', marginLeft: 'auto' }}
                    >
                      Read Lesson →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}

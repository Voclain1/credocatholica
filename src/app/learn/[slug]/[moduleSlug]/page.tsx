import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { enumerateStaticParams } from '@/lib/static-params';
import { Container } from '@/components/ui/Container';
import { EditorialContentRenderer } from '@/components/ui/EditorialContentRenderer';

export const revalidate = 86400;

// Unknown slugs 404 at the edge with zero function/DB invocation.
// See src/lib/static-params.ts for the fail-safe enumeration contract.
export const dynamicParams = false;

export async function generateStaticParams() {
  return enumerateStaticParams('learn modules', async () => {
    const rows = await prisma.formationModule.findMany({
      where: { pathway: { publicationStatus: 'PUBLISHED' } },
      select: { slug: true, pathway: { select: { slug: true } } },
    });
    return rows.map((r) => ({ slug: r.pathway.slug, moduleSlug: r.slug }));
  });
}

interface Props {
  params: Promise<{ slug: string; moduleSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { moduleSlug } = await params;
  const mod = await prisma.formationModule.findUnique({ where: { slug: moduleSlug } });
  if (!mod) return { title: 'Module Not Found' };

  return {
    title: `${mod.title} — Catholic Formation Module`,
    description: mod.summary.slice(0, 160),
  };
}

interface ParsedModuleSection {
  title: string;
  content: string;
}

function parseModuleSections(summaryText: string): ParsedModuleSection[] {
  if (!summaryText || !summaryText.includes('## ')) {
    return [{ title: 'Module Overview', content: summaryText }];
  }

  const rawBlocks = summaryText.split(/\n(?=## )/);
  const sections: ParsedModuleSection[] = [];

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

export default async function FormationModulePage({ params }: Props) {
  const { slug, moduleSlug } = await params;

  const mod = await prisma.formationModule.findUnique({
    where: { slug: moduleSlug },
    include: {
      pathway: {
        include: {
          modules: { orderBy: { moduleOrder: 'asc' } },
        },
      },
      lessons: {
        orderBy: { lessonOrder: 'asc' },
        include: { catechismEntry: true, churchDocument: true },
      },
    },
  });

  if (!mod || mod.pathway.slug !== slug) {
    notFound();
  }

  const siblings = mod.pathway.modules;
  const currentIndex = siblings.findIndex((m) => m.id === mod.id);
  const prevModule = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextModule = currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;

  const parsedSections = parseModuleSections(mod.summary);

  return (
    <article style={{ paddingBottom: '5rem', backgroundColor: 'var(--color-background)' }}>
      {/* HEADER HERO */}
      <header
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          paddingTop: '2.5rem',
          paddingBottom: '2.5rem',
          marginBottom: '3rem',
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
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--color-text-muted)',
                flexWrap: 'wrap',
              }}
            >
              <Link prefetch={false} href="/learn" style={{ color: 'var(--color-sacred-gold)', textDecoration: 'none' }}>
                Pathways
              </Link>
              <span>/</span>
              <Link prefetch={false} href={`/learn/${slug}`} style={{ color: 'var(--color-sacred-gold)', textDecoration: 'none' }}>
                {mod.pathway.title}
              </Link>
              <span>/</span>
              <span style={{ color: 'var(--color-text-muted)' }}>Module {mod.moduleOrder}</span>
            </nav>

            <span
              style={{
                display: 'inline-block',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                padding: '0.25rem 0.625rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-primary)',
                color: '#ffffff',
                marginBottom: '1rem',
              }}
            >
              Module {mod.moduleOrder} of {siblings.length} • {mod.lessons.length} Lessons
            </span>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2.5rem',
                lineHeight: 1.2,
                color: 'var(--color-primary)',
                margin: '0 0 1rem',
              }}
            >
              {mod.title}
            </h1>
          </div>
        </Container>
      </header>

      {/* MAIN CONTAINER */}
      <Container>
        <div style={{ maxWidth: '44rem', margin: '0 auto' }}>
          {/* STRUCTURED MODULE DETAILS */}
          <main style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3.5rem' }}>
            {parsedSections.map((sec, idx) => (
              <section
                key={idx}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.75rem',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.375rem',
                    color: 'var(--color-primary)',
                    marginTop: 0,
                    marginBottom: '1rem',
                    paddingBottom: '0.5rem',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  {sec.title}
                </h2>
                <EditorialContentRenderer content={sec.content} />
              </section>
            ))}
          </main>

          {/* LESSON SEQUENCE */}
          <section style={{ marginBottom: '3.5rem' }}>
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
              Lessons in this Module
            </h2>

            <div style={{ display: 'grid', gap: '1rem' }}>
              {mod.lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  style={{
                    padding: '1.25rem',
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-secondary)', textTransform: 'uppercase' }}>
                      Lesson {lesson.lessonOrder}
                    </span>
                    <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', margin: '0.25rem 0 0.5rem', color: 'var(--color-primary)' }}>
                      <Link prefetch={false} href={`/learn/${slug}/${mod.slug}/${lesson.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {lesson.title}
                      </Link>
                    </h3>
                    <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.6 }}>
                      {lesson.summary}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    {lesson.catechismEntry && (
                      <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-secondary)', fontWeight: 600 }}>
                        CCC {lesson.catechismEntry.paragraphStart}–{lesson.catechismEntry.paragraphEnd}
                      </span>
                    )}
                    {lesson.churchDocument && (
                      <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-primary)', fontWeight: 600 }}>
                        {lesson.churchDocument.latinTitle || lesson.churchDocument.title}
                      </span>
                    )}
                    <Link prefetch={false}
                      href={`/learn/${slug}/${mod.slug}/${lesson.slug}`}
                      style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-secondary)', textDecoration: 'none', marginLeft: 'auto' }}
                    >
                      Begin Lesson →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* MODULE NAVIGATION FOOTER */}
          <footer
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '2rem',
              borderTop: '1px solid var(--color-border)',
            }}
          >
            {prevModule ? (
              <Link prefetch={false}
                href={`/learn/${slug}/${prevModule.slug}`}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  textDecoration: 'none',
                  fontSize: '0.9375rem',
                }}
              >
                ← Module {prevModule.moduleOrder}
              </Link>
            ) : (
              <Link prefetch={false}
                href={`/learn/${slug}`}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  textDecoration: 'none',
                  fontSize: '0.9375rem',
                }}
              >
                ← Pathway Overview
              </Link>
            )}

            {nextModule ? (
              <Link prefetch={false}
                href={`/learn/${slug}/${nextModule.slug}`}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--color-primary)',
                  color: '#ffffff',
                  fontWeight: 600,
                  textDecoration: 'none',
                  fontSize: '0.9375rem',
                }}
              >
                Module {nextModule.moduleOrder} →
              </Link>
            ) : (
              <Link prefetch={false}
                href={`/learn/${slug}`}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--color-sacred-gold)',
                  color: '#ffffff',
                  fontWeight: 600,
                  textDecoration: 'none',
                  fontSize: '0.9375rem',
                }}
              >
                Complete Pathway ✓
              </Link>
            )}
          </footer>
        </div>
      </Container>
    </article>
  );
}

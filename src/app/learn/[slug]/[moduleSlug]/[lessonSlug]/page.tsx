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
  return enumerateStaticParams('learn lessons', async () => {
    const rows = await prisma.formationLesson.findMany({
      where: { module: { pathway: { publicationStatus: 'PUBLISHED' } } },
      select: {
        slug: true,
        module: { select: { slug: true, pathway: { select: { slug: true } } } },
      },
    });
    return rows.map((r) => ({
      slug: r.module.pathway.slug,
      moduleSlug: r.module.slug,
      lessonSlug: r.slug,
    }));
  });
}

interface Props {
  params: Promise<{ slug: string; moduleSlug: string; lessonSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonSlug } = await params;
  const lesson = await prisma.formationLesson.findUnique({ where: { slug: lessonSlug } });
  if (!lesson) return { title: 'Lesson Not Found' };

  return {
    title: `${lesson.title} — Catholic Formation`,
    description: lesson.summary,
  };
}

interface ParsedSection {
  title: string;
  content: string;
}

function parseLessonSections(bodyText: string): ParsedSection[] {
  if (bodyText.includes('I. Theological Foundation') || bodyText.includes('II. Church Teaching')) {
    const rawSections = bodyText.split(/\n\n(?=I\.|II\.|III\.|IV\.)/);
    const sections: ParsedSection[] = [];

    for (const raw of rawSections) {
      const trimmed = raw.trim();
      if (!trimmed) continue;

      if (/^I\.\s*/i.test(trimmed)) {
        const lines = trimmed.split('\n');
        const header = lines[0].replace(/^I\.\s*/, '').trim();
        sections.push({
          title: `I. ${header || 'Theological Foundation'}`,
          content: lines.slice(1).join('\n').trim(),
        });
      } else if (/^II\.\s*/i.test(trimmed)) {
        const lines = trimmed.split('\n');
        const header = lines[0].replace(/^II\.\s*/, '').trim();
        sections.push({
          title: `II. ${header || 'Church Teaching & Sacred Scripture'}`,
          content: lines.slice(1).join('\n').trim(),
        });
      } else if (/^III\.\s*/i.test(trimmed)) {
        const lines = trimmed.split('\n');
        const header = lines[0].replace(/^III\.\s*/, '').trim();
        sections.push({
          title: `III. ${header || 'Practical & Spiritual Application'}`,
          content: lines.slice(1).join('\n').trim(),
        });
      } else if (/^IV\.\s*/i.test(trimmed)) {
        const lines = trimmed.split('\n');
        const header = lines[0].replace(/^IV\.\s*/, '').trim();
        sections.push({
          title: `IV. ${header || 'Contemplation & Prayer'}`,
          content: lines.slice(1).join('\n').trim(),
        });
      } else {
        sections.push({ title: 'Instruction', content: trimmed });
      }
    }
    if (sections.length > 0) return sections;
  }

  const rawSections = bodyText.split(/\n\n(?=\d+\.|\bConclusion & Prayer:)/);
  const sections: ParsedSection[] = [];

  for (const raw of rawSections) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (/^\d+\.\s*Theological Overview:/i.test(trimmed)) {
      sections.push({
        title: 'I. Theological Foundation',
        content: trimmed.replace(/^\d+\.\s*Theological Overview:\s*/i, ''),
      });
    } else if (/^\d+\.\s*Canonical Principles & Doctrine:/i.test(trimmed)) {
      sections.push({
        title: 'II. Church Doctrine & Scripture',
        content: trimmed.replace(/^\d+\.\s*Canonical Principles & Doctrine:\s*/i, ''),
      });
    } else if (/^\d+\.\s*Spiritual Application & Daily Faith:/i.test(trimmed)) {
      sections.push({
        title: 'III. Spiritual Application',
        content: trimmed.replace(/^\d+\.\s*Spiritual Application & Daily Faith:\s*/i, ''),
      });
    } else if (/^Conclusion & Prayer:/i.test(trimmed)) {
      sections.push({
        title: 'IV. Contemplation & Prayer',
        content: trimmed.replace(/^Conclusion & Prayer:\s*/i, ''),
      });
    } else {
      sections.push({
        title: 'Instruction',
        content: trimmed,
      });
    }
  }

  return sections.length > 0 ? sections : [{ title: 'Lesson Text', content: bodyText }];
}

export default async function FormationLessonPage({ params }: Props) {
  const { slug, moduleSlug, lessonSlug } = await params;

  let lesson = await prisma.formationLesson.findUnique({
    where: { slug: lessonSlug },
    include: {
      module: {
        include: {
          pathway: true,
          lessons: { orderBy: { lessonOrder: 'asc' } },
        },
      },
      catechismEntry: true,
      churchDocument: true,
    },
  });

  if (!lesson) {
    // Fallback lookup: find lesson by module/pathway context or first lesson in pathway
    lesson = await prisma.formationLesson.findFirst({
      where: {
        module: {
          pathway: { slug },
        },
      },
      include: {
        module: {
          include: {
            pathway: true,
            lessons: { orderBy: { lessonOrder: 'asc' } },
          },
        },
        catechismEntry: true,
        churchDocument: true,
      },
      orderBy: { lessonOrder: 'asc' },
    });
  }

  if (!lesson) {
    notFound();
  }

  const siblings = lesson.module.lessons;
  const currentIndex = siblings.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextLesson = currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;

  const parsedSections = parseLessonSections(lesson.bodyText);

  return (
    <article style={{ paddingBottom: '5rem', backgroundColor: 'var(--color-background)' }}>
      {/* HEADER HERO BANNER */}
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
                {lesson.module.pathway.title}
              </Link>
              <span>/</span>
              <span style={{ color: 'var(--color-text-muted)' }}>{lesson.module.title}</span>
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
              Lesson {lesson.lessonOrder} of {siblings.length}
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
              {lesson.title}
            </h1>

            <p
              style={{
                fontSize: '1.125rem',
                color: 'var(--color-text-muted)',
                lineHeight: 1.6,
                margin: 0,
                fontStyle: 'italic',
                borderLeft: '3px solid var(--color-sacred-gold)',
                paddingLeft: '1rem',
              }}
            >
              {lesson.summary}
            </p>
          </div>
        </Container>
      </header>

      {/* MAIN EDITORIAL CONTENT CONTAINER (68ch width measure) */}
      <Container>
        <div style={{ maxWidth: '44rem', margin: '0 auto' }}>
          <main style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', marginBottom: '3.5rem' }}>
            {parsedSections.map((sec, idx) => (
              <section
                key={idx}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '2rem',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.5rem',
                    color: 'var(--color-primary)',
                    marginTop: 0,
                    marginBottom: '1.25rem',
                    paddingBottom: '0.75rem',
                    borderBottom: '1px solid var(--color-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{sec.title}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-sacred-gold)' }}>
                    ✦
                  </span>
                </h2>

                <EditorialContentRenderer content={sec.content} />
              </section>
            ))}
          </main>

          {/* PRIMARY MAGISTERIAL SOURCES CALLOUT */}
          {(lesson.catechismEntry || lesson.churchDocument) && (
            <aside
              style={{
                marginBottom: '3.5rem',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-sacred-gold)',
                borderRadius: 'var(--radius-md)',
                padding: '2rem',
              }}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  color: 'var(--color-primary)',
                  marginTop: 0,
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <span>📜 Primary Magisterial Sources</span>
              </h3>

              <div style={{ display: 'grid', gap: '1rem' }}>
                {lesson.catechismEntry && (
                  <div
                    style={{
                      padding: '1.25rem',
                      backgroundColor: 'var(--color-background)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--color-secondary)',
                        textTransform: 'uppercase',
                        display: 'block',
                        marginBottom: '0.25rem',
                      }}
                    >
                      Catechism Paragraphs {lesson.catechismEntry.paragraphStart}–{lesson.catechismEntry.paragraphEnd}
                    </span>
                    <h4
                      style={{
                        fontSize: '1.125rem',
                        fontFamily: 'var(--font-serif)',
                        margin: '0 0 0.5rem',
                        color: 'var(--color-primary)',
                      }}
                    >
                      <Link prefetch={false}
                        href={`/catechism/${lesson.catechismEntry.slug}`}
                        style={{ color: 'inherit', textDecoration: 'none' }}
                      >
                        {lesson.catechismEntry.title} →
                      </Link>
                    </h4>
                    <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.6 }}>
                      {lesson.catechismEntry.bodyText.slice(0, 180)}...
                    </p>
                  </div>
                )}

                {lesson.churchDocument && (
                  <div
                    style={{
                      padding: '1.25rem',
                      backgroundColor: 'var(--color-background)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--color-primary)',
                        textTransform: 'uppercase',
                        display: 'block',
                        marginBottom: '0.25rem',
                      }}
                    >
                      Church Document ({lesson.churchDocument.documentType.replace(/_/g, ' ')})
                    </span>
                    <h4
                      style={{
                        fontSize: '1.125rem',
                        fontFamily: 'var(--font-serif)',
                        margin: '0 0 0.5rem',
                        color: 'var(--color-primary)',
                      }}
                    >
                      <Link prefetch={false}
                        href={`/church-documents/${lesson.churchDocument.slug}`}
                        style={{ color: 'inherit', textDecoration: 'none' }}
                      >
                        {lesson.churchDocument.title} →
                      </Link>
                    </h4>
                    <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.6 }}>
                      {lesson.churchDocument.summary}
                    </p>
                  </div>
                )}
              </div>
            </aside>
          )}

          {/* LESSON NAVIGATION FOOTER */}
          <footer
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: '2rem',
              borderTop: '1px solid var(--color-border)',
            }}
          >
            {prevLesson ? (
              <Link prefetch={false}
                href={`/learn/${slug}/${moduleSlug}/${prevLesson.slug}`}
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
                ← Previous Lesson
              </Link>
            ) : (
              <div />
            )}

            {nextLesson ? (
              <Link prefetch={false}
                href={`/learn/${slug}/${moduleSlug}/${nextLesson.slug}`}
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
                Next Lesson →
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

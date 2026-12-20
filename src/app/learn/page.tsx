import React from 'react';
import type { Metadata } from 'next';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { DevotionalCard } from '@/components/ui/DevotionalCard';
import { prisma } from '@/lib/prisma';
import { withBuildFallback } from '@/lib/build-fallback';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Structured Catholic Formation Pathways — CredoCatholica',
  description:
    'Explore structured Catholic formation pathways covering theology, the Holy Mass, sacraments, and Catholic spiritual life, rooted in Scripture and Tradition.',
};

export default async function FormationIndexPage() {
  const pathways = await withBuildFallback(() => prisma.formationPathway.findMany({
    where: { publicationStatus: 'PUBLISHED' },
    include: {
      modules: {
        orderBy: { moduleOrder: 'asc' },
        include: { lessons: { orderBy: { lessonOrder: 'asc' } } },
      },
    },
    orderBy: { title: 'asc' },
  }), []);

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <EditorialSectionHeader
          kicker="Structured Formation"
          title="Catholic Formation Pathways"
          subtitle="Structured learning pathways introducing essential Catholic doctrine, sacramental theology, liturgical understanding, and spiritual prayer."
        />

        {/* Pathways Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {pathways.map((pathway) => {
            const totalLessons = pathway.modules.reduce((acc, m) => acc + m.lessons.length, 0);

            return (
              <DevotionalCard
                key={pathway.id}
                title={pathway.title}
                subtitle={`${pathway.modules.length} Modules • ${totalLessons} Lessons`}
                excerpt={pathway.summary}
                href={`/learn/${pathway.slug}`}
                badge="Formation Pathway"
                badgeColor="rose"
                metaText={pathway.estimatedHours ? `~${pathway.estimatedHours} Hours` : undefined}
              />
            );
          })}
        </div>
      </Container>
    </div>
  );
}


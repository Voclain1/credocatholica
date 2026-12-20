import React from 'react';
import { Metadata } from 'next';
import { RosaryInteractive } from '@/components/prayers/RosaryInteractive';
import { getRecommendedMysterySet } from '@/lib/prayers/rosary';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'The Most Holy Rosary — Devotional Companion | CredoCatholica',
  description:
    'Pray the Holy Rosary of the Blessed Virgin Mary with complete canonical traditional prayers, scripture passages, factual meditations, fruits of the mysteries, and interactive step-by-step guidance.',
  alternates: {
    canonical: 'https://credocatholica.com/rosary',
  },
};

export default function RosaryPage() {
  const recommendedMystery = getRecommendedMysterySet();

  return (
    <main style={{ minHeight: '100vh', padding: '3rem 1.5rem', backgroundColor: 'var(--color-background)' }}>
      <div style={{ maxWidth: '64rem', margin: '0 auto' }}>
        {/* Page Header */}
        <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span
            style={{
              fontSize: '0.875rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--color-sacred-gold)',
              display: 'block',
              marginBottom: '0.5rem',
            }}
          >
            Marian Devotional Companion
          </span>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '2.5rem',
              fontWeight: 700,
              color: 'var(--color-primary)',
              marginBottom: '1rem',
            }}
          >
            The Most Holy Rosary
          </h1>
          <p
            style={{
              fontSize: '1.125rem',
              color: 'var(--color-text-muted)',
              maxWidth: '42rem',
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Meditation on the mysteries of salvation through the traditional prayers of the Rosary of the Blessed Virgin Mary.
          </p>
        </header>

        {/* Interactive Rosary Tool */}
        <RosaryInteractive initialMysterySet={recommendedMystery} />
      </div>
    </main>
  );
}

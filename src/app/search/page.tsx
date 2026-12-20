import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { SacredBadge } from '@/components/ui/SacredBadge';
import { performGlobalSearch } from '@/lib/search/service';

export const metadata: Metadata = {
  title: 'Search Library & Devotions — CredoCatholica',
  description: 'Search across Catholic saints, traditional prayers, 9-day novenas, Catechism entries, Church documents, and formation pathways on CredoCatholica.',
  robots: {
    index: false,
    follow: true,
  },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim() || '';

  const results = query.length >= 2 ? await performGlobalSearch(query) : [];

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <div style={{ maxWidth: '44rem', margin: '0 auto' }}>
          <EditorialSectionHeader
            kicker="Universal Search"
            title="Search CredoCatholica"
            subtitle="Search saints, prayers, novenas, Catechism paragraphs, Church documents, and formation topics."
            centered
          />

          {/* Search Bar Input Form */}
          <form action="/search" method="GET" style={{ display: 'flex', gap: '0.5rem', maxWidth: '32rem', margin: '0 auto 2.5rem' }}>
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Search by saint, prayer, topic, or keyword..."
              required
              minLength={2}
              style={{
                flex: 1,
                padding: '0.75rem 1rem',
                borderRadius: '4px',
                border: '1px solid var(--parchment-border)',
                backgroundColor: '#FFFFFF',
                fontSize: '0.9375rem',
                color: 'var(--color-text)',
                fontFamily: 'var(--font-sans)',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: '4px',
                backgroundColor: 'var(--color-primary)',
                color: '#ffffff',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontFamily: 'var(--font-sans)',
              }}
            >
              Search
            </button>
          </form>

          {/* Results List */}
          {query && (
            <section>
              <h2
                style={{
                  fontSize: '1.125rem',
                  fontFamily: 'var(--font-serif)',
                  color: 'var(--color-primary)',
                  marginBottom: '1.25rem',
                }}
              >
                Results for &quot;{query}&quot; ({results.length})
              </h2>

              {results.length === 0 ? (
                <div
                  style={{
                    padding: '3rem 1.5rem',
                    textAlign: 'center',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid var(--parchment-border)',
                    borderRadius: '4px',
                  }}
                >
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '1.0625rem', margin: 0, fontFamily: 'var(--font-sans)' }}>
                    No matching Catholic records found for &quot;{query}&quot;. Try searching with a saint’s name, prayer title, or keyword like &quot;Eucharist&quot;, &quot;Mary&quot;, or &quot;Mercy&quot;.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {results.map((item) => (
                    <article
                      key={`${item.type}-${item.id}`}
                      style={{
                        padding: '1.25rem',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--parchment-border)',
                        borderRadius: '4px',
                        borderLeft: '3px solid var(--color-primary)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <SacredBadge label={item.typeLabel} color="gold" />
                      </div>

                      <h3
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '1.25rem',
                          margin: '0 0 0.5rem',
                          color: 'var(--color-primary)',
                        }}
                      >
                        <Link href={item.href} style={{ color: 'inherit', textDecoration: 'none' }}>
                          {item.title}
                        </Link>
                      </h3>

                      <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-muted)', lineHeight: 1.5, margin: '0 0 0.75rem', fontFamily: 'var(--font-sans)' }}>
                        {item.snippet}
                      </p>

                      <Link
                        href={item.href}
                        style={{
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          color: 'var(--color-primary)',
                          textDecoration: 'none',
                          fontFamily: 'var(--font-sans)',
                        }}
                      >
                        View Record →
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </Container>
    </div>
  );
}


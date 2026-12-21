'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SacredBadge } from '@/components/ui/SacredBadge';
import type { SearchIndexItem } from '@/app/api/search-index/route';

/**
 * Client-side search over the static /api/search-index (ISR, 24h).
 * Replaces the old server-rendered /search?q=... which ran seven Prisma
 * queries per request and could not be cached. Matching and ranking
 * mirror performGlobalSearch: per-type cap of 10, then exact-title,
 * title-prefix, title-contains, alphabetical.
 */

const TYPE_ORDER: SearchIndexItem['type'][] = [
  'SAINT',
  'PRAYER',
  'NOVENA',
  'CATECHISM',
  'CHURCH_DOCUMENT',
  'FORMATION_PATHWAY',
  'FORMATION_LESSON',
];

function searchIndex(items: SearchIndexItem[], query: string): SearchIndexItem[] {
  const q = query.trim();
  if (q.length < 2) return [];
  const lowerQ = q.toLowerCase();

  const rawResults: SearchIndexItem[] = [];
  for (const type of TYPE_ORDER) {
    let taken = 0;
    for (const item of items) {
      if (item.type !== type) continue;
      if (!item.searchText.includes(lowerQ)) continue;
      rawResults.push(item);
      taken += 1;
      if (taken >= 10) break;
    }
  }

  return rawResults.sort((a, b) => {
    const aTitle = a.title.toLowerCase();
    const bTitle = b.title.toLowerCase();

    const aExact = aTitle === lowerQ;
    const bExact = bTitle === lowerQ;
    if (aExact && !bExact) return -1;
    if (!aExact && bExact) return 1;

    const aStarts = aTitle.startsWith(lowerQ);
    const bStarts = bTitle.startsWith(lowerQ);
    if (aStarts && !bStarts) return -1;
    if (!aStarts && bStarts) return 1;

    const aTitleContains = aTitle.includes(lowerQ);
    const bTitleContains = bTitle.includes(lowerQ);
    if (aTitleContains && !bTitleContains) return -1;
    if (!aTitleContains && bTitleContains) return 1;

    return a.title.localeCompare(b.title);
  });
}

export function SearchClient() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q')?.trim() || '';
  const [items, setItems] = useState<SearchIndexItem[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (query.length < 2) return;
    let cancelled = false;
    fetch('/api/search-index')
      .then((res) => {
        if (!res.ok) throw new Error(`search index ${res.status}`);
        return res.json();
      })
      .then((data: { items: SearchIndexItem[] }) => {
        if (!cancelled) setItems(data.items);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  const results = useMemo(
    () => (items ? searchIndex(items, query) : []),
    [items, query],
  );

  return (
    <>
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

          {loadError ? (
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
                Search is temporarily unavailable. Please try again shortly.
              </p>
            </div>
          ) : items === null ? (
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
                Searching…
              </p>
            </div>
          ) : results.length === 0 ? (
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
                    <Link prefetch={false} href={item.href} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {item.title}
                    </Link>
                  </h3>

                  <p style={{ fontSize: '0.9375rem', color: 'var(--color-text-muted)', lineHeight: 1.5, margin: '0 0 0.75rem', fontFamily: 'var(--font-sans)' }}>
                    {item.snippet}
                  </p>

                  <Link
                    prefetch={false}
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
    </>
  );
}

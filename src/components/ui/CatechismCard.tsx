import React from 'react';
import Link from 'next/link';
import { SacredBadge } from './SacredBadge';

interface CatechismCardProps {
  title: string;
  slug: string;
  paragraphRef?: string | null;
  pillar?: string | null;
  summary?: string | null;
}

export function CatechismCard({
  title,
  slug,
  paragraphRef,
  pillar,
  summary,
}: CatechismCardProps) {
  return (
    <Link prefetch={false}
      href={`/catechism/${slug}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        textDecoration: 'none',
        backgroundColor: 'var(--parchment-surface)',
        border: '1px solid var(--parchment-border)',
        borderRadius: '6px',
        padding: '1.25rem',
        position: 'relative',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
        height: '100%',
        boxSizing: 'border-box',
      }}
      className="catechism-card"
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          backgroundColor: 'var(--color-tertiary)',
          borderTopLeftRadius: '6px',
          borderTopRightRadius: '6px',
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          marginBottom: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        {paragraphRef ? (
          <SacredBadge label={`CCC § ${paragraphRef}`} color="var(--color-tertiary)" />
        ) : (
          <SacredBadge label="Catechism" color="var(--color-tertiary)" />
        )}

        {pillar && (
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              color: 'var(--color-text-muted)',
              fontStyle: 'italic',
            }}
          >
            {pillar}
          </span>
        )}
      </div>

      <h3
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.25rem',
          fontWeight: 600,
          color: 'var(--color-primary)',
          lineHeight: 1.3,
          margin: '0 0 0.5rem 0',
        }}
      >
        {title}
      </h3>

      {summary && (
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '0.875rem',
            color: 'var(--color-text)',
            lineHeight: 1.5,
            margin: '0 0 1rem 0',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {summary}
        </p>
      )}

      <div
        style={{
          marginTop: 'auto',
          paddingTop: '0.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.8125rem',
          fontWeight: 600,
          color: 'var(--color-tertiary)',
        }}
      >
        <span>Read Catechism Entry</span>
        <span aria-hidden="true">→</span>
      </div>

      <style>{`
        .catechism-card:hover {
          border-color: var(--color-tertiary);
          box-shadow: 0 4px 14px rgba(45, 90, 63, 0.08);
          transform: translateY(-1px);
        }
      `}</style>
    </Link>
  );
}

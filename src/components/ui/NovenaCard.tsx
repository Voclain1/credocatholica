import React from 'react';
import Link from 'next/link';
import { SacredBadge } from './SacredBadge';

interface NovenaCardProps {
  title: string;
  slug: string;
  saintName?: string | null;
  saintSlug?: string | null;
  summary?: string | null;
  daysCount?: number;
}

export function NovenaCard({
  title,
  slug,
  saintName,
  summary,
  daysCount = 9,
}: NovenaCardProps) {
  return (
    <Link prefetch={false}
      href={`/novenas/${slug}`}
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
      className="novena-card"
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          backgroundColor: 'var(--color-secondary)',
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
        }}
      >
        <SacredBadge label={`${daysCount}-Day Novena`} color="var(--color-secondary)" />
        {saintName && (
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              color: 'var(--color-text-muted)',
              fontStyle: 'italic',
            }}
          >
            {saintName}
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

      {/* 9-Day Visual Stepper Dots */}
      <div style={{ marginTop: 'auto', marginBottom: '0.75rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.25rem',
            padding: '0.375rem 0.5rem',
            backgroundColor: 'var(--parchment-base)',
            borderRadius: '4px',
            border: '1px solid var(--parchment-border)',
          }}
        >
          {Array.from({ length: daysCount }).map((_, i) => (
            <div
              key={i}
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                backgroundColor: 'rgba(161, 122, 56, 0.15)',
                color: 'var(--color-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.625rem',
                fontWeight: 700,
              }}
              title={`Day ${i + 1}`}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.8125rem',
          fontWeight: 600,
          color: 'var(--color-primary)',
        }}
      >
        <span>Begin Novena Prayers</span>
        <span aria-hidden="true">→</span>
      </div>

      <style>{`
        .novena-card:hover {
          border-color: var(--color-secondary);
          box-shadow: 0 4px 14px rgba(161, 122, 56, 0.08);
          transform: translateY(-1px);
        }
      `}</style>
    </Link>
  );
}

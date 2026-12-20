import React from 'react';
import Link from 'next/link';
import { SacredBadge } from './SacredBadge';

interface PrayerCardProps {
  title: string;
  latinTitle?: string | null;
  slug: string;
  category?: string | null;
  hasLatin?: boolean;
  excerpt?: string | null;
}

export function PrayerCard({
  title,
  latinTitle,
  slug,
  category,
  hasLatin,
  excerpt,
}: PrayerCardProps) {
  return (
    <Link prefetch={false}
      href={`/prayers/${slug}`}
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
      className="prayer-card"
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          backgroundColor: 'var(--color-primary)',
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
        {category ? (
          <SacredBadge label={category} color="var(--color-primary)" />
        ) : (
          <SacredBadge label="Prayer" color="var(--color-primary)" />
        )}

        {hasLatin && (
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.6875rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              padding: '0.125rem 0.375rem',
              backgroundColor: 'rgba(161, 122, 56, 0.12)',
              color: 'var(--color-secondary)',
              borderRadius: '3px',
            }}
          >
            Latin & English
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
          margin: '0 0 0.25rem 0',
        }}
      >
        {title}
      </h3>

      {latinTitle && (
        <p
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '0.9375rem',
            fontStyle: 'italic',
            color: 'var(--color-secondary)',
            margin: '0 0 0.5rem 0',
          }}
        >
          {latinTitle}
        </p>
      )}

      {excerpt && (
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
          {excerpt}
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
          color: 'var(--color-primary)',
        }}
      >
        <span>Pray Devotion</span>
        <span aria-hidden="true">→</span>
      </div>

      <style>{`
        .prayer-card:hover {
          border-color: var(--color-secondary);
          box-shadow: 0 4px 14px rgba(110, 26, 36, 0.08);
          transform: translateY(-1px);
        }
      `}</style>
    </Link>
  );
}

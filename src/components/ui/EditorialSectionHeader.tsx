import React from 'react';
import Link from 'next/link';

interface EditorialSectionHeaderProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
  centered?: boolean;
}

export function EditorialSectionHeader({
  kicker,
  title,
  subtitle,
  actionHref,
  actionLabel,
  centered = false,
}: EditorialSectionHeaderProps) {
  return (
    <div
      style={{
        marginBottom: '2rem',
        textAlign: centered ? 'center' : 'left',
      }}
    >
      {kicker && (
        <span
          style={{
            display: 'block',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.75rem',
            fontWeight: 600,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--color-primary)',
            marginBottom: '0.375rem',
          }}
        >
          {kicker}
        </span>
      )}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: centered ? 'center' : 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <h2
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.875rem',
            fontWeight: 600,
            color: 'var(--color-primary)',
            lineHeight: 1.25,
            margin: 0,
          }}
        >
          {title}
        </h2>
        {actionHref && actionLabel && (
          <Link prefetch={false}
            href={actionHref}
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: 'var(--color-primary)',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
            }}
          >
            <span>{actionLabel}</span>
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      {subtitle && (
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '0.9375rem',
            color: 'var(--color-text-muted)',
            marginTop: '0.5rem',
            lineHeight: 1.5,
          }}
        >
          {subtitle}
        </p>
      )}
      <div
        style={{
          height: '1px',
          background: 'linear-gradient(90deg, var(--parchment-border) 0%, rgba(212, 175, 55, 0.4) 50%, var(--parchment-border) 100%)',
          marginTop: '0.875rem',
        }}
      />
    </div>
  );
}

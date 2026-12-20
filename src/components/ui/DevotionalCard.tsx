import React from 'react';
import Link from 'next/link';
import { SacredBadge } from './SacredBadge';

interface DevotionalCardProps {
  title: string;
  subtitle?: string;
  excerpt?: string;
  href: string;
  badge?: string;
  badgeColor?: string;
  metaText?: string;
  accentBar?: boolean;
}

export function DevotionalCard({
  title,
  subtitle,
  excerpt,
  href,
  badge,
  badgeColor,
  metaText,
  accentBar = true,
}: DevotionalCardProps) {
  return (
    <Link prefetch={false}
      href={href}
      style={{
        display: 'flex',
        flexDirection: 'column',
        textDecoration: 'none',
        backgroundColor: 'var(--parchment-surface)',
        border: '1px solid var(--parchment-border)',
        borderRadius: '4px',
        padding: '1.25rem',
        position: 'relative',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
        height: '100%',
        boxSizing: 'border-box',
      }}
      className="devotional-card"
    >
      {accentBar && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            backgroundColor: 'var(--color-primary)',
            borderTopLeftRadius: '4px',
            borderTopRightRadius: '4px',
          }}
        />
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '0.5rem',
        }}
      >
        {badge && <SacredBadge label={badge} color={badgeColor} />}
        {metaText && (
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.75rem',
              color: 'var(--color-text-muted)',
            }}
          >
            {metaText}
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
          margin: '0 0 0.375rem 0',
        }}
      >
        {title}
      </h3>

      {subtitle && (
        <p
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '0.9375rem',
            fontStyle: 'italic',
            color: 'var(--color-text-muted)',
            margin: '0 0 0.5rem 0',
          }}
        >
          {subtitle}
        </p>
      )}

      {excerpt && (
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '0.875rem',
            color: 'var(--color-text)',
            lineHeight: 1.5,
            margin: 0,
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
          paddingTop: '0.875rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem',
          fontFamily: 'var(--font-sans)',
          fontSize: '0.8125rem',
          fontWeight: 600,
          color: 'var(--color-primary)',
        }}
      >
        <span>Read details</span>
        <span aria-hidden="true">→</span>
      </div>

      <style>{`
        .devotional-card:hover {
          border-color: var(--color-secondary);
          box-shadow: 0 4px 12px rgba(110, 26, 36, 0.06);
          transform: translateY(-1px);
        }
      `}</style>
    </Link>
  );
}

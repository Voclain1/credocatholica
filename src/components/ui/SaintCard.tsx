import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { SacredBadge } from './SacredBadge';

interface SaintCardProps {
  title: string;
  feastDate?: string | null;
  patronage?: string | null;
  imageUrl?: string | null;
  slug: string;
  isDoctor?: boolean;
  isMartyr?: boolean;
  century?: string | null;
  summary?: string | null;
}

export function SaintCard({
  title,
  feastDate,
  patronage,
  imageUrl,
  slug,
  isDoctor,
  isMartyr,
  century,
  summary,
}: SaintCardProps) {
  return (
    <Link prefetch={false}
      href={`/saints/${slug}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        textDecoration: 'none',
        backgroundColor: 'var(--parchment-surface)',
        border: '1px solid var(--parchment-border)',
        borderRadius: '6px',
        overflow: 'hidden',
        position: 'relative',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
        height: '100%',
        boxSizing: 'border-box',
      }}
      className="saint-card"
    >
      <div
        style={{
          height: '3px',
          backgroundColor: 'var(--color-primary)',
          width: '100%',
        }}
      />

      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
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
          {feastDate ? (
            <SacredBadge label={`Feast: ${feastDate}`} color="var(--color-primary)" />
          ) : (
            <SacredBadge label="Saint" color="var(--color-secondary)" />
          )}

          <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
            {isDoctor && (
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  padding: '0.125rem 0.375rem',
                  backgroundColor: 'rgba(161, 122, 56, 0.12)',
                  color: 'var(--color-secondary)',
                  borderRadius: '3px',
                  letterSpacing: '0.04em',
                }}
              >
                Doctor of Church
              </span>
            )}
            {isMartyr && (
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  padding: '0.125rem 0.375rem',
                  backgroundColor: 'rgba(110, 26, 36, 0.1)',
                  color: 'var(--color-primary)',
                  borderRadius: '3px',
                  letterSpacing: '0.04em',
                }}
              >
                Martyr
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
          {imageUrl && (
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '4px',
                overflow: 'hidden',
                flexShrink: 0,
                border: '1px solid var(--parchment-border)',
                position: 'relative',
                backgroundColor: 'var(--parchment-base)',
              }}
            >
              <Image
                src={imageUrl}
                alt={title}
                fill
                sizes="64px"
                style={{ objectFit: 'cover' }}
              />
            </div>
          )}
          <div style={{ flex: 1 }}>
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--color-primary)',
                lineHeight: 1.25,
                margin: '0 0 0.25rem 0',
              }}
            >
              {title}
            </h3>
            {century && (
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.75rem',
                  color: 'var(--color-text-muted)',
                  margin: 0,
                }}
              >
                {century}
              </p>
            )}
          </div>
        </div>

        {patronage && (
          <div
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.8125rem',
              color: 'var(--color-text-muted)',
              marginBottom: '0.5rem',
              fontStyle: 'italic',
            }}
          >
            <strong>Patron of:</strong> {patronage}
          </div>
        )}

        {summary && (
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '0.875rem',
              color: 'var(--color-text)',
              lineHeight: 1.45,
              margin: '0 0 0.75rem 0',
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
            color: 'var(--color-primary)',
          }}
        >
          <span>View Saint Biography & Devotions</span>
          <span aria-hidden="true">→</span>
        </div>
      </div>

      <style>{`
        .saint-card:hover {
          border-color: var(--color-secondary);
          box-shadow: 0 4px 14px rgba(110, 26, 36, 0.07);
          transform: translateY(-1px);
        }
      `}</style>
    </Link>
  );
}

import React from 'react';

interface SourceNoteProps {
  sourceName?: string;
  sourceUrl?: string;
  rightsStatus?: string;
  verificationStatus?: string;
}

export function SourceNote({
  sourceName = 'Douay-Rheims Bible (Public Domain)',
  sourceUrl,
  rightsStatus = 'PUBLIC_DOMAIN',
  verificationStatus,
}: SourceNoteProps) {
  return (
    <div
      style={{
        marginTop: '2rem',
        paddingTop: '1rem',
        borderTop: '1px solid var(--parchment-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        fontFamily: 'var(--font-sans)',
        fontSize: '0.75rem',
        color: 'var(--color-text-muted)',
      }}
    >
      <div>
        <span>Source: </span>
        {sourceUrl ? (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}
          >
            {sourceName}
          </a>
        ) : (
          <strong style={{ color: 'var(--color-text)' }}>{sourceName}</strong>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        {rightsStatus && (
          <span
            style={{
              padding: '0.125rem 0.375rem',
              backgroundColor: 'var(--parchment-surface)',
              border: '1px solid var(--parchment-border)',
              borderRadius: '2px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {rightsStatus.replace(/_/g, ' ')}
          </span>
        )}
        {verificationStatus && (
          <span
            style={{
              padding: '0.125rem 0.375rem',
              backgroundColor: 'rgba(45, 90, 63, 0.08)',
              color: 'var(--color-tertiary)',
              border: '1px solid rgba(45, 90, 63, 0.2)',
              borderRadius: '2px',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {verificationStatus.replace(/_/g, ' ')}
          </span>
        )}
      </div>
    </div>
  );
}

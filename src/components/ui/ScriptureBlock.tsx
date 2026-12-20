import React from 'react';

interface ScriptureBlockProps {
  heading?: string;
  reference?: string;
  text: string;
  psalmResponse?: string;
  className?: string;
}

export function ScriptureBlock({
  heading,
  reference,
  text,
  psalmResponse,
  className = '',
}: ScriptureBlockProps) {
  return (
    <article
      className={className}
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid var(--parchment-border)',
        borderLeft: '3px solid var(--color-primary)',
        borderRadius: '4px',
        padding: '1.5rem',
        marginBottom: '1.5rem',
      }}
    >
      {(heading || reference) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: '1rem',
            borderBottom: '1px solid var(--parchment-border)',
            paddingBottom: '0.75rem',
            marginBottom: '1rem',
            flexWrap: 'wrap',
          }}
        >
          {heading && (
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--color-primary)',
                margin: 0,
              }}
            >
              {heading}
            </h3>
          )}
          {reference && (
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                letterSpacing: '0.04em',
                color: 'var(--color-secondary)',
                textTransform: 'uppercase',
              }}
            >
              {reference}
            </span>
          )}
        </div>
      )}

      {psalmResponse && (
        <div
          style={{
            backgroundColor: 'var(--parchment-surface)',
            borderLeft: '2px solid var(--color-secondary)',
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            borderRadius: '2px',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontStyle: 'italic',
              fontWeight: 600,
              color: 'var(--color-primary)',
              marginRight: '0.5rem',
            }}
          >
            ℟.
          </span>
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.0625rem',
              fontWeight: 500,
              color: 'var(--color-text)',
            }}
          >
            {psalmResponse}
          </span>
        </div>
      )}

      <div
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.125rem',
          lineHeight: 1.7,
          color: 'var(--color-text)',
          whiteSpace: 'pre-line',
        }}
      >
        {text}
      </div>
    </article>
  );
}

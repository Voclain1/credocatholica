import React from 'react';
import { PresentationReading } from '@/lib/liturgy/service';
import { formatResponsorialPsalm } from '@/lib/liturgy/psalm-formatter';

interface ResponsorialPsalmProps {
  reading: PresentationReading;
}

export function ResponsorialPsalm({ reading }: ResponsorialPsalmProps) {
  const formatted = formatResponsorialPsalm(
    reading.citationRef,
    reading.text,
    reading.response,
    reading.copyrightInfo
  );

  return (
    <article
      className="reading-article psalm-article"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: '2.25rem',
        marginBottom: '2rem',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
      }}
    >
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: '0.75rem',
          paddingBottom: '1rem',
          marginBottom: '1.5rem',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '0.8125rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--color-sacred-gold)',
              display: 'block',
              marginBottom: '0.25rem',
            }}
          >
            {formatted.isCanticle ? 'Responsorial Canticle' : 'Responsorial Psalm'}
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.5rem',
              fontWeight: 600,
              color: 'var(--color-primary)',
            }}
          >
            {formatted.citationRef}
          </h2>
        </div>
      </header>

      {/* Main Responsorial Refrain Header (Only if present) */}
      {formatted.response ? (
        <div
          style={{
            padding: '1rem 1.25rem',
            backgroundColor: 'var(--color-surface-elevated)',
            borderLeft: '4px solid var(--color-sacred-gold)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '2rem',
          }}
        >
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--color-sacred-gold)',
              display: 'block',
              marginBottom: '0.25rem',
            }}
          >
            Responsorial Refrain
          </span>
          <p
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'var(--color-primary)',
              lineHeight: 1.4,
              fontStyle: 'italic',
              margin: 0,
            }}
          >
            R. {formatted.response}
          </p>
        </div>
      ) : (
        <div
          style={{
            marginBottom: '1.5rem',
            fontSize: '0.875rem',
            color: 'var(--color-text-muted)',
            fontStyle: 'italic',
          }}
        >
          (Verses rendered in liturgical stanza structure)
        </div>
      )}

      {/* Stanza Sequence */}
      <div className="psalm-stanzas" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {formatted.stanzas.map((stanza) => (
          <div key={stanza.stanzaNumber} className="psalm-stanza-block">
            {/* Stanza segment label if available */}
            {stanza.label && (
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'var(--color-sacred-gold)',
                  display: 'inline-block',
                  marginBottom: '0.375rem',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                V. {stanza.label}
              </span>
            )}
            <div
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.125rem',
                lineHeight: 1.75,
                color: 'var(--color-text)',
                whiteSpace: 'pre-line',
                maxWidth: '44rem',
              }}
            >
              {stanza.text}
            </div>

            {/* Repeat Refrain after each stanza only when response exists */}
            {formatted.response && (
              <div
                style={{
                  marginTop: '0.875rem',
                  paddingTop: '0.5rem',
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: 'var(--color-sacred-gold)',
                  fontStyle: 'italic',
                }}
              >
                R. {formatted.response}
              </div>
            )}
          </div>
        ))}
      </div>

      <footer
        style={{
          marginTop: '2.5rem',
          paddingTop: '0.875rem',
          borderTop: '1px dotted var(--color-border)',
          fontSize: '0.75rem',
          color: 'var(--color-text-muted)',
          fontStyle: 'italic',
        }}
      >
        {formatted.copyrightInfo}
      </footer>
    </article>
  );
}

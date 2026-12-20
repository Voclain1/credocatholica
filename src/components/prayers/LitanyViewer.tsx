import React from 'react';

interface LitanyLine {
  invocation: string;
  response: string;
}

interface LitanyViewerProps {
  title: string;
  latinTitle?: string | null;
  bodyText: string;
}

/**
 * Parses raw litany text into structured Invocation / Response pairs.
 */
export function parseLitanyLines(rawText: string): LitanyLine[] {
  const lines = rawText.split('\n').map((l) => l.trim()).filter(Boolean);
  const parsed: LitanyLine[] = [];

  for (const line of lines) {
    // Strip any existing V./R. prefixes
    let cleanLine = line.replace(/^[VvRrsS]\.\s*/, '').trim();

    if (cleanLine.includes(' - ')) {
      const [inv, resp] = cleanLine.split(' - ');
      parsed.push({
        invocation: inv.replace(/^[VvRrsS]\.\s*/, '').trim(),
        response: resp.replace(/^[VvRrsS]\.\s*/, '').trim(),
      });
    } else if (cleanLine.toLowerCase().endsWith('have mercy on us.')) {
      const idx = cleanLine.toLowerCase().lastIndexOf('have mercy on us.');
      const inv = cleanLine.substring(0, idx).trim().replace(/,$/, '');
      parsed.push({ invocation: inv, response: 'Have mercy on us.' });
    } else if (cleanLine.toLowerCase().endsWith('pray for us.')) {
      const idx = cleanLine.toLowerCase().lastIndexOf('pray for us.');
      const inv = cleanLine.substring(0, idx).trim().replace(/,$/, '');
      parsed.push({ invocation: inv, response: 'Pray for us.' });
    } else if (cleanLine.toLowerCase().endsWith('deliver us, o lord.')) {
      const idx = cleanLine.toLowerCase().lastIndexOf('deliver us, o lord.');
      const inv = cleanLine.substring(0, idx).trim().replace(/,$/, '');
      parsed.push({ invocation: inv, response: 'Deliver us, O Lord.' });
    } else if (cleanLine.toLowerCase().endsWith('we beseech thee, hear us.')) {
      const idx = cleanLine.toLowerCase().lastIndexOf('we beseech thee, hear us.');
      const inv = cleanLine.substring(0, idx).trim().replace(/,$/, '');
      parsed.push({ invocation: inv, response: 'We beseech Thee, hear us.' });
    } else {
      parsed.push({ invocation: cleanLine, response: '' });
    }
  }

  return parsed;
}

export function LitanyViewer({ title, latinTitle, bodyText }: LitanyViewerProps) {
  const items = parseLitanyLines(bodyText);

  return (
    <div
      className="litany-structured-box"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: '2rem',
        marginBottom: '2.5rem',
      }}
    >
      <header style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.625rem',
            fontWeight: 600,
            color: 'var(--color-primary)',
            margin: 0,
          }}
        >
          {title} {latinTitle ? `(${latinTitle})` : ''}
        </h3>
        <span
          style={{
            fontSize: '0.8125rem',
            color: 'var(--color-text-muted)',
            fontStyle: 'italic',
            display: 'block',
            marginTop: '0.25rem',
          }}
        >
          Traditional Invocation & Response Formula
        </span>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {items.map((item, idx) => {
          const invText = item.invocation.replace(/^[VvRrsS]\.\s*/, '').trim();
          const respText = item.response.replace(/^[VvRrsS]\.\s*/, '').trim();

          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                padding: '0.5rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: idx % 2 === 0 ? 'transparent' : 'var(--color-surface-elevated)',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.125rem',
                  color: 'var(--color-text)',
                  lineHeight: 1.5,
                }}
              >
                V. {invText}
              </span>
              {respText && (
                <span
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.0625rem',
                    fontWeight: 600,
                    color: 'var(--color-sacred-gold)',
                    fontStyle: 'italic',
                    marginLeft: '1.5rem',
                    whiteSpace: 'nowrap',
                  }}
                >
                  R. {respText}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

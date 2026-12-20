import React from 'react';
import ReactMarkdown from 'react-markdown';

interface Props {
  content: string;
  className?: string;
  maxWidth?: string;
}

/**
 * Normalizes editorial Markdown text prior to rendering.
 * Converts Roman numeral section markers (e.g., "I. Overview") at line starts into H2 headings if not already formatted as headings.
 */
function normalizeEditorialMarkdown(content: string): string {
  if (!content) return '';
  return content
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (/^(?![#])(?:I|II|III|IV|V|VI|VII|VIII|IX|X)\.\s+[A-Z]/.test(trimmed)) {
        return `## ${trimmed}`;
      }
      return line;
    })
    .join('\n');
}

export function EditorialContentRenderer({
  content,
  className,
  maxWidth = '68ch',
}: Props) {
  const normalized = normalizeEditorialMarkdown(content);

  return (
    <div
      className={className}
      style={{
        maxWidth,
        margin: '0 auto',
        fontFamily: 'var(--font-sans)',
        color: 'var(--color-text)',
        fontSize: '1.0625rem',
        lineHeight: 1.8,
      }}
    >
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.75rem',
                fontWeight: 600,
                color: 'var(--color-primary)',
                marginTop: '2.25rem',
                marginBottom: '1rem',
                paddingBottom: '0.5rem',
                borderBottom: '1px solid var(--color-border)',
                lineHeight: 1.25,
              }}
            >
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.625rem',
                fontWeight: 600,
                color: 'var(--color-primary)',
                marginTop: '2.25rem',
                marginBottom: '1rem',
                paddingBottom: '0.5rem',
                borderBottom: '1px solid var(--color-border)',
                lineHeight: 1.25,
              }}
            >
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--color-secondary)',
                marginTop: '1.75rem',
                marginBottom: '0.75rem',
                lineHeight: 1.3,
              }}
            >
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p
              style={{
                margin: '1.125rem 0',
                color: 'var(--color-text)',
                lineHeight: 1.8,
              }}
            >
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong
              style={{
                fontWeight: 700,
                color: 'var(--color-primary)',
              }}
            >
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em
              style={{
                fontStyle: 'italic',
              }}
            >
              {children}
            </em>
          ),
          ul: ({ children }) => (
            <ul
              style={{
                margin: '1.25rem 0',
                paddingLeft: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol
              style={{
                margin: '1.25rem 0',
                paddingLeft: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li
              style={{
                color: 'var(--color-text)',
                lineHeight: 1.7,
              }}
            >
              {children}
            </li>
          ),
          blockquote: ({ children }) => (
            <blockquote
              style={{
                margin: '1.5rem 0',
                padding: '1.125rem 1.375rem',
                backgroundColor: 'rgba(245, 241, 233, 0.65)',
                borderLeft: '4px solid var(--color-secondary)',
                borderRadius: '0 4px 4px 0',
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: '1.125rem',
                color: 'var(--color-primary)',
                lineHeight: 1.65,
                boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
              }}
            >
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr
              style={{
                margin: '2rem 0',
                border: 'none',
                borderTop: '1px solid var(--color-border)',
              }}
            />
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              style={{
                color: 'var(--color-primary)',
                fontWeight: 600,
                textDecoration: 'underline',
              }}
            >
              {children}
            </a>
          ),
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
}

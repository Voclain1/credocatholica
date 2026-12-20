import React from 'react';

interface EditorialDividerProps {
  glyph?: string;
  margin?: string;
}

export function EditorialDivider({ glyph = '†', margin = '2.5rem 0' }: EditorialDividerProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        margin,
        width: '100%',
      }}
    >
      <div
        style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(90deg, transparent, var(--parchment-border) 40%, rgba(212, 175, 55, 0.4) 100%)',
        }}
      />
      <span
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '0.875rem',
          color: 'var(--color-secondary)',
          userSelect: 'none',
        }}
      >
        {glyph}
      </span>
      <div
        style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(90deg, rgba(212, 175, 55, 0.4) 0%, var(--parchment-border) 60%, transparent)',
        }}
      />
    </div>
  );
}

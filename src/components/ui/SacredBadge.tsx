import React from 'react';

export type LiturgicalColorType = 'green' | 'violet' | 'white' | 'red' | 'rose' | 'black';

interface SacredBadgeProps {
  label: string;
  color?: LiturgicalColorType | string;
  className?: string;
}

export function SacredBadge({ label, color = 'green', className = '' }: SacredBadgeProps) {
  const normalizedColor = color.toLowerCase();
  
  let bg = 'rgba(45, 90, 63, 0.08)';
  let textColor = '#2D5A3F';
  let borderColor = 'rgba(45, 90, 63, 0.25)';

  if (normalizedColor.includes('violet') || normalizedColor.includes('purple')) {
    bg = 'rgba(74, 35, 90, 0.08)';
    textColor = '#4A235A';
    borderColor = 'rgba(74, 35, 90, 0.25)';
  } else if (normalizedColor.includes('red') || normalizedColor.includes('crimson')) {
    bg = 'rgba(110, 26, 36, 0.08)';
    textColor = '#6E1A24';
    borderColor = 'rgba(110, 26, 36, 0.25)';
  } else if (normalizedColor.includes('white') || normalizedColor.includes('gold')) {
    bg = 'rgba(212, 175, 55, 0.1)';
    textColor = '#7B5819';
    borderColor = 'rgba(212, 175, 55, 0.4)';
  } else if (normalizedColor.includes('rose')) {
    bg = 'rgba(192, 90, 116, 0.1)';
    textColor = '#C05A74';
    borderColor = 'rgba(192, 90, 116, 0.3)';
  }

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.375rem',
        padding: '0.2rem 0.5rem',
        borderRadius: '2px',
        backgroundColor: bg,
        color: textColor,
        border: `1px solid ${borderColor}`,
        fontFamily: 'var(--font-sans)',
        fontSize: '0.6875rem',
        fontWeight: 600,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        lineHeight: 1.2,
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: textColor,
          display: 'inline-block',
        }}
      />
      <span>{label}</span>
    </span>
  );
}

import React from 'react';

interface RubricTextProps {
  children: React.ReactNode;
  inline?: boolean;
}

export function RubricText({ children, inline = false }: RubricTextProps) {
  const Component = inline ? 'span' : 'p';
  return (
    <Component
      style={{
        fontFamily: 'var(--font-serif)',
        fontStyle: 'italic',
        fontSize: '0.9375rem',
        color: 'var(--color-primary)',
        lineHeight: 1.5,
        margin: inline ? '0 0.375rem' : '0.5rem 0',
      }}
    >
      {children}
    </Component>
  );
}

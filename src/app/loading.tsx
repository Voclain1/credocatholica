import React from 'react';

export default function LoadingPage() {
  return (
    <div className="container" style={{ padding: '5rem 1rem', textAlign: 'center', maxWidth: '36rem' }}>
      <p
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.25rem',
          color: 'var(--color-primary)',
          fontStyle: 'italic',
          margin: 0,
        }}
      >
        Loading sacred content...
      </p>
    </div>
  );
}

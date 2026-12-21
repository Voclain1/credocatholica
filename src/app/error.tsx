'use client';

import React from 'react';
import Link from 'next/link';

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container" style={{ padding: '5rem 1rem', textAlign: 'center', maxWidth: '38rem' }}>
      <p style={{ color: 'var(--color-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.875rem' }}>
        Temporary Service Interruption
      </p>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.5rem', color: 'var(--color-primary)', margin: '0.5rem 0 1rem' }}>
        An Unexpected Error Occurred
      </h1>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '1.0625rem', lineHeight: 1.6, marginBottom: '2rem' }}>
        CredoCatholica encountered a temporary issue loading this resource. Please try refreshing the page or return to the main library.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={() => reset()}
          style={{
            padding: '0.75rem 1.5rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--color-primary)',
            color: '#ffffff',
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Try Again
        </button>
        <Link prefetch={false}
          href="/"
          style={{
            padding: '0.75rem 1.5rem',
            borderRadius: 'var(--radius-sm)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-primary)',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Return to Homepage
        </Link>
      </div>
    </div>
  );
}

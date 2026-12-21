import React from 'react';
import Link from 'next/link';
import { MobileNavigation } from './MobileNavigation';

const NAV_ITEMS = [
  { label: 'Today', href: '/today' },
  { label: 'Saints', href: '/saints' },
  { label: 'Prayers', href: '/prayers' },
  { label: 'Rosary', href: '/rosary' },
  { label: 'Novenas', href: '/novenas' },
  { label: 'Catechism', href: '/catechism' },
  { label: 'Documents', href: '/church-documents' },
  { label: 'Learn', href: '/learn' },
];

export function SiteHeader() {
  return (
    <header
      style={{
        backgroundColor: 'var(--parchment-base)',
        borderBottom: '1px solid var(--parchment-border)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 1px 8px rgba(0, 0, 0, 0.04)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px',
          paddingLeft: '1rem',
          paddingRight: '1rem',
          maxWidth: '75rem',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Emblem + Brand Lockup */}
        <Link prefetch={false}
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            textDecoration: 'none',
          }}
        >
          <img
            src="/brand-mark.svg"
            alt="CredoCatholica Emblem"
            width="32"
            height="32"
            style={{ flexShrink: 0, display: 'block' }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.25rem',
                  fontWeight: 600,
                  color: 'var(--color-primary)',
                  letterSpacing: '-0.01em',
                  lineHeight: 1.1,
                }}
              >
                CredoCatholica
              </span>
              <span
                style={{
                  color: 'var(--color-secondary)',
                  fontSize: '0.6875rem',
                  userSelect: 'none',
                }}
              >
                ☩
              </span>
            </div>
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.5625rem',
                fontStyle: 'italic',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                color: 'var(--color-secondary)',
                lineHeight: 1.2,
                marginTop: '0.1rem',
              }}
            >
              Fidelitas in Doctrina
            </span>
          </div>
        </Link>

        {/* Right: Mobile navigation trigger & desktop utilities */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Link prefetch={false}
            href="/today"
            aria-label="Sacred Liturgical Calendar"
            title="Today's Liturgy"
            className="header-desktop-icon"
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px',
              color: 'var(--color-secondary)',
              textDecoration: 'none',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </Link>

          <Link prefetch={false}
            href="/search"
            aria-label="Search Canon & Scriptures"
            title="Search"
            className="header-desktop-icon"
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '4px',
              color: 'var(--color-text-muted)',
              textDecoration: 'none',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </Link>

          <div className="mobile-nav-trigger" style={{ marginLeft: '0.25rem' }}>
            <MobileNavigation items={NAV_ITEMS} />
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .header-desktop-icon {
            display: none !important;
          }
        }
        .icon-button:hover {
          color: var(--color-primary) !important;
          background-color: rgba(110, 26, 36, 0.05);
        }
      `}</style>
    </header>
  );
}

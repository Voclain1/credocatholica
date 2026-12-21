import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getTodayLiturgicalSummary } from '@/lib/liturgy/service';
import { prisma } from '@/lib/prisma';
import { withBuildFallback } from '@/lib/build-fallback';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'CredoCatholica — Daily Liturgical Companion & Reference Treasury',
  description:
    'CredoCatholica is a structured Catholic digital platform providing daily liturgical companionship, a permanent Catholic reference library, and structured formation pathways.',
};

export default async function HomePage() {
  const todaySummary = await withBuildFallback(() => getTodayLiturgicalSummary(), { status: 'EMPTY', formattedDate: '', isoDate: new Date().toISOString().slice(0, 10), timeZoneStrategy: 'build-fallback' });

  const [saintsCount, prayersCount, novenasCount, catechismCount, pathwaysCount] = await withBuildFallback(() => Promise.all([
    prisma.saint.count({ where: { publicationStatus: 'PUBLISHED' } }),
    prisma.prayer.count({ where: { publicationStatus: 'PUBLISHED' } }),
    prisma.novena.count({ where: { publicationStatus: 'PUBLISHED' } }),
    prisma.catechismEntry.count({ where: { publicationStatus: 'PUBLISHED' } }),
    prisma.formationPathway.count({ where: { publicationStatus: 'PUBLISHED' } }),
  ]), [0, 0, 0, 0, 0]);

  const canonicalDate =
    todaySummary.status === 'FOUND'
      ? new Date(todaySummary.data.date)
      : new Date(`${todaySummary.isoDate}T00:00:00Z`);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const daysOfWeek = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const todayWeekday = daysOfWeek[canonicalDate.getUTCDay()];
  const formattedTodayDate = `${monthNames[canonicalDate.getUTCMonth()]} ${canonicalDate.getUTCDate()}, ${canonicalDate.getUTCFullYear()}`;
  const calendarCode = todaySummary.status === 'FOUND' ? todaySummary.data.calendarCode : 'UNIVERSAL';
  const calendarLabel = calendarCode === 'UNIVERSAL' ? 'UNIVERSAL ROMAN CALENDAR' : `${calendarCode} CALENDAR`;

  return (
    <div style={{ backgroundColor: 'var(--parchment-base)', minHeight: '100vh', paddingBottom: '4rem' }}>
      {/* 1. IMAGE-LED SACRED HERO BANNER */}
      <section
        style={{
          position: 'relative',
          width: '100%',
          backgroundColor: '#500211',
          color: '#ffffff',
          overflow: 'hidden',
        }}
      >
        <div className="hero-banner-inner" style={{ position: 'relative', width: '100%', height: '320px', overflow: 'hidden' }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: "url('/images/hero-bg.jpg')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              transform: 'scale(1.02)',
            }}
          />
          {/* Solemn Layered Scrim */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, #500211 0%, rgba(80, 2, 17, 0.75) 55%, rgba(80, 2, 17, 0.35) 100%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse at top, rgba(212, 175, 55, 0.15), transparent 70%)',
            }}
          />
            {/* Hero Content — Strictly Left-Aligned */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: '1.25rem 1.125rem',
                maxWidth: '75rem',
                margin: '0 auto',
                zIndex: 10,
                boxSizing: 'border-box',
                alignItems: 'flex-start',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '3px',
                  backgroundColor: 'rgba(0, 0, 0, 0.45)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(212, 175, 55, 0.25)',
                  marginBottom: '0.5rem',
                }}
              >
                <span style={{ color: '#D4AF37', fontSize: '0.75rem' }}>☩</span>
                <span
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.625rem',
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: '#F0E6D2',
                  }}
                >
                  Catholic Companion & Reference
                </span>
              </div>

              <h1
                style={{
                  fontFamily: 'var(--font-serif)',
                  color: '#ffffff',
                  margin: '0 0 0.5rem 0',
                  textShadow: '0 1px 3px rgba(0,0,0,0.4)',
                }}
              >
                <span
                  style={{
                    display: 'block',
                    fontSize: 'clamp(1.85rem, 5.5vw, 2.5rem)',
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                    lineHeight: 1.15,
                  }}
                >
                  Faith Received.
                </span>
                <span
                  style={{
                    display: 'block',
                    fontSize: 'clamp(1.4rem, 4.2vw, 2rem)',
                    fontStyle: 'italic',
                    fontWeight: 400,
                    color: '#edbf76',
                    letterSpacing: '0.01em',
                    lineHeight: 1.25,
                    marginTop: '0.2rem',
                  }}
                >
                  Truth Preserved. Life Formed.
                </span>
              </h1>

              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.8125rem',
                  color: 'rgba(251, 249, 245, 0.92)',
                  lineHeight: 1.5,
                  margin: '0 0 0.875rem 0',
                  maxWidth: '44ch',
                }}
              >
                A structured Catholic digital platform providing daily liturgical companionship, a permanent reference library, and formation pathways.
              </p>

              {/* Integrated Lower Hero Action Band */}
              <div
                className="hero-action-band"
                style={{
                  display: 'flex',
                  alignItems: 'stretch',
                  gap: '1px',
                  backgroundColor: 'rgba(0, 0, 0, 0.45)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  border: '1px solid rgba(212, 175, 55, 0.35)',
                  backdropFilter: 'blur(8px)',
                  boxShadow: '0 3px 10px rgba(0,0,0,0.3)',
                }}
              >
                <Link prefetch={false}
                  href="/today"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.625rem',
                    backgroundColor: '#6e1a24',
                    color: '#ffffff',
                    padding: '0.5625rem 1.125rem',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                    letterSpacing: '0.09em',
                    textTransform: 'uppercase',
                    transition: 'background-color 0.15s ease',
                  }}
                >
                  <span>Today&apos;s Liturgy</span>
                  <span style={{ color: '#D4AF37', fontSize: '0.875rem' }}>→</span>
                </Link>
                <a
                  href="#reference-treasury"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    color: '#fbf9f5',
                    padding: '0.5625rem 1.125rem',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    letterSpacing: '0.09em',
                    textTransform: 'uppercase',
                    transition: 'background-color 0.15s ease',
                  }}
                >
                  <span>Explore Library</span>
                </a>
              </div>
            </div>
        </div>
      </section>

      {/* 2. SLIM UNIVERSAL SEARCH STRIP OVERLAPPING HERO */}
      <section style={{ maxWidth: '75rem', margin: '-14px auto 1.75rem', padding: '0 1.125rem', position: 'relative', zIndex: 20 }}>
        <form
          action="/search"
          method="GET"
          id="credo-search-form"
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
            padding: '0.4375rem 0.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            border: '1px solid var(--parchment-border)',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          }}
        >
          <div style={{ color: 'var(--color-secondary)', display: 'flex', alignItems: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <input
            type="text"
            name="q"
            id="credo-search"
            placeholder="Search saints, prayers, Catechism, encyclicals..."
            required
            minLength={2}
            style={{
              width: '100%',
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.8125rem',
              color: 'var(--color-text)',
              padding: '0.2rem 0',
            }}
          />
          <button
            type="submit"
            className="search-strip-shortcut"
            style={{
              backgroundColor: 'var(--parchment-surface)',
              color: 'var(--color-text-muted)',
              fontSize: '0.625rem',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              padding: '0.2rem 0.45rem',
              borderRadius: '3px',
              border: '1px solid var(--parchment-border)',
              cursor: 'pointer',
            }}
          >
            ⌘K
          </button>
        </form>
      </section>

      {/* DENSE CONTENT CONTAINER */}
      <main style={{ maxWidth: '75rem', margin: '0 auto', padding: '0 1.25rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {/* 3. PILLAR I — DAILY COMPANION (TODAY'S LITURGY CARD) */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--color-secondary)' }}>
                PILLAR I
              </span>
              <span style={{ color: 'var(--color-text-muted)', opacity: 0.4 }}>•</span>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-muted)' }}>
                DAILY COMPANION
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', backgroundColor: 'rgba(45, 90, 63, 0.12)', color: 'var(--color-tertiary)', padding: '0.2rem 0.5rem', borderRadius: '3px', fontSize: '0.6875rem', fontWeight: 600 }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-tertiary)' }} />
              <span>{todaySummary.status === 'FOUND' ? todaySummary.data.liturgicalColor : 'Green'} • {todaySummary.status === 'FOUND' ? todaySummary.data.season.name : 'Ordinary Time'}</span>
            </div>
          </div>

          {/* Liturgical Primary Lectern Card */}
          <article
            style={{
              backgroundColor: 'var(--parchment-surface)',
              borderRadius: '4px',
              border: '1px solid var(--parchment-border)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 1px 4px rgba(24, 23, 22, 0.04)',
            }}
          >
            {/* Top Solemn Gold Stripe */}
            <div
              style={{
                height: '3px',
                background: 'linear-gradient(90deg, #D4AF37 0%, #7b5819 50%, #D4AF37 100%)',
              }}
            />

            <div style={{ padding: '1.125rem 1.375rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.125rem' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--color-secondary)' }}>
                  {todayWeekday} • {calendarLabel}
                </span>
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.625rem',
                    fontWeight: 600,
                    color: 'var(--color-primary)',
                    lineHeight: 1.2,
                    margin: '0.125rem 0 0',
                  }}
                >
                  {todaySummary.status === 'FOUND'
                    ? (todaySummary.data.principalCelebration?.title ||
                       (todaySummary.data.notes ? todaySummary.data.notes.replace(/\.$/, '') : null) ||
                       todaySummary.data.season.name)
                    : 'Twenty-third Sunday in Ordinary Time'}
                </h2>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                  {formattedTodayDate}
                </span>
              </div>

              {/* Sanctoral Callout Pill (dynamically rendered for secondary celebrations/optional memorials) */}
              {todaySummary.status === 'FOUND' && todaySummary.data.secondaryCelebrations.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  {todaySummary.data.secondaryCelebrations.map((celeb) => {
                    const rankLabel = celeb.isOptional ? 'Optional Memorial' : celeb.rank.replace(/_/g, ' ');
                    return (
                      <div
                        key={celeb.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.375rem 0.625rem',
                          borderRadius: '3px',
                          backgroundColor: '#ffffff',
                          border: '1px solid var(--parchment-border)',
                        }}
                      >
                        <span style={{ color: 'var(--color-secondary)', fontSize: '0.875rem' }}>🕯</span>
                        <span
                          style={{
                            fontFamily: 'var(--font-sans)',
                            fontSize: '0.75rem',
                            color: 'var(--color-text)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <strong>{rankLabel}:</strong> {celeb.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Introit Snippet */}
              <div
                style={{
                  position: 'relative',
                  paddingLeft: '0.875rem',
                  paddingTop: '0.5rem',
                  paddingBottom: '0.5rem',
                  paddingRight: '0.75rem',
                  backgroundColor: 'rgba(245, 241, 233, 0.5)',
                  borderLeft: '3px solid var(--color-primary)',
                  borderRadius: '0 4px 4px 0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.375rem' }}>
                  <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 600, color: 'var(--color-primary)', fontSize: '0.8125rem' }}>
                    ℣. Introit
                  </span>
                  <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '0.875rem', color: 'var(--color-text)', margin: 0, lineHeight: 1.35 }}>
                    “Justus es, Dómine, et rectum judícium tuum...”
                  </p>
                </div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: '0.25rem 0 0 0', lineHeight: 1.4 }}>
                  You are righteous, O Lord, and your judgment is right; deal with your servant according to your mercy.
                </p>
              </div>

              {/* Reading Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', paddingTop: '0.125rem' }}>
                {todaySummary.status === 'FOUND' && todaySummary.data.readings.length > 0 ? (
                  todaySummary.data.readings.map((r) => {
                    let label = 'I';
                    let color = 'var(--color-primary)';
                    if (r.type === 'SECOND_READING') {
                      label = 'II';
                      color = 'var(--color-primary)';
                    } else if (r.type === 'RESPONSORIAL_PSALM') {
                      label = '℟';
                      color = 'var(--color-secondary)';
                    } else if (r.type === 'GOSPEL') {
                      label = '†';
                      color = 'var(--color-primary)';
                    }
                    return (
                      <span
                        key={r.id}
                        style={{
                          backgroundColor: '#ffffff',
                          color: 'var(--color-text)',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '0.6875rem',
                          fontWeight: 600,
                          padding: '0.2rem 0.5rem',
                          borderRadius: '3px',
                          border: '1px solid var(--parchment-border)',
                        }}
                      >
                        <strong style={{ fontFamily: 'var(--font-serif)', color, marginRight: '0.25rem' }}>{label}</strong>
                        {r.citationRef}
                      </span>
                    );
                  })
                ) : (
                  <>
                    <span style={{ backgroundColor: '#ffffff', color: 'var(--color-text)', fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600, padding: '0.2rem 0.5rem', borderRadius: '3px', border: '1px solid var(--parchment-border)' }}>
                      <strong style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-primary)' }}>I</strong> Ez 33:7–9
                    </span>
                    <span style={{ backgroundColor: '#ffffff', color: 'var(--color-text)', fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600, padding: '0.2rem 0.5rem', borderRadius: '3px', border: '1px solid var(--parchment-border)' }}>
                      <strong style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-secondary)' }}>℟</strong> Ps 95:1–9
                    </span>
                    <span style={{ backgroundColor: '#ffffff', color: 'var(--color-text)', fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600, padding: '0.2rem 0.5rem', borderRadius: '3px', border: '1px solid var(--parchment-border)' }}>
                      <strong style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-primary)' }}>†</strong> Mt 18:15–20
                    </span>
                  </>
                )}
              </div>

              {/* Action bar */}
              <div style={{ paddingTop: '0.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Link prefetch={false}
                  href="/today"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    color: 'var(--color-primary)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  <span>Open Today&apos;s Mass Readings</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <button
                  type="button"
                  aria-label="Listen to Audio Missal"
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    backgroundColor: '#ffffff',
                    color: 'var(--color-secondary)',
                    border: '1px solid var(--parchment-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                </button>
              </div>
            </div>
          </article>
        </section>

        {/* 4. SACRED DEVOTIONS BENTO GRID (2x2) */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 600, color: 'var(--color-primary)', margin: 0 }}>
              Sacred Devotions
            </h3>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--color-secondary)' }}>
              LITURGY & RITES
            </span>
          </div>

          <div className="bento-grid-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.625rem' }}>
            {/* Holy Rosary */}
            <Link prefetch={false}
              href="/rosary"
              style={{
                backgroundColor: '#ffffff',
                padding: '0.875rem 1rem',
                borderRadius: '4px',
                border: '1px solid var(--parchment-border)',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '125px',
                boxSizing: 'border-box',
                boxShadow: '0 1px 3px rgba(24, 23, 22, 0.03)',
              }}
              className="bento-card"
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '4px', backgroundColor: 'var(--parchment-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </div>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', padding: '0.125rem 0.375rem', borderRadius: '2px', backgroundColor: 'rgba(161, 122, 56, 0.15)', color: 'var(--color-secondary)' }}>
                  Joyful
                </span>
              </div>
              <div>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', fontWeight: 600, color: 'var(--color-primary)', margin: '0 0 0.125rem 0', lineHeight: 1.25 }}>
                  The Holy Rosary
                </h4>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: 0 }}>
                  4 Mystery Sets • Stepper
                </p>
              </div>
            </Link>

            {/* Prayers Treasury */}
            <Link prefetch={false}
              href="/prayers"
              style={{
                backgroundColor: '#ffffff',
                padding: '0.875rem 1rem',
                borderRadius: '4px',
                border: '1px solid var(--parchment-border)',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '125px',
                boxSizing: 'border-box',
                boxShadow: '0 1px 3px rgba(24, 23, 22, 0.03)',
              }}
              className="bento-card"
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '4px', backgroundColor: 'var(--parchment-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-secondary)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                  </svg>
                </div>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', padding: '0.125rem 0.375rem', borderRadius: '2px', backgroundColor: 'rgba(110, 26, 36, 0.1)', color: 'var(--color-primary)' }}>
                  {prayersCount} Texts
                </span>
              </div>
              <div>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', fontWeight: 600, color: 'var(--color-primary)', margin: '0 0 0.125rem 0', lineHeight: 1.25 }}>
                  Prayers Treasury
                </h4>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: 0 }}>
                  Latin & English Antiphons
                </p>
              </div>
            </Link>

            {/* Saints Library */}
            <Link prefetch={false}
              href="/saints"
              style={{
                backgroundColor: '#ffffff',
                padding: '0.875rem 1rem',
                borderRadius: '4px',
                border: '1px solid var(--parchment-border)',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '125px',
                boxSizing: 'border-box',
                boxShadow: '0 1px 3px rgba(24, 23, 22, 0.03)',
              }}
              className="bento-card"
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '4px', backgroundColor: 'var(--parchment-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', padding: '0.125rem 0.375rem', borderRadius: '2px', backgroundColor: 'var(--parchment-surface)', color: 'var(--color-text-muted)' }}>
                  {saintsCount} Lives
                </span>
              </div>
              <div>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', fontWeight: 600, color: 'var(--color-primary)', margin: '0 0 0.125rem 0', lineHeight: 1.25 }}>
                  Saints Library
                </h4>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: 0 }}>
                  Hagiography & Patronages
                </p>
              </div>
            </Link>

            {/* Novenas Treasury */}
            <Link prefetch={false}
              href="/novenas"
              style={{
                backgroundColor: '#ffffff',
                padding: '0.875rem 1rem',
                borderRadius: '4px',
                border: '1px solid var(--parchment-border)',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '125px',
                boxSizing: 'border-box',
                boxShadow: '0 1px 3px rgba(24, 23, 22, 0.03)',
              }}
              className="bento-card"
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '4px', backgroundColor: 'var(--parchment-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-secondary)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </div>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', padding: '0.125rem 0.375rem', borderRadius: '2px', backgroundColor: 'rgba(74, 35, 90, 0.1)', color: '#4A235A' }}>
                  {novenasCount} Novenas
                </span>
              </div>
              <div>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', fontWeight: 600, color: 'var(--color-primary)', margin: '0 0 0.125rem 0', lineHeight: 1.25 }}>
                  Novenas Treasury
                </h4>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: 0 }}>
                  Daily Focused Intentions
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* 5. INTERACTIVE ROSARY DECADES TRACK */}
        <section
          style={{
            backgroundColor: 'var(--parchment-surface)',
            padding: '0.875rem 1rem',
            borderRadius: '4px',
            border: '1px solid var(--parchment-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.625rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <span style={{ color: 'var(--color-secondary)', fontSize: '0.875rem' }}>✦</span>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-secondary)' }}>
                Today&apos;s Mysteries: Joyful
              </span>
            </div>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
              Saturday Dedication
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.375rem' }}>
            {[
              { id: 'I', label: 'Annunc.' },
              { id: 'II', label: 'Visit.' },
              { id: 'III', label: 'Nativ.' },
              { id: 'IV', label: 'Present.' },
              { id: 'V', label: 'Finding' },
            ].map((bead) => (
              <Link prefetch={false}
                key={bead.id}
                href="/rosary"
                style={{
                  flex: 1,
                  padding: '0.4375rem 0.25rem',
                  borderRadius: '3px',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--parchment-border)',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.125rem',
                }}
              >
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                  {bead.id}
                </span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.625rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                  {bead.label}
                </span>
              </Link>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.125rem', fontSize: '0.75rem', fontFamily: 'var(--font-sans)' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>Fruit of the Mystery: Humility & Purity</span>
            <Link prefetch={false} href="/rosary" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>
              Begin Beads →
            </Link>
          </div>
        </section>

        {/* 6. PILLAR II — PERMANENT REFERENCE TREASURY */}
        <section id="reference-treasury" style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', paddingTop: '0.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--color-secondary)' }}>
                PILLAR II
              </span>
              <span style={{ color: 'var(--color-text-muted)', opacity: 0.4 }}>•</span>
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-muted)' }}>
                PERMANENT REFERENCE
              </span>
            </div>
            <span style={{ color: 'var(--color-secondary)', fontSize: '0.875rem' }}>☩</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {/* Catechism */}
            <Link prefetch={false}
              href="/catechism"
              style={{
                backgroundColor: '#ffffff',
                padding: '1rem 1.25rem',
                borderRadius: '4px',
                border: '1px solid var(--parchment-border)',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.375rem',
                boxShadow: '0 1px 3px rgba(24, 23, 22, 0.03)',
              }}
              className="reference-card"
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-primary)' }}>
                  Four Pillars of Doctrine
                </span>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>📖</span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1875rem', fontWeight: 600, color: 'var(--color-primary)', margin: 0 }}>
                Catechism of the Catholic Church
              </h3>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.45 }}>
                Explore canonical paragraph indexes spanning The Profession of Faith, Sacraments, Life in Christ, and Christian Prayer.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.25rem' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', backgroundColor: 'var(--parchment-surface)', color: 'var(--color-text)', padding: '0.125rem 0.375rem', borderRadius: '2px' }}>
                  Part I–IV Complete
                </span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-secondary)' }}>
                  Browse Index →
                </span>
              </div>
            </Link>

            {/* Church Documents */}
            <Link prefetch={false}
              href="/church-documents"
              style={{
                backgroundColor: '#ffffff',
                padding: '1rem 1.25rem',
                borderRadius: '4px',
                border: '1px solid var(--parchment-border)',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.375rem',
                boxShadow: '0 1px 3px rgba(24, 23, 22, 0.03)',
              }}
              className="reference-card"
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-secondary)' }}>
                  Magisterial Corpus
                </span>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>📜</span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1875rem', fontWeight: 600, color: 'var(--color-primary)', margin: 0 }}>
                Church Documents & Constitutions
              </h3>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.45 }}>
                Full authoritative Latin and English editions of Vatican II Constitutions (Lumen Gentium, Dei Verbum), Encyclicals, and Apostolic Exhortations.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.25rem' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', backgroundColor: 'var(--parchment-surface)', color: 'var(--color-text)', padding: '0.125rem 0.375rem', borderRadius: '2px' }}>
                  Sacred Councils
                </span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-secondary)' }}>
                  Consult Corpus →
                </span>
              </div>
            </Link>

            {/* Formation Pathways */}
            <Link prefetch={false}
              href="/learn"
              style={{
                backgroundColor: '#ffffff',
                padding: '1rem 1.25rem',
                borderRadius: '4px',
                border: '1px solid var(--parchment-border)',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.375rem',
                boxShadow: '0 1px 3px rgba(24, 23, 22, 0.03)',
              }}
              className="reference-card"
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-primary)' }}>
                  {pathwaysCount} Guided Curricula
                </span>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>🎓</span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1875rem', fontWeight: 600, color: 'var(--color-primary)', margin: 0 }}>
                Structured Formation Pathways
              </h3>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8125rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.45 }}>
                Step-by-step masterclasses traversing foundational theology, systematic apologetics, contemplative lectio divina, and the Order of the Mass.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.25rem' }}>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', backgroundColor: 'var(--parchment-surface)', color: 'var(--color-text)', padding: '0.125rem 0.375rem', borderRadius: '2px' }}>
                  All Vocations
                </span>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                  Start Pathway →
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* 7. LATIN DEVOTIONAL ACCENT BANNER */}
        <section
          style={{
            backgroundColor: '#5A111A',
            color: '#ffffff',
            padding: '1.25rem 1.5rem',
            borderRadius: '4px',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.375rem',
            boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
          }}
        >
          <span style={{ color: '#D4AF37', fontSize: '0.875rem' }}>☩</span>
          <p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.125rem', color: '#edbf76', margin: 0 }}>
            “Lex orandi, lex credendi, lex vivendi.”
          </p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255, 255, 255, 0.85)', margin: 0, maxWidth: '40ch' }}>
            The law of prayer is the law of faith is the law of life.
          </p>
        </section>
      </main>

      <style>{`
        @media (max-width: 640px) {
          .hero-banner-inner {
            height: 390px !important;
          }
          .hero-action-band {
            flex-direction: column !important;
            width: 100% !important;
          }
          .hero-action-band > a {
            justify-content: center !important;
            text-align: center !important;
            padding: 0.625rem 1rem !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }
          .search-strip-shortcut {
            display: none !important;
          }
          .bento-grid-container {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 0.5rem !important;
          }
        }
        @media (max-width: 400px) {
          .bento-grid-container {
            grid-template-columns: 1fr !important;
          }
        }
        @media (min-width: 768px) {
          .mobile-only-bottom-nav {
            display: none !important;
          }
        }
        .bento-card, .reference-card {
          transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.15s ease;
        }
        .bento-card:hover, .reference-card:hover {
          border-color: var(--color-secondary) !important;
          box-shadow: 0 4px 12px rgba(110, 26, 36, 0.06) !important;
          transform: translateY(-1px);
        }
        #credo-search-form:focus-within {
          border-color: var(--color-secondary) !important;
          box-shadow: 0 2px 10px rgba(161, 122, 56, 0.15) !important;
        }
      `}</style>
    </div>
  );
}

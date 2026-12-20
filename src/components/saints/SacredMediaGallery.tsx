'use client';

import React, { useState } from 'react';

export interface SacredMediaItem {
  id: string;
  title: string;
  subject?: string | null;
  creator?: string | null;
  dateCreated?: string | null;
  sourceUrl: string;
  imageUrl: string;
  license: string;
  licenseUrl?: string | null;
  attribution: string;
  mediaType: string;
  altText: string;
  isPrimary?: boolean;
  isRelic?: boolean;
}

interface SacredMediaGalleryProps {
  media: SacredMediaItem[];
}

export function SacredMediaGallery({ media }: SacredMediaGalleryProps) {
  const [failedIds, setFailedIds] = useState<Set<string>>(new Set());

  if (!media || media.length === 0) return null;

  const validMedia = media.filter((m) => !failedIds.has(m.id));
  if (validMedia.length === 0) return null;

  const primaryAsset = validMedia.find((m) => m.isPrimary) || validMedia[0];
  const secondaryAssets = validMedia.filter((m) => m.id !== primaryAsset.id);

  const handleImageError = (id: string) => {
    setFailedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <section style={{ marginBottom: '3rem' }}>
      <h2
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.75rem',
          color: 'var(--color-primary)',
          marginBottom: '1rem',
        }}
      >
        Sacred Media & Art
      </h2>

      {/* Featured Primary Image */}
      <figure
        style={{
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          marginBottom: '1.5rem',
          margin: 0,
        }}
      >
        <div style={{ position: 'relative', width: '100%', maxHeight: '450px', backgroundColor: '#0f172a', textAlign: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={primaryAsset.imageUrl}
            alt={primaryAsset.altText}
            onError={() => handleImageError(primaryAsset.id)}
            style={{
              maxHeight: '450px',
              maxWidth: '100%',
              objectFit: 'contain',
              display: 'block',
              margin: '0 auto',
            }}
          />
        </div>
        <figcaption
          style={{
            padding: '1.25rem',
            backgroundColor: 'var(--color-surface)',
            fontSize: '0.875rem',
            lineHeight: 1.5,
            color: 'var(--color-text)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' }}>
            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', color: 'var(--color-primary)' }}>
              {primaryAsset.title}
            </strong>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                padding: '0.2rem 0.5rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-sacred-gold)',
                border: '1px solid var(--color-border)',
              }}
            >
              {primaryAsset.mediaType}
            </span>
          </div>

          {(() => {
            const rawCreator = primaryAsset.creator?.trim();
            const isInvalidCreator = !rawCreator || rawCreator.toLowerCase().includes('public domain') || rawCreator.toLowerCase().includes('master sacred artist');
            const displayCreator = isInvalidCreator ? 'Unknown' : rawCreator;
            const displayDate = primaryAsset.dateCreated?.trim() || 'Date unknown';
            return (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem', margin: '0.25rem 0' }}>
                Artist/Creator: {displayCreator}
                {' • '}
                Date: {displayDate}
              </p>
            );
          })()}

          <div
            style={{
              marginTop: '0.5rem',
              paddingTop: '0.5rem',
              borderTop: '1px dotted var(--color-border)',
              fontSize: '0.75rem',
              color: 'var(--color-text-muted)',
            }}
          >
            Attribution & License: {primaryAsset.attribution} ({primaryAsset.license}) •{' '}
            <a
              href={primaryAsset.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--color-sacred-gold)', textDecoration: 'underline' }}
            >
              Source Link
            </a>
          </div>
        </figcaption>
      </figure>

      {/* Secondary Assets Grid */}
      {secondaryAssets.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
          {secondaryAssets.map((asset) => (
            <figure
              key={asset.id}
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
                margin: 0,
              }}
            >
              <div style={{ height: '160px', backgroundColor: '#0f172a', overflow: 'hidden', textAlign: 'center' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.imageUrl}
                  alt={asset.altText}
                  onError={() => handleImageError(asset.id)}
                  style={{ height: '100%', width: '100%', objectFit: 'cover' }}
                />
              </div>
              <figcaption style={{ padding: '0.75rem', fontSize: '0.75rem', lineHeight: 1.4 }}>
                <strong style={{ display: 'block', color: 'var(--color-primary)', marginBottom: '0.25rem' }}>
                  {asset.title}
                </strong>
                <span style={{ color: 'var(--color-text-muted)' }}>
                  {asset.mediaType} • {asset.license}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}

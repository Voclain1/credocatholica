'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { DocumentCard } from '@/components/ui/DocumentCard';

/**
 * Client-side filtering for the statically prerendered /church-documents
 * listing. The ?type= filter that used to force a dynamic server render +
 * Prisma query on every request now runs in the browser over the full
 * published list shipped once by the ISR page (24h).
 */

export interface DocumentListItem {
  id: string;
  title: string;
  slug: string;
  documentType: string;
  author?: string;
  promulgatedDate?: string;
  summary: string | null;
}

const DOC_TYPES: { key: string; label: string }[] = [
  { key: 'COUNCIL_CONSTITUTION', label: 'Conciliar Constitutions' },
  { key: 'ENCYCLICAL', label: 'Encyclicals' },
  { key: 'APOSTOLIC_EXHORTATION', label: 'Apostolic Exhortations' },
  { key: 'BULL', label: 'Papal Bulls' },
  { key: 'MOTU_PROPRIO', label: 'Motu Proprio' },
  { key: 'CATECHISM', label: 'Catechetical Documents' },
];

export function DocumentsListingView({
  documents,
  typeFilter,
}: {
  documents: DocumentListItem[];
  typeFilter: string;
}) {
  return (
    <>
      {/* Filter Tabs */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          justifyContent: 'center',
          marginBottom: '2.5rem',
        }}
      >
        <Link
          prefetch={false}
          href="/church-documents"
          style={{
            padding: '0.375rem 0.875rem',
            borderRadius: '2px',
            fontSize: '0.8125rem',
            fontWeight: 600,
            textDecoration: 'none',
            fontFamily: 'var(--font-sans)',
            border: '1px solid var(--parchment-border)',
            backgroundColor: !typeFilter ? 'var(--color-primary)' : 'var(--parchment-surface)',
            color: !typeFilter ? '#ffffff' : 'var(--color-primary)',
          }}
        >
          All Documents
        </Link>
        {DOC_TYPES.map((dt) => (
          <Link
            prefetch={false}
            key={dt.key}
            href={`/church-documents?type=${dt.key}`}
            style={{
              padding: '0.375rem 0.875rem',
              borderRadius: '2px',
              fontSize: '0.8125rem',
              fontWeight: 600,
              textDecoration: 'none',
              fontFamily: 'var(--font-sans)',
              border: '1px solid var(--parchment-border)',
              backgroundColor: typeFilter === dt.key ? 'var(--color-primary)' : 'var(--parchment-surface)',
              color: typeFilter === dt.key ? '#ffffff' : 'var(--color-primary)',
            }}
          >
            {dt.label}
          </Link>
        ))}
      </div>

      {/* Documents List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {documents.map((doc) => (
          <DocumentCard
            key={doc.id}
            title={doc.title}
            slug={doc.slug}
            documentType={doc.documentType.replace(/_/g, ' ')}
            author={doc.author}
            promulgatedDate={doc.promulgatedDate}
            summary={doc.summary}
          />
        ))}
      </div>
    </>
  );
}

export function DocumentsListing({ documents }: { documents: DocumentListItem[] }) {
  const searchParams = useSearchParams();
  const raw = searchParams.get('type')?.trim().toUpperCase() || '';
  const typeFilter = DOC_TYPES.some((dt) => dt.key === raw) ? raw : '';
  const filtered = typeFilter
    ? documents.filter((d) => d.documentType === typeFilter)
    : documents;

  return <DocumentsListingView documents={filtered} typeFilter={typeFilter} />;
}

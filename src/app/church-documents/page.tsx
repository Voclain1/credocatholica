import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { EditorialSectionHeader } from '@/components/ui/EditorialSectionHeader';
import { DocumentCard } from '@/components/ui/DocumentCard';
import { prisma } from '@/lib/prisma';
import { DocumentType } from '@/generated/prisma/client';

export const metadata: Metadata = {
  title: 'Church Documents Treasury — Conciliar & Papal Magisterium',
  description:
    'Explore authoritative Church documents, Vatican II conciliar constitutions, papal encyclicals, and apostolic exhortations on CredoCatholica.',
};

export default async function ChurchDocumentsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const typeFilter = params.type?.trim().toUpperCase() || '';

  const whereClause: any = {
    publicationStatus: 'PUBLISHED',
  };

  if (typeFilter && Object.values(DocumentType).includes(typeFilter as DocumentType)) {
    whereClause.documentType = typeFilter as DocumentType;
  }

  const documents = await prisma.churchDocument.findMany({
    where: whereClause,
    orderBy: { title: 'asc' },
  });

  const docTypes: { key: DocumentType; label: string }[] = [
    { key: 'COUNCIL_CONSTITUTION', label: 'Conciliar Constitutions' },
    { key: 'ENCYCLICAL', label: 'Encyclicals' },
    { key: 'APOSTOLIC_EXHORTATION', label: 'Apostolic Exhortations' },
    { key: 'BULL', label: 'Papal Bulls' },
    { key: 'MOTU_PROPRIO', label: 'Motu Proprio' },
    { key: 'CATECHISM', label: 'Catechetical Documents' },
  ];

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        <EditorialSectionHeader
          kicker="Magisterial Treasury"
          title="Church Documents & Magisterium"
          subtitle="A canonical reference repository of solemn conciliar constitutions, papal encyclicals, apostolic letters, and magisterial declarations."
        />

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
          {docTypes.map((dt) => (
            <Link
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
              author={doc.issuingAuthority || doc.latinTitle || undefined}
              promulgatedDate={doc.promulgationDate ? new Date(doc.promulgationDate).getFullYear().toString() : undefined}
              summary={doc.summary}
            />
          ))}
        </div>
      </Container>
    </div>
  );
}


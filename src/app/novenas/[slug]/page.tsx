import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { enumerateStaticParams } from '@/lib/static-params';
import NovenaDetailClient, {
  NovenaDetailView,
  type NovenaData,
} from '@/components/novenas/NovenaDetailClient';

export const revalidate = 86400;

// Unknown slugs 404 at the edge with zero function/DB invocation.
// See src/lib/static-params.ts for the fail-safe enumeration contract.
export const dynamicParams = false;

export async function generateStaticParams() {
  return enumerateStaticParams('novenas', async () => {
    const rows = await prisma.novena.findMany({
      where: { publicationStatus: 'PUBLISHED' },
      select: { slug: true },
    });
    return rows.map((r) => ({ slug: r.slug }));
  });
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const novena = await prisma.novena.findUnique({ where: { slug } });
  if (!novena || novena.publicationStatus !== 'PUBLISHED') return { title: '404: Novena Not Found' };

  const canonicalUrl = `https://credocatholica.com/novenas/${novena.slug}`;
  const title = `${novena.title} — 9-Day Catholic Devotion`;
  const description = novena.summary;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'CredoCatholica',
      images: [{ url: '/og/og-novena.png', width: 1200, height: 630, type: 'image/png', alt: title }],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og/og-novena.png'],
    },
  };
}

export default async function NovenaDetailPage({ params }: Props) {
  const { slug } = await params;

  const novena = await prisma.novena.findUnique({
    where: { slug },
    include: {
      saint: { select: { slug: true, name: true } },
      days: {
        orderBy: { dayNumber: 'asc' },
        select: {
          id: true,
          dayNumber: true,
          title: true,
          intention: true,
          reflectionText: true,
          prayerText: true,
        },
      },
    },
  });

  if (!novena || novena.publicationStatus !== 'PUBLISHED' || novena.days.length === 0) {
    notFound();
  }

  const data: NovenaData = {
    slug: novena.slug,
    title: novena.title,
    summary: novena.summary,
    openingPrayer: novena.openingPrayer,
    closingPrayer: novena.closingPrayer,
    saint: novena.saint,
    days: novena.days,
  };

  // Static page (all 9 days in props); ?day= is read client-side so day
  // URLs never invoke a function or wake the database. Fallback is the
  // day-1 view, which is also the static HTML.
  return (
    <Suspense fallback={<NovenaDetailView novena={data} currentDayNumber={1} />}>
      <NovenaDetailClient novena={data} />
    </Suspense>
  );
}

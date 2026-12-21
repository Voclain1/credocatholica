import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { getLiturgicalDayByDate } from '@/lib/liturgy/service';
import { LiturgicalDayHeader } from '@/components/liturgy/LiturgicalDayHeader';
import { CelebrationSummary } from '@/components/liturgy/CelebrationSummary';
import { ReadingSetSelector } from '@/components/liturgy/ReadingSetSelector';
import { LiturgicalEmptyState } from '@/components/liturgy/LiturgicalEmptyState';

export const revalidate = 86400;

// Only a bounded window of dates around the build date exists. Without
// dynamicParams=false, every crawler-invented /date/<anything> URL cost a
// fresh server render + Prisma query; now unknown dates 404 at the CDN
// with no function invocation. The window slides forward on each deploy.
export const dynamicParams = false;

const DATE_WINDOW_DAYS = 370;

export function generateStaticParams() {
  const params: { date: string }[] = [];
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  for (let offset = -DATE_WINDOW_DAYS; offset <= DATE_WINDOW_DAYS; offset += 1) {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + offset);
    params.push({ date: d.toISOString().split('T')[0] });
  }
  return params;
}

function parseDateParam(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (isNaN(parsed.getTime())) return null;
  // Reject overflow dates such as 2026-02-31 that Date silently rolls over.
  if (parsed.toISOString().split('T')[0] !== date) return null;
  return parsed;
}

interface Props {
  params: Promise<{ date: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  if (!parseDateParam(date)) notFound();
  return {
    title: `Liturgy for ${date} | CredoCatholica`,
    description: `Daily liturgical companion, Scripture readings, and observances for ${date} in the Universal Roman Calendar.`,
  };
}

export default async function LiturgicalDatePage({ params }: Props) {
  const { date } = await params;
  const targetDate = parseDateParam(date);

  if (!targetDate) {
    notFound();
  }

  const result = await getLiturgicalDayByDate(targetDate);

  return (
    <div style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <Container>
        {result.status === 'FOUND' ? (
          <main id="liturgical-content" aria-label={`Liturgical Readings for ${date}`}>
            <LiturgicalDayHeader
              formattedDate={result.data.formattedDate}
              season={result.data.season}
              seasonWeek={result.data.seasonWeek}
              yearCycle={result.data.yearCycle}
              weekdayCycle={result.data.weekdayCycle}
              liturgicalColor={result.data.liturgicalColor}
              gloriaRequired={result.data.gloriaRequired}
              creedRequired={result.data.creedRequired}
              notes={result.data.notes}
            />

            <CelebrationSummary
              principalCelebration={result.data.principalCelebration}
              secondaryCelebrations={result.data.secondaryCelebrations}
            />

            {result.data.readingSets.length > 0 && (
              <ReadingSetSelector readingSets={result.data.readingSets} />
            )}
          </main>
        ) : (
          <LiturgicalEmptyState formattedDate={date} />
        )}
      </Container>
    </div>
  );
}

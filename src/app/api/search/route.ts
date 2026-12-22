import { NextRequest, NextResponse } from 'next/server';
import { performGlobalSearch } from '@/lib/search/service';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const q = searchParams.get('q') || '';

  if (!q || q.trim().length < 2) {
    return NextResponse.json(
      { query: q, results: [] },
      { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600' } },
    );
  }

  try {
    const results = await performGlobalSearch(q);
    // Identical queries are served from the CDN for a day instead of
    // re-running seven Prisma queries per request.
    return NextResponse.json(
      { query: q, results },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
        },
      },
    );
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}

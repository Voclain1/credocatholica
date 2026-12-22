import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Plain GET is a static, CDN-cached liveness response: it must NOT wake
 * the Neon compute. Uptime monitors pinging this every few minutes keep
 * the database awake around the clock (scale-to-zero is 5 min), burning
 * the monthly compute allowance.
 *
 * Use ?deep=1 for a real database check (uncached); that is the only
 * variant that touches Prisma.
 */
export async function GET(request: NextRequest) {
  const deep = request.nextUrl.searchParams.get('deep') === '1';

  if (!deep) {
    return NextResponse.json(
      {
        status: 'healthy',
        database: 'not-checked',
        application: 'CredoCatholica',
        phase: 'M3',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      {
        status: 'healthy',
        database: 'connected',
        application: 'CredoCatholica',
        phase: 'M3',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        database: 'disconnected',
        application: 'CredoCatholica',
        phase: 'M3',
        error: error.message || 'Database ping failed',
        timestamp: new Date().toISOString(),
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

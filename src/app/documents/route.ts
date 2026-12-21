import { NextResponse } from 'next/server';

// Permanent-shape redirect, cached at the CDN so crawler hits on the old
// /documents URL never invoke a function.
export function GET(request: Request) {
  return NextResponse.redirect(new URL('/church-documents', request.url), {
    status: 307,
    headers: {
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}

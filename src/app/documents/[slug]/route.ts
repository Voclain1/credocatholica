import { NextResponse } from 'next/server';

// Permanent-shape redirect, cached at the CDN so crawler hits on old
// /documents/<slug> URLs never invoke a function.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  return NextResponse.redirect(new URL(`/church-documents/${slug}`, request.url), {
    status: 307,
    headers: {
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}

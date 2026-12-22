/**
 * Enumerates real slugs for `generateStaticParams` on detail routes that
 * export `dynamicParams = false`.
 *
 * Safety contract (round 3, Neon compute exhaustion):
 * - DATABASE_URL absent entirely (local / preview builds without the
 *   variable): return [] so the build still passes. Detail pages 404 in
 *   that build only — acceptable for local validation, never production,
 *   where DATABASE_URL is confirmed present at build time (round 2
 *   listings prerendered real data on Vercel).
 * - DATABASE_URL set but the query fails or returns zero rows: THROW.
 *   Returning [] here would deploy a site where every detail page 404s
 *   (dynamicParams=false). Failing the deploy keeps the previous,
 *   working deployment live instead.
 */
export async function enumerateStaticParams<T>(
  label: string,
  query: () => Promise<T[]>,
): Promise<T[]> {
  if (!process.env.DATABASE_URL) {
    console.warn(
      `[static-params] DATABASE_URL not set; skipping ${label} enumeration ` +
        '(detail pages will 404 in this build only).',
    );
    return [];
  }
  const rows = await query();
  if (rows.length === 0) {
    throw new Error(
      `[static-params] ${label} enumeration returned zero rows with ` +
        'DATABASE_URL set; refusing to deploy dynamicParams=false routes ' +
        'with no static params (every detail page would 404).',
    );
  }
  return rows;
}

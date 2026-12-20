/**
 * Runs a database query for a page that is prerendered at build time.
 *
 * Preview/build environments may not have a reachable DATABASE_URL
 * (e.g. the variable scoped to Production only on Vercel). Failing the
 * whole build for that would block deploys, so during the production
 * build phase only, a failed query falls back to the supplied empty
 * value and ISR regenerates the page with real data after deploy.
 *
 * At runtime (ISR regeneration or on-demand rendering) errors are
 * rethrown unchanged: a real database outage must surface as an error,
 * never as silently cached empty content.
 */
export async function withBuildFallback<T>(
  query: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await query();
  } catch (error) {
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      console.warn(
        '[build-fallback] Database unreachable during build; ' +
          'prerendering with fallback data. ISR will regenerate after deploy.',
      );
      return fallback;
    }
    throw error;
  }
}

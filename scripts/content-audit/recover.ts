import { createHash } from 'node:crypto';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve, relative, isAbsolute, join, dirname, basename, sep } from 'node:path';
import { Client } from 'pg';

const tables = [
  'LiturgicalSeason', 'LiturgicalDay', 'Celebration', 'LiturgicalDayCelebration',
  'ReadingSet', 'Reading', 'Saint', 'Patronage', 'SaintPatronage', 'Vocation',
  'SaintVocation', 'Prayer', 'SaintPrayer', 'Novena', 'SaintNovena', 'NovenaDay',
  'CatechismEntry', 'ChurchDocument', 'Reflection', 'FormationPathway',
  'FormationModule', 'FormationLesson', 'MigrationRecord',
] as const;

function sha256(value: string) {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length !== 2 || args[0] !== '--output-dir' || !isAbsolute(args[1])) {
    throw new Error('Usage: pnpm content:recover --output-dir /absolute/new-private-directory');
  }
  // Explicit connection only: no dotenv discovery or fallback.
  const connectionString = process.env.CONTENT_RECOVERY_DATABASE_URL;
  if (!connectionString) throw new Error('CONTENT_RECOVERY_DATABASE_URL is required; no database queried.');
  const root = realpathSync(process.cwd());
  const output = join(realpathSync(dirname(resolve(args[1]))), basename(resolve(args[1])));
  const rel = relative(root, output);
  if (rel === '' || (!rel.startsWith('..' + sep) && rel !== '..' && !isAbsolute(rel))) {
    throw new Error('Recovery output must be outside the repository.');
  }
  // Exclusive directory creation; partial snapshots never receive a completion manifest.
  mkdirSync(output, { mode: 0o700 });
  const client = new Client({ connectionString });
  const entries: { table: string; file: string; count: number; sha256: string }[] = [];
  const capturedAt = new Date().toISOString();
  let inTransaction = false;
  try {
    await client.connect();
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    inTransaction = true;
    await client.query("SET LOCAL statement_timeout = '120s'");
    await client.query("SET LOCAL TIME ZONE 'UTC'");
    const catalog = await client.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name"
    );
    const found = new Set(catalog.rows.map(row => row.table_name));
    const missing = tables.filter(table => !found.has(table));
    if (missing.length) throw new Error('Expected content tables missing: ' + missing.join(', '));
    // Discover discrepancies without dumping unknown tables that may contain private user data.
    const unknownTables = [...found].filter(table => !tables.some(expected => expected === table) && table !== '_prisma_migrations');
    for (const table of tables) {
      // Table names are a fixed, audited allowlist. PostgreSQL serializes rows
      // directly so numbers, nulls, and text are not normalized by JS.
      const result = await client.query<{ record: string }>(
        'SELECT row_to_json(t)::text AS record FROM public."' + table + '" AS t ORDER BY t.id'
      );
      const data = result.rows.map(row => row.record).join('\n') + (result.rows.length ? '\n' : '');
      const file = table + '.jsonl';
      writeFileSync(join(output, file), data, { flag: 'wx', mode: 0o600 });
      entries.push({ table, file, count: result.rows.length, sha256: sha256(data) });
    }
    await client.query('COMMIT');
    inTransaction = false;
    const manifest = {
      formatVersion: 1, capturedAt, completedAt: new Date().toISOString(),
      scope: 'ALLOWLISTED_PUBLIC_CONTENT_TABLES_ALL_PUBLICATION_STATES',
      verificationStatus: 'RECOVERED_UNVERIFIED',
      publicationAuthorized: false,
      unknownTablesRequiringReview: unknownTables,
      completeKnownTableSnapshot: true,
      completeProductionCorpus: false,
      tables: entries,
    };
    writeFileSync(join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    console.log(JSON.stringify({ capturedTables: entries.length, totalRows: entries.reduce((n, x) => n + x.count, 0), unknownTablesRequiringReview: unknownTables, verificationStatus: manifest.verificationStatus }, null, 2));
  } finally {
    if (inTransaction) await client.query('ROLLBACK').catch(() => {});
    await client.end().catch(() => {});
  }
}

main().catch(() => {
  // Do not log connection strings, query values or raw driver errors.
  console.error('Recovery failed. No complete snapshot should be assumed without manifest.json. Check the configured connection, schema and output location.');
  process.exitCode = 1;
});

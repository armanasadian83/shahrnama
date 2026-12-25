import 'reflect-metadata';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createPool, inTransaction } from './database';

async function main() {
  const pool = createPool();
  try {
    const directory = resolve(__dirname, '../migrations');
    const filenames = (await readdir(directory)).filter((name) => /^\d+_.+\.sql$/.test(name)).sort();
    await inTransaction(pool, async (client) => {
      await client.query('SELECT pg_advisory_xact_lock($1)', [8_413_671]);
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          filename text PRIMARY KEY,
          applied_at timestamptz NOT NULL DEFAULT now()
        )
      `);
      const appliedRows = await client.query<{ filename: string }>('SELECT filename FROM schema_migrations');
      const applied = new Set(appliedRows.rows.map((row) => row.filename));
      for (const filename of filenames) {
        if (applied.has(filename)) continue;
        await client.query(await readFile(resolve(directory, filename), 'utf8'));
        await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [filename]);
        console.log('Applied migration ' + filename);
      }
    });
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Migration failed');
  process.exitCode = 1;
});

import 'reflect-metadata';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { isEmail } from 'class-validator';
import { createPool, inTransaction } from './database';
import { insertListingSql, listingValues, type ListingData } from './listing-data';
import { hashPassword } from './password';

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if ((email || password) && (!email || !isEmail(email) || !password || password.length < 16 || password.length > 200)) {
    throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of 16 to 200 characters.');
  }

  const filename = resolve(__dirname, '../seeds/listings.json');
  const listings = JSON.parse(await readFile(filename, 'utf8')) as Array<ListingData & { id: string }>;
  const adminHash = email && password ? await hashPassword(password) : null;

  const pool = createPool();
  try {
    await inTransaction(pool, async (client) => {
      for (const listing of listings) {
        await client.query(
          insertListingSql + ' ON CONFLICT (id) DO NOTHING',
          listingValues(listing.id, listing, 'published', null, null),
        );
      }

      if (email && adminHash) {
        await client.query(`
          INSERT INTO users (id, name, email, role, password_hash) VALUES ($1, $2, $3, 'admin', $4)
          ON CONFLICT (email) DO NOTHING
        `, [randomUUID(), 'مدیر شهرنما', email, adminHash]);
      }
    });
    console.log('Seed complete.');
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Seed failed');
  process.exitCode = 1;
});

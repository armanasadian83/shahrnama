import { Global, Injectable, Module, type OnModuleDestroy } from '@nestjs/common';
import { Pool, type PoolClient, type QueryResultRow } from 'pg';

export function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required. Set it in backend/.env.');
  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
}

export async function inTransaction<T>(pool: Pool, action: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  let releaseError: Error | undefined;
  try {
    await client.query('BEGIN');
    const result = await action(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      releaseError = rollbackError instanceof Error ? rollbackError : new Error('Database rollback failed');
    }
    throw error;
  } finally {
    client.release(releaseError);
  }
}

@Injectable()
export class Database implements OnModuleDestroy {
  private readonly pool = createPool();

  query<Row extends QueryResultRow = QueryResultRow>(sql: string, values: readonly unknown[] = []) {
    return this.pool.query<Row>(sql, [...values]);
  }

  transaction<T>(action: (client: PoolClient) => Promise<T>) {
    return inTransaction(this.pool, action);
  }

  onModuleDestroy() {
    return this.pool.end();
  }
}

@Global()
@Module({ providers: [Database], exports: [Database] })
export class DatabaseModule {}

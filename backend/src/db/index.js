import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema.js';

const { Pool } = pg;

/**
 * Resolve the PostgreSQL connection string for the active environment.
 * Uses TEST_DATABASE_URL when NODE_ENV === 'test' to isolate test runs.
 */
export function getDatabaseUrl() {
  if (process.env.NODE_ENV === 'test') {
    return (
      process.env.TEST_DATABASE_URL ||
      'postgresql://postgres:postgres@127.0.0.1:5433/eventgrid_test'
    );
  }
  return (
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres@127.0.0.1:5433/eventgrid'
  );
}

export const pool = new Pool({
  connectionString: getDatabaseUrl(),
});

export const db = drizzle(pool, { schema });

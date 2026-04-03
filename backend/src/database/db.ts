import { Pool, PoolClient, QueryResult } from 'pg';
import dotenv from 'dotenv';
import { mockQuery, enableMockDb, useMockDb } from './mockDb';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', () => {
  // silenced – handled in testConnection
});

export async function query<T = unknown>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  if (useMockDb) {
    const result = mockQuery(text, params);
    return { rows: result.rows as T[], rowCount: result.rows.length, command: '', oid: 0, fields: [] };
  }
  try {
    return await pool.query<T>(text, params);
  } catch (err) {
    console.error('[DB] Query error:', text.substring(0, 80), err);
    throw err;
  }
}

export async function getClient(): Promise<PoolClient> {
  return pool.connect();
}

export async function testConnection(): Promise<void> {
  if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('user:password')) {
    enableMockDb();
    return;
  }
  try {
    const res = await pool.query('SELECT NOW() as now');
    console.log('[DB] PostgreSQL conectado:', res.rows[0].now);
  } catch {
    console.warn('[DB] PostgreSQL no disponible. Activando modo demo (base de datos en memoria).');
    enableMockDb();
  }
}

export { pool };

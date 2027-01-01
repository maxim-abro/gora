import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool, PoolClient, PoolConfig } from 'pg';
import { required, secret } from '../config';
import { applicationSchemas } from './schemas';

export function connection(): PoolConfig {
  const host = required('PGHOST');
  const mode = process.env.PG_TLS ?? 'verify';
  const local = host === '127.0.0.1' || host === '::1';
  if (mode === 'off' && (!local || process.env.NODE_ENV === 'production'))
    throw new Error('TLS required');
  if (mode === 'loopback' && !local) throw new Error('Local TLS requires loopback');
  const root = process.env.NODE_ENV === 'test' ? process.env.GORA_TEST_SCHEMA : undefined;
  const path = applicationSchemas(root).join(',');
  return {
    host,
    options: [process.env.PGOPTIONS, '-c search_path=' + path].filter(Boolean).join(' '),
    port: Number(process.env.PGPORT || 5432),
    user: required('PGUSER'),
    database: required('PGDATABASE'),
    password: secret('PGPASSWORD'),
    ssl: mode === 'off' ? false : { rejectUnauthorized: mode !== 'loopback' },
    max: 10,
    connectionTimeoutMillis: 4000,
    statement_timeout: 8000,
    idle_in_transaction_session_timeout: 10000,
    application_name: 'gora-api',
  };
}
@Injectable()
export class Db implements OnModuleDestroy {
  readonly pool = new Pool(connection());
  constructor() {
    this.pool.on('error', () => console.error('Idle database connection lost'));
  }
  async tx<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
    const c = await this.pool.connect();
    try {
      await c.query('BEGIN');
      const v = await fn(c);
      await c.query('COMMIT');
      return v;
    } catch (e) {
      await c.query('ROLLBACK').catch(() => {});
      throw e;
    } finally {
      c.release();
    }
  }
  async onModuleDestroy() {
    await this.pool.end();
  }
}

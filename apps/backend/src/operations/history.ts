import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { basename, resolve } from 'node:path';
import { Db } from '../database/db';
import { Metrics } from '../monitoring/metrics';

export const apiVersion: string = require('../../package.json').version;
const sha = process.env.GORA_COMMIT || basename(resolve(__dirname, '../../../..'));

@Injectable()
export class History implements OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  private running = false;
  private lastCheck = 0;
  private queued = new Map<string, number>();
  constructor(
    private readonly db: Db,
    private readonly metrics: Metrics,
  ) {}
  error(component: string, version: string, area: string, kind: string) {
    const key = JSON.stringify([component, version, area, kind]);
    if (this.queued.size < 512 || this.queued.has(key))
      this.queued.set(key, (this.queued.get(key) || 0) + 1);
  }
  async release(component: string, version: string, commit: string) {
    if (!/^\d+\.\d+\.\d+(?:\+\d+)?$/.test(version) || !/^[a-f0-9]{40}$/.test(commit)) return;
    await this.db.pool.query(
      `INSERT INTO deployed_versions(component,version,sha)
      SELECT $1,$2,$3 WHERE (SELECT sha FROM deployed_versions WHERE component=$1 ORDER BY id DESC LIMIT 1) IS DISTINCT FROM $3
      OR (SELECT version FROM deployed_versions WHERE component=$1 ORDER BY id DESC LIMIT 1) IS DISTINCT FROM $2`,
      [component, version, commit],
    );
  }
  private async discover() {
    await this.release('api', apiVersion, sha);
    if (
      process.env.NODE_ENV !== 'production' ||
      !process.env.WEB_ORIGINS?.split(',').includes('https://gora.digital')
    )
      return;
    await Promise.all(
      ['site', 'admin'].map(async (component) => {
        try {
          const res = await fetch(
            'https://' + (component === 'site' ? '' : 'admin.') + 'gora.digital/release.json',
            { redirect: 'error', signal: AbortSignal.timeout(4500) },
          );
          if (!res.ok) return;
          const data = (await res.json()) as { version: string; sha: string };
          if (typeof data.version === 'string' && typeof data.sha === 'string')
            await this.release(component, data.version, data.sha);
        } catch {
          /* Keep the last confirmed release. Retry next interval. */
        }
      }),
    );
  }
  async flush() {
    if (this.running) return;
    this.running = true;
    const queue = this.queued;
    this.queued = new Map();
    const rows = [...queue].map(([key, hits]) => {
      const [component, version, area, kind] = JSON.parse(key);
      return { component, version, area, kind, hits };
    });
    const m = this.metrics.report(this.db.pool);
    const http = this.metrics.http.interval(),
      sql = this.metrics.sql.interval();
    try {
      await this.db.tx(async (c) => {
        await c.query(
          'INSERT INTO health_samples(cpu,ram,http,sql_time,errors) VALUES ($1,$2,$3,$4,$5)',
          [m.hostCpu, m.hostMemoryPercent, http, sql, rows.reduce((n, r) => n + r.hits, 0)],
        );
        if (rows.length)
          await c.query(
            `INSERT INTO fault_counts(hour,component,version,area,kind,hits)
          SELECT date_trunc('hour',now()),component,version,area,kind,hits
          FROM jsonb_to_recordset($1) AS f(component text,version text,area text,kind text,hits int)
          ON CONFLICT(hour,component,version,area,kind) DO UPDATE SET hits=fault_counts.hits+excluded.hits,last_seen=now()`,
            [JSON.stringify(rows)],
          );
      });
    } catch (e) {
      for (const [k, n] of queue)
        if (this.queued.size < 512 || this.queued.has(k))
          this.queued.set(k, (this.queued.get(k) || 0) + n);
      throw e;
    } finally {
      this.running = false;
    }
  }
  start() {
    const tick = () => {
      if (Date.now() - this.lastCheck >= 300000) {
        this.lastCheck = Date.now();
        void this.discover().catch(() => console.warn('Release check failed'));
      }
      void this.flush().catch(() => console.warn('Metrics snapshot failed'));
    };
    tick();
    this.timer = setInterval(tick, 60000).unref();
  }
  async onModuleDestroy() {
    clearInterval(this.timer);
    if (this.queued.size)
      await this.flush().catch(() => console.warn('Metrics unavailable during shutdown'));
  }
}

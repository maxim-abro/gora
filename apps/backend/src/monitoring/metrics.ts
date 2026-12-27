import type { ClientFault, ServiceMetrics, TimingSummary } from '@gora/shared';
import { cpus, freemem, totalmem } from 'node:os';
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import type { Pool, PoolClient } from 'pg';

type Sample = { label: string; ms: number; error: boolean };

// Bounded snapshots per process. Never retain URLs, SQL, parameters or stack traces.
export class Timings {
  private samples: Sample[] = [];
  private cursor = 0;
  private window: number[] = [];
  interval() {
    const sorted = this.window.filter(Number.isFinite).sort((a, b) => a - b);
    this.window = [];
    return sorted[Math.ceil(sorted.length * 0.95) - 1] ?? null;
  }
  constructor(private readonly threshold: number) {}
  add(label: string, ms: number, error = false) {
    this.window[this.cursor] = Math.round(ms * 10) / 10;
    this.samples[this.cursor] = { label, ms: Math.round(ms * 10) / 10, error };
    this.cursor = (this.cursor + 1) % 1024;
  }
  read(): TimingSummary {
    const samples = this.samples.slice().sort((a, b) => a.ms - b.ms);
    const slow = samples.filter((s) => s.ms >= this.threshold);
    const worst = slow.at(-1);
    return {
      samples: samples.length,
      p95: samples[Math.ceil(samples.length * 0.95) - 1]?.ms ?? 0,
      errors: samples.filter((s) => s.error).length,
      slow: slow.length,
      slowest: worst ? { label: worst.label, ms: worst.ms } : null,
    };
  }
}

function cpuTimes() {
  let total = 0,
    idle = 0;
  for (const { times } of cpus()) {
    idle += times.idle;
    total += Object.values(times).reduce((a, b) => a + b, 0);
  }
  return { total, idle };
}

const counters = () => ({ vue: 0, runtime: 0, promise: 0 });
@Injectable()
export class Metrics implements OnModuleDestroy {
  readonly http = new Timings(500);
  readonly sql = new Timings(100);
  private browser = { games: counters(), inventory: counters(), site: counters() };
  private peak = 0;
  private cpu = 0;
  private hostCpu = 0;
  private lag = 0;
  private timer?: NodeJS.Timeout;

  fault({ area, kind }: ClientFault) {
    this.browser[area][kind]++;
  }

  observe(pool: Pool) {
    let last = performance.now(),
      usage = process.cpuUsage(),
      host = cpuTimes();
    this.timer = setInterval(() => {
      const now = performance.now(),
        elapsed = now - last;
      const next = process.cpuUsage(),
        current = cpuTimes();
      this.cpu = Math.round((next.user + next.system - usage.user - usage.system) / (elapsed * 10));
      this.hostCpu = Math.round(
        100 * (1 - (current.idle - host.idle) / Math.max(1, current.total - host.total)),
      );
      this.lag = Math.max(0, Math.round(elapsed - 2000));
      this.peak = Math.max(this.peak, pool.waitingCount);
      host = current;
      usage = next;
      last = now;
    }, 2000).unref();
    pool.on('acquire', () => {
      this.peak = Math.max(this.peak, pool.waitingCount);
    });
    pool.on('connect', (client) => this.watchQueries(client));
  }

  onFailure?: (label: string) => void;
  // pg uses callbacks for pool.query and promises inside transactions.
  private watchQueries(client: PoolClient) {
    const times = this.sql;
    const onFailure = this.onFailure;
    client.query = new Proxy(client.query, {
      apply(target, self, args) {
        const start = performance.now();
        const finish = (failed: boolean) => {
          const ms = performance.now() - start;
          const text = typeof args[0] === 'string' ? args[0] : '';
          const tag =
            ms >= 100
              ? text.match(
                  /\b(?:reaction_summary|reaction_results|player_summary|activity_results|achievement_notifications|legal_receipts|site_visits|game_terms|choice_credits|cosmetic_items|crystal_purchases|sessions|users)\b/i,
                )?.[0]
              : undefined;
          if (failed) onFailure?.(tag ?? 'SQL');
          times.add(tag ?? 'SQL', ms, failed);
        };
        const i = args.length - 1,
          done = args[i];
        if (typeof done === 'function')
          args[i] = (...values: unknown[]) => {
            finish(!!values[0]);
            return done(...values);
          };
        try {
          const result = Reflect.apply(target, self, args);
          if (typeof done !== 'function' && result instanceof Promise)
            result.then(
              () => finish(false),
              () => finish(true),
            );
          return result;
        } catch (e) {
          finish(true);
          throw e;
        }
      },
    });
  }

  report(pool: Pool): ServiceMetrics {
    return {
      uptime: Math.floor(process.uptime()),
      cpu: this.cpu,
      hostCpu: this.hostCpu,
      rssMiB: Math.round(process.memoryUsage().rss / 1048576),
      hostMemoryPercent: Math.round(100 * (1 - freemem() / totalmem())),
      lagMs: this.lag,
      pool: {
        active: pool.totalCount - pool.idleCount,
        limit: pool.options.max,
        waiting: pool.waitingCount,
        peakWaiting: this.peak,
      },
      http: this.http.read(),
      sql: this.sql.read(),
      browser: this.browser,
    };
  }
  onModuleDestroy() {
    clearInterval(this.timer);
  }
}

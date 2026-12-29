import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Db } from '../database/db';
@Injectable()
export class Cleanup implements OnModuleInit, OnModuleDestroy {
  private cleanup?: NodeJS.Timeout;
  constructor(private readonly db: Db) {}
  async onModuleInit() {
    await this.purge();
    this.cleanup = setInterval(
      () => this.purge().catch(() => console.error('Scheduled cleanup failed')),
      3600000,
    ).unref();
  }
  onModuleDestroy() {
    clearInterval(this.cleanup);
  }
  private async purge() {
    await this.db.pool
      .query(`DELETE FROM franchise_uploads WHERE created_at<now()-interval '2 hours';
      DELETE FROM franchise_images i WHERE created_at<now()-interval '7 days'
      AND NOT EXISTS (SELECT FROM franchise_media m WHERE m.image_id=i.id)`);
    await this.db.pool.query(`DELETE FROM health_samples WHERE sampled_at<now()-interval '31 days';
      DELETE FROM fault_counts WHERE hour<now()-interval '31 days'`);
    // Preserve anonymous cohort totals as the oldest day leaves the existing visit window.
    await this.db.pool
      .query(`WITH d AS (SELECT (now() AT TIME ZONE 'Europe/Moscow')::date AS today),
      cohort AS (SELECT DISTINCT user_id,day FROM site_visits JOIN users ON id=user_id CROSS JOIN d
        WHERE day=(verified_at AT TIME ZONE 'Europe/Moscow')::date AND day<today-30 AND day>=today-60),
      visits AS (SELECT DISTINCT user_id,day FROM site_visits WHERE user_id IS NOT NULL)
      INSERT INTO retention_totals(day,days,eligible,returned)
      SELECT c.day+n.days,n.days,count(*)::int,count(v.user_id)::int
      FROM cohort c CROSS JOIN d CROSS JOIN (VALUES(1),(7),(30)) n(days)
      LEFT JOIN visits v ON v.day=c.day+n.days AND v.user_id=c.user_id
      WHERE c.day+n.days>today-30 GROUP BY c.day,n.days ON CONFLICT DO NOTHING`);
    await this.db.pool.query(
      "DELETE FROM retention_totals WHERE day<=(now() AT TIME ZONE 'Europe/Moscow')::date-30",
    );
    // Cleanup must also run when everyone has declined analytics.
    await this.db.pool
      .query(`DELETE FROM site_visits WHERE day < (now() AT TIME ZONE 'Europe/Moscow')::date - 30;
      DELETE FROM project_launches WHERE launched_at < now() - interval '31 days';
      DELETE FROM gem_earnings WHERE earned_at < now() - interval '31 days'`);
    await this.db.pool.query(
      "DELETE FROM legal_tickets WHERE closed_at < now()-interval '30 days'; DELETE FROM legal_receipts WHERE browser IS NOT NULL AND created_at<now()-interval '180 days'",
    );
    await this.db.pool.query('DELETE FROM sessions WHERE expires_at<=now()');
    await this.db.pool.query('DELETE FROM email_tokens WHERE expires_at<=now()');
    await this.db.pool.query(
      "DELETE FROM users WHERE verified_at IS NULL AND password_changed_at < now()-interval '7 days'",
    );
  }
}

import {
  Controller,
  Get,
  Post,
  Header,
  Param,
  ParseUUIDPipe,
  NotFoundException,
  StreamableFile,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AccessLevel, Current } from '../auth/access';
import type { Session } from '../auth/auth.service';
import { Db } from '../database/db';
import { lockProgress, recordMilestones } from '../progress/milestones';

const order = `(a.published->>'year')::int,(a.published->>'position')::int,a.created_at,a.id`;
const liveArticle = `FROM franchise_entries a JOIN franchise_entries f ON a.parent_id=f.id
 WHERE a.visible AND f.visible AND a.id=$1`;

@AccessLevel('public')
@Controller('franchises')
export class FranchiseController {
  constructor(private readonly db: Db) {}
  @Get()
  async catalog() {
    const { rows } = await this.db.pool
      .query(`SELECT f.published AS series, count(a.id)::int AS total,
 min((a.published->>'year')::int) AS first,max((a.published->>'year')::int) AS last,
 coalesce((array_agg(a.published->>'cover' ORDER BY ${order}) FILTER(WHERE a.id IS NOT NULL AND a.published->>'cover'<>f.published->>'cover'))[1:2],ARRAY[]::text[]) AS posters
 FROM franchise_entries f LEFT JOIN franchise_entries a ON a.parent_id=f.id AND a.visible
 WHERE f.parent_id IS NULL AND f.visible GROUP BY f.id ORDER BY f.created_at,f.id`);
    return rows.map(({ series, ...counts }) => ({ ...series, ...counts }));
  }
  @Get('timeline/:slug')
  async timeline(@Param('slug') slug: string) {
    const {
      rows: [row],
    } = await this.db.pool.query(
      `SELECT f.published AS series,coalesce(
 jsonb_agg((a.published-'body')||jsonb_build_object('id',a.id) ORDER BY ${order}) FILTER(WHERE a.id IS NOT NULL),'[]') AS items
 FROM franchise_entries f LEFT JOIN franchise_entries a ON a.parent_id=f.id AND a.visible
 WHERE f.parent_id IS NULL AND f.visible AND f.published->>'slug'=$1 GROUP BY f.id`,
      [slug],
    );
    if (!row) throw new NotFoundException();
    return { ...row.series, items: row.items };
  }
  @Get('articles/:id')
  async article(@Param('id', ParseUUIDPipe) id: string) {
    const {
      rows: [row],
    } = await this.db.pool.query('SELECT a.published ' + liveArticle, [id]);
    if (!row) throw new NotFoundException();
    return row.published;
  }
  @Get('images/:id')
  @Header('Cross-Origin-Resource-Policy', 'cross-origin')
  @Throttle({ default: { ttl: 60000, limit: 600 } })
  async image(@Param('id', ParseUUIDPipe) id: string) {
    const {
      rows: [row],
    } = await this.db.pool.query(
      `SELECT i.image FROM franchise_images i
 WHERE i.id=$1 AND EXISTS(SELECT FROM franchise_media m JOIN franchise_entries a ON m.entry_id=a.id
 LEFT JOIN franchise_entries f ON f.id=a.parent_id WHERE m.image_id=i.id AND m.live AND a.visible AND (a.parent_id IS NULL OR f.visible))`,
      [id],
    );
    if (!row) throw new NotFoundException();
    return new StreamableFile(row.image, { type: 'image/webp' });
  }
  @AccessLevel('account')
  @Get('reads/:slug')
  async reads(@Current() s: Session, @Param('slug') slug: string) {
    const { rows } = await this.db.pool.query(
      `SELECT a.id FROM franchise_reads r JOIN franchise_entries a ON r.article_id=a.id
 JOIN franchise_entries f ON a.parent_id=f.id WHERE r.user_id=$1 AND a.visible AND f.visible AND f.published->>'slug'=$2`,
      [s.user.id, slug],
    );
    return rows.map((row) => row.id);
  }
  @AccessLevel('account')
  @Post('reads/:id')
  async mark(@Current() s: Session, @Param('id', ParseUUIDPipe) id: string) {
    const user = s.user.id;
    return this.db.tx(async (c) => {
      await lockProgress(c, user);
      if (!(await c.query('SELECT 1 ' + liveArticle + ' FOR SHARE OF a,f', [id])).rowCount)
        throw new NotFoundException();
      const { rowCount } = await c.query(
        'INSERT INTO franchise_reads(user_id,article_id) VALUES($1,$2) ON CONFLICT DO NOTHING',
        [user, id],
      );
      if (rowCount) await recordMilestones(c, user);
      return { added: !!rowCount };
    });
  }
}

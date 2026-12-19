import type { AnalyticsProject, DashboardPeriod, SiteEvent } from '@gora/shared';
import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsIn, IsObject, IsUUID, ValidateIf, ValidateNested } from 'class-validator';
import type { Request, Response } from 'express';
import { Reader, type CountryResponse } from 'mmdb-lib';
import { readFileSync } from 'node:fs';
import { isIP } from 'node:net';
import { AccessLevel } from './access';
import { AuthService } from './auth.service';
import { browserRequest } from './browser';
import { dashboard } from './dashboard';
import { Db } from './db';
import { gamePlayer } from './game-player';
import { digest } from './security';

class Launch {
  @IsUUID('4') id!: string;
  @IsIn([
    'start',
    'choices',
    'duel',
    'hero-rgb',
    'memory',
    'color',
    'raid',
    'cinema',
  ] satisfies AnalyticsProject[])
  project!: AnalyticsProject;
}
class EventDto implements SiteEvent {
  @IsUUID('4') browserId!: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => Launch)
  launch?: Launch;
}

const countries = new Reader<CountryResponse & { country_code: string }>(
  readFileSync(
    require.resolve('@ip-location-db/geo-whois-asn-country-mmdb/geo-whois-asn-country.mmdb'),
  ),
);
function country(ip = '') {
  const address = ip.replace(/^::ffff:/i, '');
  return isIP(address) ? countries.get(address)?.country_code || 'ZZ' : 'ZZ';
}
function device(agent = '') {
  if (/ipad|tablet|kindle|silk\/|android(?!.*mobile)|macintosh.*mobile/i.test(agent))
    return 'tablet';
  if (/mobile|iphone|ipod|windows phone/i.test(agent)) return 'mobile';
  if (/windows|macintosh|linux|cros/i.test(agent)) return 'desktop';
  return 'unknown';
}

@Controller()
export class AnalyticsController {
  constructor(
    private readonly db: Db,
    private readonly auth: AuthService,
  ) {}
  private pruneAfter = 0;

  @AccessLevel('public')
  @Post('analytics/events')
  @HttpCode(200)
  async track(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() event: EventDto,
  ) {
    if (!browserRequest(req)) throw new ForbiddenException();
    const ua = req.get('user-agent');
    if (/bot\b|spider|crawler|preview/i.test(ua || '')) return { ok: true };
    const player = await gamePlayer(this.auth, req, res, event.browserId);
    // Keep a separate key space from game results and votes.
    const browser = digest('analytics:' + player.browser.toString('hex'));
    const { launch } = event;
    await this.db.pool.query(
      `WITH visit AS (
         INSERT INTO site_visits(browser,user_id,device,country) VALUES ($1,$2,$3,$4)
         ON CONFLICT(day,browser,user_id) DO UPDATE
           SET seen_at=excluded.seen_at,device=excluded.device,country=excluded.country
           WHERE site_visits.seen_at < excluded.seen_at
       ), launch AS (
         INSERT INTO project_launches(id,project,browser,user_id)
         SELECT $5::uuid,$6,$1,$2 WHERE $5::uuid IS NOT NULL ON CONFLICT DO NOTHING
       )
       -- The statement snapshot still sees the previous identity on login/logout.
       SELECT pg_notify('gora_dashboard', 'changed') FROM (
         SELECT user_id FROM site_visits WHERE browser=$1 AND seen_at>now()-interval '60 seconds'
         ORDER BY seen_at DESC LIMIT 1
       ) previous WHERE user_id IS DISTINCT FROM $2::uuid`,
      [browser, player.userId, device(ua), country(req.ip), launch?.id, launch?.project],
    );
    if (Date.now() >= this.pruneAfter) {
      this.pruneAfter = Date.now() + 3600000;
      void this.db.pool
        .query(
          `DELETE FROM site_visits WHERE day < (now() AT TIME ZONE 'Europe/Moscow')::date - 30;
         DELETE FROM project_launches WHERE launched_at < now() - interval '31 days';
         DELETE FROM gem_earnings WHERE earned_at < now() - interval '31 days'`,
        )
        .catch(() => console.warn('Analytics cleanup deferred'));
    }
    return { ok: true };
  }

  @AccessLevel('admin')
  @Get('admin/dashboard')
  report(@Query('days') days = '7') {
    if (!['1', '7', '30'].includes(days)) throw new BadRequestException();
    return this.db.tx((c) => dashboard(c, Number(days) as DashboardPeriod));
  }
}

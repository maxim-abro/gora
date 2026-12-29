import {
  BadRequestException,
  ConflictException,
  Injectable,
  ServiceUnavailableException,
  NotFoundException,
} from '@nestjs/common';
import type { Controls, Feature, FeatureMode } from '@gora/shared';
import type { Request } from 'express';
import { Db } from '../database/db';

const keys: Feature[] = [
  'start',
  'color',
  'hero-rgb',
  'ascent',
  'memory',
  'duel',
  'interface',
  'choices',
  'cinema',
  'raid',
  'shop',
  'craft',
  'franchises',
];
const routes: Record<string, Feature> = {
  franchises: 'franchises',
  choices: 'choices',
  reaction: 'start',
  memory: 'memory',
  interface: 'interface',
  'progress/hero': 'hero-rgb',
  'progress/hero/guest': 'hero-rgb',
  'progress/color': 'color',
  'progress/duel': 'duel',
  'progress/expedition': 'ascent',
  'progress/ascent': 'ascent',
  'progress/shop/open': 'shop',
  'progress/inventory/craft': 'craft',
};

@Injectable()
export class Availability {
  private cached?: Controls;
  private until = 0;
  constructor(private readonly db: Db) {}
  async read(fresh = false): Promise<Controls> {
    if (!fresh && this.cached && Date.now() < this.until) return this.cached;
    const {
      rows: [row],
    } = await this.db.pool.query<Controls>(
      'SELECT revision,maintenance,flags FROM site_controls WHERE id',
    );
    if (!row) throw new ServiceUnavailableException();
    if (!this.cached || row.revision >= this.cached.revision) {
      this.cached = row;
      this.until = Date.now() + 2000;
    }
    return this.cached;
  }
  async save(dto: Controls, actor: string) {
    for (const [key, value] of Object.entries(dto.flags)) {
      if (!keys.includes(key as Feature) || !['off', 'everyone', 'admin'].includes(value))
        throw new BadRequestException();
    }
    const next = await this.db.tx(async (c) => {
      const {
        rows: [row],
      } = await c.query<Controls>(
        'UPDATE site_controls SET maintenance=$1, flags=$2,revision=revision+1 WHERE id AND revision=$3 RETURNING revision,maintenance,flags',
        [dto.maintenance, dto.flags, dto.revision],
      );
      if (!row) throw new ConflictException('STALE_CONTROLS');
      await c.query('INSERT INTO control_history(revision,actor,settings) VALUES($1,$2,$3)', [
        row.revision,
        actor,
        row,
      ]);
      return row;
    });
    if (!this.cached || next.revision > this.cached.revision) this.cached = next;
    this.until = Date.now() + 2000;
    return next;
  }
  async restriction(req: Request): Promise<FeatureMode | 'maintenance'> {
    // Match the registered route, not a possibly differently cased URL or query.
    const path = String(req.route?.path ?? '').replace(/^\/+|\/+$/g, '');
    const signup = path === 'auth/register' || path === 'auth/resend-verification';
    if (!signup && (!path || /^(health|availability|auth|admin|legal)(\/|$)/.test(path)))
      return 'everyone';
    const settings = await this.read();

    const key =
      path === 'progress/quiz' ? req.body?.mode : (routes[path] ?? routes[path.split('/')[0]]);
    const mode = keys.includes(key) ? settings.flags[key as Feature] : undefined;
    if (mode === 'off') return 'off';
    return settings.maintenance ? 'maintenance' : (mode ?? 'everyone');
  }
  reject(reason: string): never {
    if (reason === 'maintenance') throw new ServiceUnavailableException('MAINTENANCE');
    throw new NotFoundException('FEATURE_UNAVAILABLE');
  }
}

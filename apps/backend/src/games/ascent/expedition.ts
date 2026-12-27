import { BadRequestException, ConflictException } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { createHash, randomInt } from 'node:crypto';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import type { ExpeditionCompletion, TrailCheckpoint } from '@gora/shared';
import {
  baseCamp,
  equip,
  restore,
  slots,
  type Technique,
  prices,
  replay,
  rulesVersion,
  restart,
  upgrade,
  type Perk,
  type Save,
} from '@gora/shared/expedition.mjs';
import { dayNumber } from '@gora/shared/ascent.mjs';
import { lockProgress } from '../../progress/milestones';

export class ExpeditionDto implements ExpeditionCompletion {
  @IsIn(['open', 'finish', 'buy', 'start', 'reset', 'equip'])
  action!: ExpeditionCompletion['action'];
  @IsOptional() @IsInt() @Min(1) rulesVersion?: number;
  @IsOptional() @IsUUID() revision?: string;
  @IsOptional() @IsIn(Object.keys(prices)) perk?: Perk;
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(slots)
  @IsIn(Object.keys(prices), { each: true })
  loadout?: Technique[];
  @IsOptional()
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2400)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(36000, { each: true })
  frames?: number[];
}

const seed = () => randomInt(0x100000000);

export async function checkpoint(
  c: PoolClient,
  user: string,
  dto: ExpeditionDto,
): Promise<TrailCheckpoint> {
  const { action, revision, perk, frames, loadout } = dto;
  if (
    (action === 'open') !== (revision === undefined) ||
    (action === 'buy') !== !!perk ||
    (action === 'equip') !== (loadout !== undefined) ||
    (action === 'finish') !== !!frames ||
    (dto.rulesVersion !== undefined && action !== 'finish')
  )
    throw new BadRequestException('INVALID_ACTION');
  await lockProgress(c, user);
  if (action === 'open') {
    // A new open negotiates the current rules. In-flight tabs do not
    // silently switch simulation midway through a slope.
    await c.query(
      `INSERT INTO ascent_camps(user_id,state,rules_version) VALUES($1,$2,$3)
      ON CONFLICT(user_id) DO UPDATE SET rules_version=excluded.rules_version
      WHERE ascent_camps.rules_version IS DISTINCT FROM excluded.rules_version`,
      [user, baseCamp(seed()), rulesVersion],
    );
  }
  const {
    rows: [row],
  } = await c.query<TrailCheckpoint & { last_action: string | null; rules_version: number | null }>(
    'SELECT revision,state,last_action,rules_version FROM ascent_camps WHERE user_id=$1 FOR UPDATE',
    [user],
  );
  if (!row) throw new ConflictException('STALE_CAMP');
  row.state = restore(row.state);
  // Retry a lost response without collecting the same run twice. A different
  // command on a stale tab must reload the canonical checkpoint instead.
  const key = createHash('sha256')
    .update(JSON.stringify([action, revision, action === 'equip' ? loadout : perk, frames]))
    .digest('hex');
  if (action === 'open' || key === row.last_action)
    return { revision: row.revision, state: row.state, rulesVersion };
  if (revision !== row.revision) throw new ConflictException('STALE_CAMP');
  let next: Save | null;
  if (action === 'buy') next = upgrade(row.state, perk!);
  else if (action === 'equip') next = equip(row.state, loadout!);
  else if (action === 'start' || action === 'reset') {
    const n = seed();
    const route = n === row.state.seed ? (n + 1) >>> 0 : n;
    // Keep the row and its revision chain. Old tabs cannot revive the previous campaign.
    next =
      action === 'reset'
        ? { ...baseCamp(route), resetId: row.revision }
        : restart(row.state, route);
  } else {
    const pinned = row.rules_version ?? rulesVersion;
    if (
      (dto.rulesVersion !== undefined && dto.rulesVersion !== pinned) ||
      (pinned !== rulesVersion && pinned !== rulesVersion - 1)
    )
      throw new ConflictException('RULES_CHANGED');
    next = replay(row.state, frames!, pinned);
    // Before negotiation both v0.50 and v0.51 sent identical envelopes.
    // Only a pre-migration checkpoint can use this one-time fallback.
    if (!next && row.rules_version === null && dto.rulesVersion === undefined)
      next = replay(row.state, frames!, rulesVersion - 1);
  }
  if (!next) throw new BadRequestException('INVALID_EXPEDITION');
  if (action === 'finish' && row.state.zone === 0 && next.zone === 1) {
    // Preserve the single daily limit used by the earlier platformer.
    await c.query(
      "INSERT INTO ascent_trials(user_id,mode,route_day) VALUES ($1,'lava',$2) ON CONFLICT DO NOTHING",
      [user, dayNumber()],
    );
  }
  const {
    rows: [updated],
  } = await c.query<TrailCheckpoint>(
    'UPDATE ascent_camps SET state=$2,revision=gen_random_uuid(),last_action=$3,rules_version=$5,trained=trained OR $4 WHERE user_id=$1 RETURNING state,revision',
    [user, next, key, action === 'buy', rulesVersion],
  );
  return { ...updated, rulesVersion };
}

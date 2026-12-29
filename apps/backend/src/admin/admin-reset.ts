import { BadRequestException, ConflictException } from '@nestjs/common';
import type { AdminResetPreview, AdminResetRequest } from '@gora/shared';
import { IsString, Matches, MaxLength } from 'class-validator';
import { createHash, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { adminInventory, removeAdminItems } from './admin-inventory';
import { inspectProgress } from './admin-progress';
import { deleteParticipation } from '../games/choices/vote-privacy';

export class ResetProgressDto implements AdminResetRequest {
  @Matches(/^[0-9a-f]{64}$/) revision!: string;
  @IsString() @MaxLength(254) confirm!: string;
}

// The caller holds the game, progress and user locks through commit.
export async function resetProgress(
  c: PoolClient,
  actor: string,
  user: string,
  email: string,
  edit?: ResetProgressDto,
) {
  const { player, view } = await inspectProgress(c, user);
  const inventory = await adminInventory(c, actor, user);
  const revision = createHash('sha256')
    .update(JSON.stringify([actor, user, player, view.revision, inventory.revision]))
    .digest('hex');
  const { xp, level, balance } = view;
  const badges = view.achievements.filter((a) => a.unlocked).map((a) => a.id);
  const items = inventory.items.length;
  const designs = player.collection?.designs ?? 0;
  if (!edit)
    return {
      revision,
      xp,
      level,
      balance,
      achievements: badges.length,
      legendaryReturns: inventory.legendaryReturns,
      items,
      designs,
    } satisfies AdminResetPreview;
  if (edit.confirm !== email) throw new BadRequestException('RESET_CONFIRMATION');
  if (edit.revision !== revision) throw new ConflictException('PROGRESS_CHANGED');

  // Results and in-flight rounds belong to their player rows. Published content,
  // anonymous poll totals, moderation, analytics and legal records are independent.
  for (const table of [
    'player_summary',
    'reaction_players',
    'memory_players',
    'interface_players',
    'interface_answers',
    'activity_results',
    'franchise_reads',
    'ascent_camps',
    'ascent_summits',
    'ascent_trials',
    'choice_credits',
    'privacy_checks',
    'achievement_notifications',
    'earnings_checkpoints',
    'collected_designs',
  ])
    await c.query('DELETE FROM ' + table + ' WHERE user_id=$1', [user]);
  await deleteParticipation(c, user);
  await c.query("DELETE FROM account_events WHERE user_id=$1 AND kind<>'suggested'", [user]);
  await c.query('DELETE FROM equipped_level_frames WHERE owner_id=$1', [user]);
  await removeAdminItems(c, user, null, items);
  await c.query('UPDATE users SET outfit_completed_at=NULL WHERE id=$1', [user]);
  // Keep old order IDs reserved so a delayed retry cannot spend a new balance.
  await c.query('UPDATE crystal_purchases SET archived=true WHERE user_id=$1 AND NOT archived', [
    user,
  ]);
  await c.query(
    `INSERT INTO progress_changes(actor_id,user_id,xp_adjustment,crystal_adjustment,granted,revoked,
       xp_before,xp_after,balance_before,balance_after,unlocked_before,unlocked_after,created_at,reset_data)
     VALUES($1,$2,0,0,'{}','{}',$3,0,$4,0,$5,'{}',clock_timestamp(),$6)`,
    [actor, user, xp, balance, badges, { version: randomUUID(), items, designs }],
  );
  await c.query(
    "SELECT pg_notify('gora_inbox_changed',$1::text),pg_notify('gora_dashboard','changed')",
    [user],
  );
  return { ok: true };
}

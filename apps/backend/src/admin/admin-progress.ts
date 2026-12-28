import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import type { AdminProgress, AdminProgressEdit } from '@gora/shared';
import { ArrayMaxSize, ArrayUnique, IsArray, IsInt, Matches, Max, Min } from 'class-validator';
import type { PoolClient } from 'pg';
import { persist } from '../progress/milestones';
import { playerStats } from '../progress/player-stats';
import { progress } from '../progress/progress';
import { accountWallet } from '../progress/wallet';

export class EditProgressDto implements AdminProgressEdit {
  @Matches(/^\d+:\d+:\d+:[01]{1,100}$/) revision!: string;
  @IsInt() @Min(0) @Max(1_000_000_000) xp!: number;
  @IsInt() @Min(0) @Max(1_000_000_000) balance!: number;
  @IsArray()
  @ArrayMaxSize(100)
  @ArrayUnique()
  @Matches(/^[a-z0-9_-]{1,64}$/, { each: true })
  unlocked!: string[];
}

// Both reads happen under the same lock as game awards and purchases.
export async function inspectProgress(c: PoolClient, userId: string) {
  const [player] = await playerStats(c, { userId, includeBlocked: true });
  if (!player) throw new NotFoundException();
  const summary = progress(player);
  const { balance } = await accountWallet(c, userId, summary, { adminView: true });
  const earned = progress({ ...player, granted: [], revoked: [] }).achievements;
  const { xp, level } = summary;
  // Detect a new score or a purchase as well as an edit from another admin.
  const bits = earned.map((a) => Number(a.unlocked)).join('');
  const view: AdminProgress = {
    revision: [player.revision, xp, balance, bits].join(':'),
    xp,
    level,
    balance,
    achievements: summary.achievements.map(
      ({ id, title, description, bonus, unlocked, frameLevel }, i) => ({
        id,
        title,
        description,
        ...(frameLevel && { automatic: true }),
        bonus,
        unlocked,
        earned: earned[i]?.unlocked ?? false,
      }),
    ),
  };
  return { player, view };
}

export async function editProgress(
  c: PoolClient,
  actorId: string,
  userId: string,
  edit: EditProgressDto,
) {
  const { player, view } = await inspectProgress(c, userId);
  if (edit.revision !== view.revision) throw new ConflictException('PROGRESS_CHANGED');
  const desired = new Set(edit.unlocked);
  const selected = view.achievements.filter((a) => desired.has(a.id));
  if (selected.length !== desired.size) throw new BadRequestException('INVALID_ACHIEVEMENT');
  if (selected.some((a) => a.automatic && !a.unlocked))
    throw new BadRequestException('INVALID_ACHIEVEMENT');
  for (const badge of view.achievements)
    if (badge.automatic && badge.unlocked) desired.add(badge.id);
  const before = view.achievements.filter((a) => a.unlocked).map((a) => a.id);
  if (
    edit.xp === view.xp &&
    edit.balance === view.balance &&
    before.length === desired.size &&
    before.every((id) => desired.has(id))
  )
    return view;

  // Store only differences from actual results. Returning a badge to its natural
  // state removes the override, so future gameplay can award it normally.
  const granted = selected.filter((a) => !a.earned).map((a) => a.id);
  const revoked = view.achievements.filter((a) => a.earned && !desired.has(a.id)).map((a) => a.id);
  const normal = progress({ ...player, granted, revoked, xpAdjustment: 0 });
  const xpAdjustment = edit.xp - normal.xp;
  const summary = progress({ ...player, granted, revoked, xpAdjustment });
  const after = summary.achievements.filter((a) => a.unlocked).map((a) => a.id);
  const crystalAdjustment = player.crystalAdjustment + edit.balance - view.balance;
  await c.query(
    `INSERT INTO progress_changes(user_id,actor_id,xp_adjustment,crystal_adjustment,granted,revoked,
        xp_before,xp_after,balance_before,balance_after,unlocked_before,unlocked_after)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [
      userId,
      actorId,
      xpAdjustment,
      crystalAdjustment,
      granted,
      revoked,
      view.xp,
      edit.xp,
      view.balance,
      edit.balance,
      before,
      after,
    ],
  );
  await c.query(
    `UPDATE achievement_notifications SET read_at=now()
       WHERE user_id=$1 AND read_at IS NULL AND NOT (achievement_id=ANY($2::text[]))`,
    [userId, after],
  );
  await c.query(
    `UPDATE account_events SET read_at=now()
       WHERE user_id=$1 AND kind='level' AND level>$2 AND read_at IS NULL`,
    [userId, summary.level],
  );
  await persist(c, userId, summary, granted);
  // A balance-only correction has no milestone to trigger a refresh.
  await c.query("SELECT pg_notify('gora_inbox_changed', $1::text)", [userId]);
  return (await inspectProgress(c, userId)).view;
}

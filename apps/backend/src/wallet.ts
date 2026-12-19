import { ConflictException, NotFoundException } from '@nestjs/common';
import type { Wallet } from '@gora/shared';
import { createHash } from 'node:crypto';
import type { PoolClient } from 'pg';
import { earnedCrystals, xpPerCrystal } from './progress';

const avatarPrice = 10;

function wallet(earned: number, spent: number, avatarSeed: string): Wallet {
  // A preview is bound to the current portrait and price. Neither clicking
  // twice nor retrying an old tab can buy the next set of portraits.
  const avatarOptions = [0, 1, 2].map((slot) =>
    createHash('sha256')
      .update(`avatar:${avatarPrice}:${avatarSeed}:${slot}`)
      .digest('hex')
      .slice(0, 32),
  );
  return { earned, balance: earned - spent, xpPerCrystal, avatarPrice, avatarSeed, avatarOptions };
}

// Called inside the same transaction, after recordMilestones took the player's lock.
export async function accountWallet(
  client: PoolClient,
  userId: string,
  summary: { xp: number; bonus: number },
  order?: { seed: string; sessionKey: Buffer },
) {
  const {
    rows: [row],
  } = await client.query<{ seed: string; spent: number }>(
    `SELECT coalesce(avatar_seed, public_id::text) AS seed,
       (SELECT coalesce(sum(cost),0)::int FROM crystal_purchases WHERE user_id=u.id) AS spent
     FROM users u WHERE id=$1 AND verified_at IS NOT NULL AND blocked_at IS NULL`,
    [userId],
  );
  if (!row) throw new NotFoundException();
  const earned = earnedCrystals(summary.xp - summary.bonus);
  const current = wallet(earned, row.spent, row.seed);
  if (!order || order.seed === row.seed) return current;
  const selected = order.seed;
  if (!current.avatarOptions.includes(selected)) throw new ConflictException('AVATAR_CHANGED');
  if (current.balance < avatarPrice) throw new ConflictException('INSUFFICIENT_CRYSTALS');

  const changed = await client.query(
    `UPDATE users SET avatar_seed=$2 WHERE id=$1 AND blocked_at IS NULL
       AND coalesce(avatar_seed, public_id::text)=$3 AND temporary_until IS NULL
       AND EXISTS (SELECT 1 FROM sessions WHERE user_id=$1 AND digest=$4 AND expires_at>now())`,
    [userId, selected, row.seed, order.sessionKey],
  );
  if (!changed.rowCount) throw new ConflictException('AVATAR_CHANGED');
  await client.query(
    "INSERT INTO crystal_purchases(user_id, product, item, cost) VALUES ($1,'avatar',$2,$3)",
    [userId, selected, avatarPrice],
  );
  // Other sessions refresh their private progress only after commit.
  await client.query("SELECT pg_notify('gora_inbox_changed', $1::text)", [userId]);
  return wallet(earned, row.spent + avatarPrice, selected);
}

import { ConflictException, NotFoundException } from '@nestjs/common';
import type { Wallet } from '@gora/shared';
import { createHash } from 'node:crypto';
import type { PoolClient } from 'pg';
import { gameplayGems } from './earnings';
import { packsThrough, xpPerCrystal } from './progress';

const avatarPrice = 10;

function wallet(
  freePacks: number,
  earned: number,
  balance: number,
  avatarSeed: string,
  outfit: Wallet['outfit'],
  inventoryVersion: string | null,
  resetVersion: string | null,
): Wallet {
  // A preview is bound to the current portrait and price. Neither clicking
  // twice nor retrying an old tab can buy the next set of portraits.
  const avatarOptions = [0, 1, 2].map((slot) =>
    createHash('sha256')
      .update(`avatar:${avatarPrice}:${avatarSeed}:${slot}`)
      .digest('hex')
      .slice(0, 32),
  );
  return {
    freePacks,
    earned,
    balance,
    xpPerCrystal,
    avatarPrice,
    avatarSeed,
    avatarOptions,
    ...(outfit && { outfit }),
    ...(inventoryVersion && { inventoryVersion }),
    ...(resetVersion && { resetVersion }),
  };
}

// Called inside the same transaction, after recordMilestones took the player's lock.
export async function accountWallet(
  client: PoolClient,
  userId: string,
  summary: { level: number; sources: { count: number; xp: number }[] },
  order?: { seed: string; sessionKey: Buffer } | { adminView: true },
) {
  const {
    rows: [row],
  } = await client.query<{
    highest: number | null;
    used: number;
    seed: string;
    outfit: Wallet['outfit'];
    inventoryVersion: string | null;
    resetVersion: string | null;
    netSpent: number;
    adjustment: number;
  }>(
    `SELECT (SELECT max(level) FROM account_events WHERE user_id=u.id AND kind='level') AS highest,
       (SELECT count(*)::int FROM crystal_purchases WHERE user_id=u.id AND NOT archived AND cost=0 AND product LIKE 'pack:%') AS used,
       coalesce(avatar_seed, public_id::text) AS seed, (SELECT outfit FROM player_outfits WHERE owner_id=u.id) AS outfit,
       nullif(concat_ws(':',
         (SELECT version FROM inventory_changes WHERE user_id=u.id ORDER BY id DESC LIMIT 1),
         (SELECT id FROM cosmetic_items WHERE owner_id=u.id ORDER BY received_at DESC,id LIMIT 1)
       ),'') AS "inventoryVersion",
       (SELECT reset_data->>'version' FROM progress_changes WHERE user_id=u.id AND reset_data IS NOT NULL
        ORDER BY id DESC LIMIT 1) AS "resetVersion",
       coalesce((SELECT crystal_adjustment FROM progress_changes
         WHERE user_id=u.id ORDER BY id DESC LIMIT 1),0)::float8 AS adjustment,
       (SELECT coalesce(sum(CASE WHEN product='buyback' THEN -cost ELSE cost END),0)::float8
        FROM crystal_purchases WHERE user_id=u.id AND NOT archived) AS "netSpent"
     FROM users u WHERE id=$1 AND verified_at IS NOT NULL AND (blocked_at IS NULL OR $2)`,
    [userId, !!order && 'adminView' in order],
  );
  if (!row) throw new NotFoundException();
  // Only gameplay earns crystals. Editing XP never changes the wallet.
  const earned = gameplayGems(summary);
  const freePacks = Math.max(0, packsThrough(Math.max(summary.level, row.highest ?? 1)) - row.used);
  const current = wallet(
    freePacks,
    earned,
    earned - row.netSpent + row.adjustment,
    row.seed,
    row.outfit,
    row.inventoryVersion,
    row.resetVersion,
  );
  if (!order || 'adminView' in order || order.seed === row.seed) return current;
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
  return wallet(
    freePacks,
    earned,
    current.balance - avatarPrice,
    selected,
    row.outfit,
    row.inventoryVersion,
    row.resetVersion,
  );
}

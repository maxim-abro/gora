import type { PoolClient } from 'pg';
import { UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { gameBrowser, credentials } from './browser';
import { recordMilestones } from './notifications';
import { digest } from './security';

export type GamePlayer = { browser: Buffer; userId: string | null; transfer?: boolean };

export async function gamePlayer(
  auth: AuthService,
  req: Request,
  res: Response,
  browserId: string,
): Promise<GamePlayer> {
  const header = credentials(req);
  let userId: string | null = null;
  if (header) {
    try {
      userId = (await auth.session(header)).user.id;
    } catch (e) {
      if (!(e instanceof UnauthorizedException)) throw e;
    }
  }
  if (userId) await auth.checkTerms(userId);
  return {
    userId,
    transfer: !!userId && (await auth.mayTransfer(userId)),
    browser: digest(gameBrowser(req, res, browserId).toLowerCase()),
  };
}

// Lock a browser first, then its account, including during concurrent logins on two devices.
export async function resolvePlayer(
  c: PoolClient,
  game: 'reaction' | 'memory',
  { browser, userId, transfer = true }: GamePlayer,
  create = false,
) {
  const table = game === 'memory' ? 'memory' : 'reaction';
  const lock = game === 'memory' ? 503 : 501;
  await c.query('SELECT pg_advisory_xact_lock($1::int, $2::int)', [lock, browser.readInt32BE()]);
  const guest =
    userId && !transfer
      ? undefined
      : (
          await c.query<{ id: string }>(`SELECT id FROM ${table}_players WHERE browser_hash=$1`, [
            browser,
          ])
        ).rows[0];
  if (userId) {
    await c.query('SELECT pg_advisory_xact_lock($1::int, hashtext($2))', [lock + 1, userId]);
    const account = (
      await c.query<{ id: string }>(`SELECT id FROM ${table}_players WHERE user_id=$1`, [userId])
    ).rows[0];
    if (guest && account) {
      await c.query(`UPDATE ${table}_results SET player_id=$1 WHERE player_id=$2`, [
        account.id,
        guest.id,
      ]);
      await c.query(`DELETE FROM ${table}_players WHERE id=$1`, [guest.id]);
    } else if (guest) {
      await c.query(`UPDATE ${table}_players SET user_id=$1, browser_hash=NULL WHERE id=$2`, [
        userId,
        guest.id,
      ]);
    }
    if (guest) await recordMilestones(c, userId);
    if (account || guest) return (account ?? guest).id;
  } else if (guest) return guest.id;
  if (!create) return null;
  return (
    await c.query<{ id: string }>(
      `INSERT INTO ${table}_players(user_id,browser_hash) VALUES ($1,$2) RETURNING id`,
      [userId, userId ? null : browser],
    )
  ).rows[0].id;
}

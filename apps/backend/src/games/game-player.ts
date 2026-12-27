import type { PoolClient } from 'pg';
import { UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { gameBrowser, credentials } from '../auth/browser';
import { digest } from '../auth/security';

export type GamePlayer = { browser: Buffer; userId: string | null };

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
    browser: digest(gameBrowser(req, res, browserId).toLowerCase()),
  };
}

const playerLocks = { reaction: 501, memory: 503, interface: 511 };

export async function lockAccountGames(c: PoolClient, userId: string) {
  for (const lock of Object.values(playerLocks))
    await c.query('SELECT pg_advisory_xact_lock($1::int, hashtext($2))', [lock + 1, userId]);
}

// Guests and accounts never share a player row, even on the same device.
export async function resolvePlayer(
  c: PoolClient,
  game: 'reaction' | 'memory' | 'interface',
  { browser, userId }: GamePlayer,
  create = false,
) {
  const table = game;
  const lock = playerLocks[game];
  const owner = userId ?? browser;
  const column = userId ? 'user_id' : 'browser_hash';
  if (userId) {
    await c.query('SELECT pg_advisory_xact_lock($1::int, hashtext($2))', [lock + 1, userId]);
  } else {
    await c.query('SELECT pg_advisory_xact_lock($1::int, $2::int)', [lock, browser.readInt32BE()]);
  }
  const { rows } = await c.query<{ id: string }>(
    `SELECT id FROM ${table}_players WHERE ${column}=$1`,
    [owner],
  );
  if (rows.length) return rows[0].id;
  if (!create) return null;
  return (
    await c.query<{ id: string }>(
      `INSERT INTO ${table}_players(user_id,browser_hash) VALUES ($1,$2) RETURNING id`,
      [userId, userId ? null : browser],
    )
  ).rows[0].id;
}

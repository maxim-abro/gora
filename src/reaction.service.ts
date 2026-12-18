import { ConflictException, Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { Db } from './db';
import type { GamePlayer } from './game-player';

type Entry = { pilot: string; nickname: string | null; ms: number; rank: number; players: number };

@Injectable()
export class ReactionService {
  constructor(private readonly db: Db) {}

  // Lock a browser first, then its account, including during concurrent logins on two devices.
  private async resolve(c: PoolClient, { browser, userId }: GamePlayer, create = false) {
    await c.query('SELECT pg_advisory_xact_lock(501, $1::int)', [browser.readInt32BE()]);
    const guest = (
      await c.query<{ id: string }>('SELECT id FROM reaction_players WHERE browser_hash=$1', [
        browser,
      ])
    ).rows[0];
    if (userId) {
      await c.query('SELECT pg_advisory_xact_lock(502, hashtext($1))', [userId]);
      const account = (
        await c.query<{ id: string }>('SELECT id FROM reaction_players WHERE user_id=$1', [userId])
      ).rows[0];
      if (guest && account) {
        await c.query('UPDATE reaction_results SET player_id=$1 WHERE player_id=$2', [
          account.id,
          guest.id,
        ]);
        await c.query('DELETE FROM reaction_players WHERE id=$1', [guest.id]);
      } else if (guest) {
        await c.query('UPDATE reaction_players SET user_id=$1, browser_hash=NULL WHERE id=$2', [
          userId,
          guest.id,
        ]);
      }
      if (account || guest) return (account ?? guest).id;
    } else if (guest) return guest.id;
    if (!create) return null;
    return (
      await c.query<{ id: string }>(
        'INSERT INTO reaction_players(user_id,browser_hash) VALUES ($1,$2) RETURNING id',
        [userId, userId ? null : browser],
      )
    ).rows[0].id;
  }

  claimGuestResults(browser: Buffer, userId: string) {
    return this.db.tx((c) => this.resolve(c, { browser, userId }));
  }

  signal(player: GamePlayer) {
    return this.db.tx(async (c) => {
      const id = await this.resolve(c, player, true);
      const result = await c.query(
        'UPDATE reaction_players SET signal_id=gen_random_uuid(), signal_at=clock_timestamp() WHERE id=$1 RETURNING signal_id AS "attemptId"',
        [id],
      );
      return result.rows[0];
    });
  }

  finish(player: GamePlayer, attemptId: string, ms: number) {
    return this.db.tx(async (c) => {
      const id = await this.resolve(c, player);
      if (!id) throw new ConflictException('INVALID_START');
      // Consume the latest signal once. Bound the difference between server elapsed time and
      // the local input timestamp, allowing for the network and animation frame.
      const saved = await c.query(
        `WITH valid AS (
           UPDATE reaction_players SET signal_id=NULL, signal_at=NULL
           WHERE id=$1 AND signal_id=$2
             AND EXTRACT(epoch FROM (clock_timestamp()-signal_at))*1000
                 BETWEEN $3::int - 30 AND $3::int + 2500
           RETURNING id
         )
         INSERT INTO reaction_results(attempt_id,player_id,ms) SELECT $2,id,$3 FROM valid`,
        [id, attemptId, ms],
      );
      if (!saved.rowCount) {
        const retry = await c.query(
          'SELECT 1 FROM reaction_results WHERE player_id=$1 AND attempt_id=$2 AND ms=$3',
          [id, attemptId, ms],
        );
        if (!retry.rowCount) throw new ConflictException('INVALID_START');
      }
      return this.board(c, id);
    });
  }

  standings(player?: GamePlayer) {
    return this.db.tx(async (c) => this.board(c, player ? await this.resolve(c, player) : null));
  }

  private async board(c: PoolClient, id: string | null) {
    const { rows } = await c.query<Entry>(
      `WITH best AS (
         SELECT DISTINCT ON (player_id) player_id, ms, recorded_at FROM reaction_results
         ORDER BY player_id, ms, recorded_at
       ), ranked AS (
         SELECT player_id, ms, recorded_at, rank() OVER (ORDER BY ms)::int AS rank,
                count(*) OVER ()::int AS players,
                row_number() OVER (ORDER BY ms, recorded_at, player_id) AS pos
         FROM best
       )
       SELECT r.player_id AS pilot, u.nickname, r.ms, r.rank, r.players FROM ranked r
       JOIN reaction_players p ON p.id=r.player_id
       LEFT JOIN users u ON u.id=p.user_id
       WHERE r.pos <= 10 OR r.player_id=$1 ORDER BY r.pos`,
      [id],
    );
    const mine = rows.find((row) => row.pilot === id);
    const recent = mine
      ? (
          await c.query<{ ms: number }>(
            'SELECT ms FROM reaction_results WHERE player_id=$1 ORDER BY recorded_at DESC LIMIT 5',
            [id],
          )
        ).rows
          .map((row) => row.ms)
          .reverse()
      : [];
    return {
      players: rows[0]?.players ?? 0,
      top: rows
        .slice(0, 10)
        .map(({ pilot, nickname, ms, rank }) => ({ pilot, nickname, ms, rank })),
      me: mine
        ? { pilot: mine.pilot, nickname: mine.nickname, rank: mine.rank, best: mine.ms, recent }
        : null,
    };
  }
}

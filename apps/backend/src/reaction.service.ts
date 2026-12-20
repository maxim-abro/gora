import type { Outfit } from '@gora/shared';
import { ConflictException, Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { Db } from './db';
import { recordMilestones } from './notifications';
import { resolvePlayer, type GamePlayer } from './game-player';

type Entry = {
  pilot: string;
  nickname: string | null;
  publicId: string | null;
  avatarSeed: string | null;
  outfit: Outfit | null;
  ms: number;
  rank: number;
  players: number;
};

@Injectable()
export class ReactionService {
  constructor(private readonly db: Db) {}

  claimGuestResults(browser: Buffer, userId: string) {
    return this.db.tx((c) => resolvePlayer(c, 'reaction', { browser, userId }));
  }

  signal(player: GamePlayer) {
    return this.db.tx(async (c) => {
      const id = await resolvePlayer(c, 'reaction', player, true);
      const result = await c.query(
        'UPDATE reaction_players SET signal_id=gen_random_uuid(), signal_at=clock_timestamp() WHERE id=$1 RETURNING signal_id AS "attemptId"',
        [id],
      );
      return result.rows[0];
    });
  }

  finish(player: GamePlayer, attemptId: string, ms: number) {
    return this.db.tx(async (c) => {
      const id = await resolvePlayer(c, 'reaction', player);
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
      } else if (player.userId) {
        // Only a freshly inserted finish counts. A signal or a retry never earns XP.
        await recordMilestones(c, player.userId);
      }
      return this.board(c, id);
    });
  }

  standings(player?: GamePlayer) {
    return this.db.tx(async (c) =>
      this.board(c, player ? await resolvePlayer(c, 'reaction', player) : null),
    );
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
       SELECT r.player_id AS pilot, u.nickname, CASE WHEN sp.profile THEN u.public_id END AS "publicId",CASE WHEN sp.profile THEN u.avatar_seed END AS "avatarSeed", o.outfit,
              r.ms, r.rank, r.players FROM ranked r
       JOIN reaction_players p ON p.id=r.player_id
       LEFT JOIN sharing_permissions sp ON sp.user_id=p.user_id
       LEFT JOIN users u ON u.id=p.user_id AND sp.ranking AND u.verified_at IS NOT NULL AND u.blocked_at IS NULL
       LEFT JOIN player_outfits o ON o.owner_id=u.id AND sp.profile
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
      top: rows.slice(0, 10).map(({ pilot, nickname, publicId, avatarSeed, outfit, ms, rank }) => ({
        pilot,
        nickname,
        ...(publicId ? { publicId } : {}),
        ...(avatarSeed && { avatarSeed }),
        ...(outfit && { outfit }),
        ms,
        rank,
      })),
      me: mine
        ? { pilot: mine.pilot, nickname: mine.nickname, rank: mine.rank, best: mine.ms, recent }
        : null,
    };
  }
}

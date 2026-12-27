import type { Outfit } from '@gora/shared';
import { ConflictException, Injectable } from '@nestjs/common';
import type { PoolClient } from 'pg';
import { Db } from '../../database/db';
import { recordMilestones } from '../../progress/milestones';
import { resolvePlayer, type GamePlayer } from '../game-player';

const bestStart = 'SELECT player_id,best AS ms,best_at AS recorded_at FROM reaction_summary';
const bestAverage =
  'SELECT player_id,five_total AS ms,five_at AS recorded_at FROM reaction_summary WHERE five_total IS NOT NULL';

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

  async finish(player: GamePlayer, attemptId: string, ms: number, includeAverage = false) {
    const pilot = await this.db.tx(async (c) => {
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
      return id;
    });
    // Release the player and award locks before reading global standings.
    return this.db.tx((c) => this.board(c, pilot, includeAverage));
  }

  standings(player?: GamePlayer, includeAverage = false) {
    return this.db.tx(async (c) =>
      this.board(c, player ? await resolvePlayer(c, 'reaction', player) : null, includeAverage),
    );
  }

  private async board(c: PoolClient, id: string | null, includeAverage: boolean) {
    const single = await this.ranking(c, id, bestStart);
    const me = single.me;
    const recent = me
      ? (
          await c.query<{ ms: number }>(
            'SELECT ms FROM reaction_results WHERE player_id=$1 ORDER BY recorded_at DESC, attempt_id DESC LIMIT 5',
            [id],
          )
        ).rows
          .map((row) => row.ms)
          .reverse()
      : [];
    return {
      ...single,
      me: me && { ...me, recent },
      ...(includeAverage && { average: await this.ranking(c, id, bestAverage) }),
    };
  }

  private async ranking(
    c: PoolClient,
    id: string | null,
    best: typeof bestStart | typeof bestAverage,
  ) {
    const { rows } = await c.query<Entry>(
      `WITH best AS NOT MATERIALIZED (${best}), leaders AS (
          SELECT * FROM best ORDER BY ms, recorded_at, player_id LIMIT 10
        ), selected AS (
          SELECT * FROM leaders
          UNION ALL
          SELECT * FROM best WHERE player_id=$1 AND NOT EXISTS (SELECT FROM leaders WHERE player_id=$1)
        )
        SELECT r.player_id AS pilot, u.nickname, CASE WHEN sp.profile THEN u.public_id END AS "publicId",
          CASE WHEN sp.profile THEN u.avatar_seed END AS "avatarSeed", o.outfit,
          ${best === bestAverage ? 'r.ms::float8 / 5' : 'r.ms'} AS ms,
          (SELECT count(*)::int + 1 FROM best WHERE ms<r.ms) AS rank,
          (SELECT count(*)::int FROM best) AS players
        FROM selected r
        JOIN reaction_players p ON p.id=r.player_id
        LEFT JOIN LATERAL (SELECT * FROM sharing_permissions WHERE user_id=p.user_id LIMIT 1) sp ON true
        LEFT JOIN users u ON u.id=p.user_id AND sp.ranking AND u.verified_at IS NOT NULL AND u.blocked_at IS NULL
        LEFT JOIN player_outfits o ON o.owner_id=u.id AND sp.profile
        ORDER BY r.ms,r.recorded_at,r.player_id`,
      [id],
    );
    const mine = rows.find((row) => row.pilot === id);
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
        ? { pilot: mine.pilot, nickname: mine.nickname, rank: mine.rank, best: mine.ms }
        : null,
    };
  }
}

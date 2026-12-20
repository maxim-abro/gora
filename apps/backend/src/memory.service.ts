import type { Outfit } from '@gora/shared';
import { ConflictException, Injectable } from '@nestjs/common';
import { randomInt } from 'node:crypto';
import type { PoolClient } from 'pg';
import { Db } from './db';
import { recordMilestones } from './notifications';
import { resolvePlayer, type GamePlayer } from './game-player';

export const CARD_COUNT = 16;
type Round = { deck: number[]; matched: number[]; flips: number; last_index: number };
type Score = { moves: number; ms: number };
type Entry = Score & {
  player: string;
  nickname: string | null;
  publicId: string | null;
  avatarSeed: string | null;
  outfit: Outfit | null;
  rank: number;
  players: number;
};

function shuffle() {
  const deck = Array.from({ length: CARD_COUNT }, (_, i) => i % (CARD_COUNT / 2));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

@Injectable()
export class MemoryService {
  constructor(private readonly db: Db) {}

  claimGuestResults(browser: Buffer, userId: string) {
    return this.db.tx((c) => resolvePlayer(c, 'memory', { browser, userId }));
  }

  start(player: GamePlayer, index: number) {
    return this.db.tx(async (c) => {
      const id = await resolvePlayer(c, 'memory', player, true);
      const deck = shuffle();
      const { rows } = await c.query<{ attemptId: string }>(
        `UPDATE memory_players SET deck=$2, matched='{}', flips=1, last_index=$3,
         attempt_id=gen_random_uuid(), started_at=clock_timestamp()
         WHERE id=$1 RETURNING attempt_id AS "attemptId"`,
        [id, deck, index],
      );
      return { attemptId: rows[0].attemptId, face: deck[index] };
    });
  }

  reveal(player: GamePlayer, attemptId: string, flip: number, index: number) {
    return this.db.tx(async (c) => {
      const id = await resolvePlayer(c, 'memory', player);
      if (!id) throw new ConflictException('INVALID_ROUND');
      const {
        rows: [round],
      } = await c.query<Round>(
        'SELECT deck, matched, flips, last_index FROM memory_players WHERE id=$1 AND attempt_id=$2 FOR UPDATE',
        [id, attemptId],
      );
      if (!round) throw new ConflictException('INVALID_ROUND');
      const { deck, matched, flips, last_index: last } = round;
      const face = deck[index];
      // A lost response can be retried, including the final winning flip.
      const retry = flip === flips && last === index;
      if (!retry) {
        if (flip !== flips + 1 || matched.includes(index) || (flips % 2 && last === index))
          throw new ConflictException('INVALID_FLIP');
        if (flip % 2 === 0 && deck[last] === face) matched.push(last, index);
        await c.query('UPDATE memory_players SET flips=$2, last_index=$3, matched=$4 WHERE id=$1', [
          id,
          flip,
          index,
          matched,
        ]);
      }
      if (matched.length < CARD_COUNT) return { face };
      if (!retry) {
        await c.query(
          `INSERT INTO memory_results(attempt_id, player_id, moves, ms)
           SELECT attempt_id, id, flips/2, GREATEST(1, round(EXTRACT(epoch FROM (clock_timestamp()-started_at))*1000))
           FROM memory_players WHERE id=$1`,
          [id],
        );
        if (player.userId) await recordMilestones(c, player.userId);
      }
      const {
        rows: [score],
      } = await c.query<Score>(
        'SELECT moves, ms::float8 AS ms FROM memory_results WHERE attempt_id=$1 AND player_id=$2',
        [attemptId, id],
      );
      return { face, score, board: await this.board(c, id) };
    });
  }

  standings(player?: GamePlayer) {
    return this.db.tx(async (c) =>
      this.board(c, player ? await resolvePlayer(c, 'memory', player) : null),
    );
  }

  private async board(c: PoolClient, id: string | null) {
    const { rows } = await c.query<Entry>(
      `WITH best AS (
         SELECT DISTINCT ON (player_id) player_id, moves, ms, recorded_at FROM memory_results
         ORDER BY player_id, moves, ms, recorded_at
       ), ranked AS (
         SELECT player_id, moves, ms, rank() OVER (ORDER BY moves, ms)::int AS rank,
                count(*) OVER ()::int AS players,
                row_number() OVER (ORDER BY moves, ms, recorded_at, player_id) AS pos
         FROM best
       )
       SELECT r.player_id AS player, u.nickname, CASE WHEN sp.profile THEN u.public_id END AS "publicId",CASE WHEN sp.profile THEN u.avatar_seed END AS "avatarSeed", o.outfit,
              r.moves, r.ms::float8 AS ms, r.rank, r.players
       FROM ranked r JOIN memory_players p ON p.id=r.player_id
       LEFT JOIN sharing_permissions sp ON sp.user_id=p.user_id
       LEFT JOIN users u ON u.id=p.user_id AND sp.ranking AND u.verified_at IS NOT NULL AND u.blocked_at IS NULL
       LEFT JOIN player_outfits o ON o.owner_id=u.id AND sp.profile
       WHERE r.pos<=10 OR r.player_id=$1 ORDER BY r.pos`,
      [id],
    );
    const mine = rows.find((row) => row.player === id);
    return {
      players: rows[0]?.players ?? 0,
      top: rows
        .slice(0, 10)
        .map(({ player, nickname, publicId, avatarSeed, outfit, moves, ms, rank }) => ({
          player,
          nickname,
          ...(publicId ? { publicId } : {}),
          ...(avatarSeed && { avatarSeed }),
          ...(outfit && { outfit }),
          moves,
          ms,
          rank,
        })),
      me: mine
        ? {
            player: mine.player,
            nickname: mine.nickname,
            rank: mine.rank,
            best: { moves: mine.moves, ms: mine.ms },
          }
        : null,
    };
  }
}

import { NotFoundException } from '@nestjs/common';
import type {
  HistoryAccount,
  Role,
  UserChange,
  UserChangeField,
  UserChangeKind,
  UserHistory,
} from '@gora/shared';
import { IsIn, IsInt, IsString, IsUUID, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import type { Pool } from 'pg';
import { levelAt, progress } from '../progress/progress';

export class HistoryDto {
  @ValidateIf((_, v) => v !== undefined) @IsUUID('4') player?: string;
  @ValidateIf((_, v) => v !== undefined) @IsString() @MaxLength(254) search?: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsIn(['reset', 'inventory', 'progress', 'role', 'block', 'unblock', 'revoke'])
  kind?: UserChangeKind;
  @IsInt() @Min(1) @Max(50) limit = 15;
  @IsInt() @Min(0) @Max(1_000_000) offset = 0;
}

// Use the game catalogue for labels; an archived badge can still be identified by its ID.
const titles = new Map(
  progress({
    packs: 0,
    styled: false,
    votes: 0,
    published: 0,
    starts: 0,
    fast: 0,
    bestFiveTotal: null,
    wins: 0,
    efficient: 0,
    quizzes: 0,
    tests: 0,
    perfect: 0,
    raids: 0,
    duels: 0,
    duelCredits: 0,
    duelCategories: 0,
    largestDuel: 0,
    earnedExplorer: false,
    portraits: 0,
    heroes: 0,
    accurate: 0,
    colors: 0,
    precise: 0,
  }).achievements.map((a) => [a.id, a.title]),
);

type Entry = Omit<UserChange, 'changes' | 'kind'> &
  (
    | {
        kind: 'progress' | 'reset';
        details: {
          items: number;
          designs: number;
          xpBefore: number;
          xpAfter: number;
          balanceBefore: number;
          balanceAfter: number;
          before: string[];
          after: string[];
        };
      }
    | {
        kind: 'inventory';
        details: Omit<Extract<UserChangeField, { field: 'inventory' }>, 'field'>;
      }
    | { kind: 'role'; details: { before: Role; after: Role; sessions: number | null } }
    | { kind: 'block' | 'unblock' | 'revoke'; details: { sessions: number | null } }
  );

function describe(row: Entry): UserChange {
  const { id, kind, createdAt, actor, user } = row;
  const changes: UserChangeField[] = [];
  if (row.kind === 'progress' || row.kind === 'reset') {
    const { xpBefore, xpAfter, balanceBefore, balanceAfter, before, after } = row.details;
    if (xpBefore !== xpAfter) {
      changes.push({ field: 'xp', before: xpBefore, after: xpAfter });
      const oldLevel = levelAt(xpBefore).level,
        newLevel = levelAt(xpAfter).level;
      if (oldLevel !== newLevel)
        changes.push({ field: 'level', before: oldLevel, after: newLevel });
    }
    if (balanceBefore !== balanceAfter)
      changes.push({ field: 'balance', before: balanceBefore, after: balanceAfter });
    if (row.kind === 'reset') {
      changes.push(
        { field: 'badges', before: before.length, after: 0 },
        { field: 'items', before: row.details.items, after: 0 },
        { field: 'designs', before: row.details.designs, after: 0 },
      );
    } else {
      for (const key of new Set([...before, ...after])) {
        const was = before.includes(key),
          now = after.includes(key);
        if (was !== now)
          changes.push({
            field: 'achievement',
            id: key,
            title: titles.get(key) ?? key,
            before: was,
            after: now,
          });
      }
    }
  } else if (row.kind === 'inventory') {
    changes.push({ field: 'inventory', ...row.details });
  } else {
    if (row.kind === 'role')
      changes.push({ field: 'role', before: row.details.before, after: row.details.after });
    if (row.kind === 'block' || row.kind === 'unblock')
      changes.push({
        field: 'blocked',
        before: row.kind === 'unblock',
        after: row.kind === 'block',
      });
    if ('sessions' in row.details && (row.kind === 'revoke' || row.details.sessions))
      changes.push({ field: 'sessions', before: row.details.sessions, after: 0 });
  }
  return { id, kind, createdAt, actor, user, changes };
}

export async function userHistory(db: Pool, filter: HistoryDto): Promise<UserHistory> {
  let player: HistoryAccount | null = null;
  if (filter.player) {
    const { rows } = await db.query<HistoryAccount>(
      'SELECT public_id AS "publicId", nickname, email FROM users WHERE public_id=$1',
      [filter.player],
    );
    if (!rows.length) throw new NotFoundException();
    player = rows[0];
  }
  // An explicit allowlist keeps credentials, tokens and internal adjustment fields out of the log.
  const result = await db.query<{ total: number; items: Entry[] }>(
    `WITH events AS (
       SELECT id, created_at, actor_id, user_id, actor_nickname, user_nickname,
         CASE WHEN reset_data IS NULL THEN 'progress' ELSE 'reset' END AS kind,
         jsonb_build_object('items',reset_data->'items','designs',reset_data->'designs','xpBefore',xp_before,'xpAfter',xp_after,
           'balanceBefore',balance_before,'balanceAfter',balance_after,
           'before',unlocked_before,'after',unlocked_after) AS details
       FROM progress_changes
       UNION ALL
       SELECT id, created_at, actor_id, user_id, actor_nickname, user_nickname, 'role',
         jsonb_build_object('before',old_role,'after',new_role,'sessions',sessions_before)
       FROM role_changes
       UNION ALL
       SELECT id, created_at, actor_id, user_id, actor_nickname, user_nickname, action,
         jsonb_build_object('sessions',sessions_before)
       FROM access_changes
       UNION ALL
       SELECT id, created_at, actor_id, user_id, actor_nickname, user_nickname, 'inventory',
         jsonb_build_object('action',action,'before',before_count,'after',after_count)
           || CASE WHEN item IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('item',item) END
       FROM inventory_changes
     ), filtered AS (
       SELECT e.*, a.email AS actor_email, u.email AS user_email,
         a.public_id AS actor_public, u.public_id AS user_public
       FROM events e
       LEFT JOIN users u ON e.user_id=u.id
       LEFT JOIN users a ON e.actor_id=a.id
       WHERE ($1::uuid IS NULL OR u.public_id=$1)
         AND ($2::text IS NULL OR e.kind=$2)
         AND ($3::text='' OR strpos(lower(concat_ws(' ',u.email,a.email,u.nickname,a.nickname,
           e.actor_nickname,e.user_nickname) COLLATE "pg_unicode_fast"),$3)>0)
     ), page AS (
       SELECT * FROM filtered ORDER BY created_at DESC,kind,id DESC LIMIT $4 OFFSET $5
     )
     SELECT (SELECT count(*)::int FROM filtered) AS total,
       coalesce(jsonb_agg(jsonb_build_object('id',kind||'-'||id,'kind',kind,'createdAt',created_at,
         'actor',jsonb_build_object('publicId',actor_public,'nickname',nullif(actor_nickname,''),'email',actor_email),
         'user',jsonb_build_object('publicId',user_public,'nickname',nullif(user_nickname,''),'email',user_email),
         'details',details) ORDER BY created_at DESC,kind,id DESC),'[]'::jsonb) AS items
     FROM page`,
    [
      filter.player ?? null,
      filter.kind ?? null,
      filter.search?.trim().toLowerCase() ?? '',
      filter.limit,
      filter.offset,
    ],
  );
  const { total, items } = result.rows[0];
  return { total, player, items: items.map(describe) };
}

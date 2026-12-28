import { BadRequestException, ConflictException } from '@nestjs/common';
import { isUUID } from 'class-validator';
import type { Pool, PoolClient } from 'pg';
import type { ChoicePair, GenerationKind, GenerationMap, GameSuggestion } from '@gora/shared';
import { choiceTask, choiceTopics, parseChoice } from '../games/choices/choice-generation';
import { hintTask, parseHints, type HintGame } from '../games/interface/interface-hints';
import type { AiService } from './ai.service';

export const maxActiveJobs = 5;
type Reader = Pool | PoolClient;
type Input<K extends GenerationKind> = GenerationMap[K]['input'];
type Handler<K extends GenerationKind> = {
  prepare(
    db: Reader,
    input: Record<string, unknown>,
  ): Promise<{ input: Input<K>; label: string }[]>;
  run(
    db: Reader,
    generate: (task: Parameters<AiService['generateJson']>[1]) => Promise<unknown>,
    input: Input<K>,
  ): Promise<GenerationMap[K]['result']>;
};
function invalid(): never {
  throw new BadRequestException('INVALID_AI_INPUT');
}

export async function publishedPair(db: Reader, { left, right }: ChoicePair) {
  const found = await db.query(
    `SELECT 1 FROM choice_questions WHERE status='published'
     AND least(lower(left_text),lower(right_text)) = least(lower($1),lower($2))
     AND greatest(lower(left_text),lower(right_text)) = greatest(lower($1),lower($2))`,
    [left, right],
  );
  return !!found.rowCount;
}

export async function hintGame(db: Reader, id: number) {
  const {
    rows: [game],
  } = await db.query<HintGame & GameSuggestion>(
    'SELECT id,title,title_ru AS "titleRu",release_year AS year,aliases FROM game_catalog WHERE id=$1 AND visible',
    [id],
  );
  if (!game) throw new BadRequestException('UNKNOWN_GAME');
  return game;
}

const choice: Handler<'choice'> = {
  async prepare(_, raw) {
    if (Object.keys(raw).some((k) => k !== 'topic' && k !== 'count')) invalid();
    const { count = 1 } = raw;
    if (typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > maxActiveJobs)
      invalid();
    const selected = choiceTopics.find((t) => t.id === raw.topic);
    if (raw.topic !== undefined && !selected) throw new BadRequestException('INVALID_CHOICE_TOPIC');
    const remaining = [...choiceTopics];
    return Array.from({ length: count }, (_, index) => {
      // Sample without replacement within a random batch. A retry uses only its resolved topic.
      const topic =
        selected ?? remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0];
      const label = count === 1 ? topic.label : topic.label + ' · ' + (index + 1) + '/' + count;
      return { input: { topic: topic.id }, label };
    });
  },
  async run(db, generate, input) {
    const pair = parseChoice(await generate(choiceTask(input.topic)));
    if (await publishedPair(db, pair)) throw new ConflictException('AI_CHOICE_DUPLICATE');
    return pair;
  },
};

const interfaceHints: Handler<'interfaceHints'> = {
  async prepare(db, raw) {
    const { gameId, roundId, revision } = raw;
    if (
      Object.keys(raw).some((k) => !['gameId', 'roundId', 'revision'].includes(k)) ||
      typeof gameId !== 'number' ||
      !Number.isInteger(gameId) ||
      gameId < 1 ||
      gameId > 2147483647
    )
      invalid();
    const game = await hintGame(db, gameId);
    const label = [game.title, game.year].filter(Boolean).join(' · ');
    if (roundId === undefined && revision === undefined) return [{ input: { gameId }, label }];
    if (
      typeof roundId !== 'string' ||
      !isUUID(roundId, '4') ||
      typeof revision !== 'number' ||
      !Number.isInteger(revision) ||
      revision < 1 ||
      revision > 2147483646
    )
      invalid();
    const current = await db.query('SELECT 1 FROM interface_rounds WHERE id=$1 AND revision=$2', [
      roundId,
      revision,
    ]);
    if (!current.rowCount) throw new ConflictException('STALE_ROUND');
    return [{ input: { gameId, roundId, revision }, label }];
  },
  async run(db, generate, input) {
    const game = await hintGame(db, input.gameId);
    const hints = parseHints(await generate(hintTask(game)), game, true);
    const { id, title, titleRu, year } = game;
    return { game: { id, title, titleRu, year }, hints };
  },
};

export const generators: { [K in GenerationKind]: Handler<K> } = { choice, interfaceHints };

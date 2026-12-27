import type { GameDetails } from '@gora/shared';
import type { PoolClient } from 'pg';

function words(text: string) {
  return (
    text
      .toLowerCase()
      .replaceAll('ё', 'е')
      .normalize('NFD')
      .replace(/(?<=\p{Script=Latin})\p{M}+/gu, '')
      .normalize('NFC')
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

export const normalize = (text: string) => words(text).join('');

const en = "qwertyuiop[]asdfghjkl;'zxcvbnm,./";
const ru = 'йцукенгшщзхъфывапролджэячсмитьбю.';
const keys = new Map([...(en + ru)].map((c, i) => [c, (ru + en)[i]]));
const lookalikes: Record<string, string> = {
  а: 'a',
  в: 'b',
  е: 'e',
  к: 'k',
  м: 'm',
  н: 'h',
  о: 'o',
  р: 'p',
  с: 'c',
  т: 't',
  х: 'x',
};

export function variants(text: string) {
  const lower = text.toLowerCase();
  const mixed = /[a-z]/.test(lower) && /[а-я]/.test(lower);
  const flipped = Array.from(lower, (c) =>
    mixed ? (lookalikes[c] ?? c) : (keys.get(c) ?? c),
  ).join('');
  return [...new Set([normalize(text), normalize(flipped)])].filter((q) => q.length >= 2);
}

// With a single edit, the first four letters still share an ordered triple.
// GIN narrows the candidates, then we check the entire prefix (including swaps).
export function hints(term: string) {
  const start = Array.from(term.slice(0, 8)).slice(0, 4);
  if (start.length < 3) return [];
  if (start.length === 3) return [start.join('')];
  return [...new Set(start.map((_, i) => start.filter((_, n) => n !== i).join('')))];
}

export function nearPrefix(term: string, q: string) {
  if (q.length < 4 || term.length < q.length - 1) return false;
  let i = 0;
  while (i < q.length && term[i] === q[i]) i++;
  if (i === q.length) return false;
  return (
    term.startsWith(q.slice(i + 1), i + 1) ||
    term.startsWith(q.slice(i + 1), i) ||
    term.startsWith(q.slice(i), i + 1) ||
    (q[i] === term[i + 1] && q[i + 1] === term[i] && term.startsWith(q.slice(i + 2), i + 2))
  );
}

type IndexGame = Pick<GameDetails, 'title' | 'titleRu' | 'aliases'> & { id: number };

export async function indexGames(c: PoolClient, games: IndexGame[]) {
  const rows = [];
  for (const game of games) {
    const terms = new Map<string, number>();
    function add(term: string, rank: number) {
      if (term.length >= 2) terms.set(term, Math.min(terms.get(term) ?? rank, rank));
    }
    for (const text of [game.title, game.titleRu, ...game.aliases]) {
      if (!text) continue;
      const parts = words(text);
      add(parts.join(''), 0);
      // Also find "Witcher" in "The Witcher" and "Wild Hunt" in its subtitle.
      for (let i = 1; i < parts.length && i < 12; i++) {
        if (parts[i].length >= 2) add(parts.slice(i).join(''), 1);
      }
    }
    for (const [term, priority] of terms) {
      rows.push({ term, priority, game_id: game.id, hints: hints(term) });
    }
  }
  if (rows.length)
    await c.query(
      `INSERT INTO game_terms(term, priority, game_id, hints)
      SELECT term, priority, game_id, hints FROM jsonb_to_recordset($1)
        AS t(term text, priority int, game_id int, hints text[])`,
      [JSON.stringify(rows)],
    );
}

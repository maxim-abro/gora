import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHmac } from 'node:crypto';
import type { PoolClient } from 'pg';
import { secret } from '../../config';

let key: string | undefined;
function tag(prefix: string, value: Buffer | string) {
  key ??=
    process.env.NODE_ENV !== 'production' && !process.env.CHOICE_KEY_FILE && !process.env.CHOICE_KEY
      ? 'development-only-choices-local-fixtures'
      : secret('CHOICE_KEY');
  if (key.length < 32) throw new Error('Invalid CHOICE_KEY');
  return createHmac('sha256', key).update(prefix).update(value).digest();
}
export const browserTag = (browser: Buffer) => tag('browser:', browser);
export const participant = (id: string, q: string) => tag('participation:' + id + ':', q);
export const keyCheck = () => tag('configuration:', 'gora-choices-v1');

// Run once as the new API starts, after PM2 stops the previous process.
// The activation script holds write locks on both tables. Never send the key to PostgreSQL.
// No answers, user IDs or exact timestamps remain on the participation rows.
export async function separateParticipants(c: PoolClient) {
  await c.query("SELECT pg_advisory_xact_lock(hashtext('gora-choices-activation'))");
  const previous = (await c.query('SELECT fingerprint FROM choice_key_check')).rows[0];
  if (previous) {
    if (!keyCheck().equals(previous.fingerprint))
      throw new Error('CHOICE_KEY does not match the database');
    return;
  }
  await c.query(readFileSync(resolve(__dirname, '../../../migrations/019/activate.sql'), 'utf8'));
  await c.query('INSERT INTO choice_key_check(fingerprint) VALUES($1)', [keyCheck()]);
  const { rows } = await c.query(
    'SELECT id,user_id,question_id FROM choice_votes WHERE user_id IS NOT NULL',
  );
  await c.query(
    `UPDATE choice_votes v SET participant=x.token FROM unnest($1::bigint[],$2::bytea[]) AS x(id,token)
    WHERE x.id=v.id`,
    [rows.map((r) => r.id), rows.map((r) => participant(r.user_id, r.question_id))],
  );
  const browsers = (await c.query('SELECT DISTINCT browser_hash FROM choice_browsers')).rows.map(
    (r) => r.browser_hash,
  );
  await c.query(
    `UPDATE choice_browsers b SET browser_hash=x.token FROM unnest($1::bytea[],$2::bytea[]) AS x(old,token)
    WHERE x.old=b.browser_hash`,
    [browsers, browsers.map(browserTag)],
  );
  if (
    (
      await c.query(`SELECT 1 FROM choice_votes WHERE (user_id IS NULL)<>(participant IS NULL)
    UNION ALL SELECT 1 FROM choice_votes v WHERE v.user_id IS NOT NULL GROUP BY user_id
      HAVING count(*) IS DISTINCT FROM (SELECT votes FROM choice_credits WHERE user_id=v.user_id)`)
    ).rowCount
  )
    throw new Error('Inconsistent vote credits');
  await c.query(`UPDATE choice_votes SET user_id=NULL,created_at=NULL;
    ALTER TABLE choice_votes ADD CONSTRAINT separate_choice_credits CHECK (user_id IS NULL AND created_at IS NULL)`);
}

export async function deleteParticipation(c: PoolClient, id: string) {
  const tags = (await c.query('SELECT id FROM choice_questions')).rows.map((r) =>
    participant(id, r.id),
  );
  await c.query('DELETE FROM choice_votes WHERE participant=ANY($1::bytea[])', [tags]);
}

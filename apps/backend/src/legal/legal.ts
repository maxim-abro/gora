import { readFileSync } from 'node:fs';
import { isEmail } from 'class-validator';
import type { LegalCatalog, LegalKey, LegalState, Visibility } from '@gora/shared';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import type { Pool, PoolClient } from 'pg';
import type { Request } from 'express';
import { readCookie, cookieName } from '../auth/browser';
import { digest } from '../auth/security';
import { texts } from './legal-text';

type Db = Pool | PoolClient;
export const keys = Object.keys(texts) as LegalKey[];
export const decisionName = () => cookieName() + '-privacy';
export function decision(req: Request) {
  const token = readCookie(req, decisionName());
  return token && /^[a-zA-Z0-9_-]{43}$/.test(token) ? token : undefined;
}
export async function seedLegal(c: PoolClient) {
  if (process.env.LEGAL_OPERATOR_FILE) {
    const { name, address, email } = JSON.parse(
      readFileSync(process.env.LEGAL_OPERATOR_FILE, 'utf8'),
    );
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof address !== 'string' ||
      !address.trim() ||
      typeof email !== 'string' ||
      !isEmail(email)
    )
      throw new Error('Invalid public operator details');
    await c.query('INSERT INTO legal_operator(info) VALUES($1) ON CONFLICT DO NOTHING', [
      { name, address, email },
    ]);
  }
  for (const key of keys) {
    await c.query(
      "INSERT INTO legal_versions(key,version,required,title,body,note) VALUES($1,1,1,$2,$3,'Первая редакция')",
      [key, ...texts[key]],
    );
  }
}
export async function catalog(db: Db): Promise<LegalCatalog> {
  const { rows } = await db.query(
    'SELECT key,title,body,version,required,published_at AS "publishedAt",note FROM legal_current WHERE key=ANY($1::text[]) ORDER BY key',
    [keys],
  );
  return {
    documents: rows,
    operator: (await db.query('SELECT info FROM legal_operator')).rows[0]?.info ?? null,
  };
}
export function stale(): never {
  throw new ConflictException('LEGAL_UPDATED');
}
export async function versionLock(c: PoolClient, key: LegalKey, version: number) {
  await c.query("SELECT pg_advisory_xact_lock_shared(hashtext('legal-versions'))");
  const { rows } = await c.query(
    'SELECT version FROM legal_current WHERE key=$1 AND EXISTS(SELECT 1 FROM legal_operator)',
    [key],
  );
  if (rows[0]?.version !== version) stale();
}
export async function recordChoice(
  c: PoolClient,
  user: string,
  key: LegalKey,
  version: number,
  grant: boolean,
  options?: Visibility,
) {
  await versionLock(c, key, version);
  if (key === 'publication' && grant) await requireTerms(c, user);
  await c.query(
    `INSERT INTO legal_receipts(user_id,key,version,granted,options) VALUES($1,$2,$3,$4,$5)`,
    [user, key, version, grant, options],
  );
  await c.query("SELECT pg_notify('gora_inbox_changed',$1::text)", [user]);
}
// Called only for a newly issued signup link, under the terms version lock.
// Resending a link and renewing the agreement never change visibility.
export async function registerProfile(c: PoolClient, user: string, open: boolean) {
  const { rows } = await c.query("SELECT version FROM legal_current WHERE key='publication'");
  await recordChoice(c, user, 'publication', rows[0].version, open, {
    profile: open,
    ranking: open,
    badges: open,
    stats: open,
  });
}
export async function hasGrant(db: Db, user: string, key: LegalKey) {
  return !!(
    await db.query(
      `SELECT granted AND r.version>=d.required AS valid FROM legal_receipts r JOIN legal_current d USING(key)
    WHERE user_id=$1 AND key=$2 ORDER BY id DESC LIMIT 1`,
      [user, key],
    )
  ).rows[0]?.valid;
}
export async function requireTerms(db: Db, user: string) {
  if (!(await hasGrant(db, user, 'terms'))) throw new ForbiddenException('TERMS_REQUIRED');
}
export async function analyticsAllowed(db: Db, token?: string) {
  if (!token) return false;
  return !!(
    await db.query(
      `SELECT granted AND r.version>=d.required AND r.created_at>now()-interval '180 days' AS valid
   FROM legal_receipts r JOIN legal_current d USING(key) WHERE browser=$1 ORDER BY id DESC LIMIT 1`,
      [digest(token)],
    )
  ).rows[0]?.valid;
}
export async function status(db: Db, user?: string, token?: string): Promise<LegalState> {
  const { rows } = await db.query(
    `SELECT d.key,d.version,r.id::text AS revision,r.options,r.granted,
      r.version>=d.required AND (d.key<>'cookies' OR r.created_at>now()-interval '180 days') AS current
    FROM legal_current d LEFT JOIN LATERAL (
     SELECT * FROM legal_receipts l WHERE l.key=d.key AND (l.user_id=$1 OR l.browser=$2)
     ORDER BY id DESC LIMIT 1
    ) r ON true WHERE d.key=ANY($3::text[])`,
    [user, token && digest(token), keys],
  );
  const active = (key: LegalKey) => rows.find((r) => r.key === key && r.current);
  const terms = !!active('terms')?.granted;
  const sharing = active('publication');
  const {
    rows: [info],
  } = await db.query('SELECT EXISTS(SELECT FROM legal_operator) AS configured');
  return {
    ...info,
    versions: Object.fromEntries(rows.map((r) => [r.key, r.version])),
    terms,
    analytics: active('cookies')?.granted ?? null,
    defaultPublicProfile: true,
    ...(user && { visibilityRevision: rows.find((r) => r.key === 'publication')?.revision ?? '0' }),
    ...(!terms && sharing?.granted && { pendingVisibility: sharing.options }),
    visibility:
      terms && sharing?.granted
        ? sharing.options
        : { profile: false, ranking: false, badges: false, stats: false },
    expired: rows.filter((r) => !r.current && r.granted).map((r) => r.key),
  };
}

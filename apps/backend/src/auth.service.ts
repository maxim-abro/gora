import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { PoolClient } from 'pg';
import { recordChoice, versionLock, hasGrant, requireTerms } from './legal';
import { Db } from './db';
import { Mailer, Purpose } from './mail';
import {
  Account,
  User,
  digest,
  generatePassword,
  hashPassword,
  matches,
  newToken,
  profile,
} from './security';
import { ChangeDto, CredentialsDto, RegisterDto, ResetDto, VerifyDto } from './dto';

const invalidLogin = () => new UnauthorizedException('INVALID_CREDENTIALS');
const invalidLink = () => new BadRequestException('INVALID_OR_EXPIRED_LINK');
const accepted = { accepted: true };
const fields =
  'id,public_id,avatar_seed,email,nickname,nickname_change_available_at,role,verified_at,temporary_until,blocked_at';
function normalizeNickname(raw?: string) {
  const value = raw?.trim();
  if (!value) return null;
  if (!/^[A-Za-zА-Яа-яЁё0-9._-]{3,20}$/.test(value) || !/[A-Za-zА-Яа-яЁё0-9]/.test(value))
    throw new BadRequestException('INVALID_NICKNAME');
  return value;
}

function handleNicknameConflict(error: unknown): never {
  if (
    error instanceof Error &&
    'constraint' in error &&
    error.constraint === 'users_nickname_unique'
  )
    throw new ConflictException('NICKNAME_TAKEN');
  throw error;
}

export interface Session {
  expiresAt: Date;
  user: User;
  key: Buffer;
}

@Injectable()
export class AuthService implements OnModuleInit, OnModuleDestroy {
  private dummy!: string;
  private cleanup?: NodeJS.Timeout;
  constructor(
    private readonly db: Db,
    private readonly mail: Mailer,
  ) {}
  async onModuleInit() {
    this.dummy = await hashPassword(generatePassword());
    await this.purge();
    this.cleanup = setInterval(
      () => this.purge().catch(() => console.error('Token cleanup failed')),
      3600000,
    ).unref();
  }
  onModuleDestroy() {
    clearInterval(this.cleanup);
  }
  private async purge() {
    // Cleanup must also run when everyone has declined analytics.
    await this.db.pool
      .query(`DELETE FROM site_visits WHERE day < (now() AT TIME ZONE 'Europe/Moscow')::date - 30;
      DELETE FROM project_launches WHERE launched_at < now() - interval '31 days';
      DELETE FROM gem_earnings WHERE earned_at < now() - interval '31 days'`);
    await this.db.pool.query(
      "DELETE FROM legal_tickets WHERE closed_at < now()-interval '30 days'; DELETE FROM legal_receipts WHERE browser IS NOT NULL AND created_at<now()-interval '180 days'",
    );
    await this.db.pool.query('DELETE FROM sessions WHERE expires_at<=now()');
    await this.db.pool.query('DELETE FROM email_tokens WHERE expires_at<=now()');
    await this.db.pool.query(
      "DELETE FROM users WHERE verified_at IS NULL AND password_changed_at < now()-interval '7 days'",
    );
  }
  async mayTransfer(id: string) {
    return (await hasGrant(this.db.pool, id, 'terms')) && hasGrant(this.db.pool, id, 'consent');
  }
  checkTerms(id: string) {
    return requireTerms(this.db.pool, id);
  }
  async register(dto: RegisterDto) {
    const nickname = normalizeNickname(dto.nickname);
    const hash = await hashPassword(dto.password);
    return this.requestMail(dto.email, 'verify', {
      hash,
      nickname,
      terms: dto.termsVersion,
      transfer: dto.transferVersion,
    }).catch(handleNicknameConflict);
  }
  async setNickname({ user, key }: Session, raw: string) {
    if (user.temporary_until) throw new ForbiddenException('PASSWORD_CHANGE_REQUIRED');
    const name = normalizeNickname(raw);
    return this.db
      .tx(async (c) => {
        // Serialize competing changes from other tabs and devices on the account row.
        const {
          rows: [current],
        } = await c.query<User & { locked: boolean }>(
          `SELECT ${fields}, nickname_change_available_at > now() AS locked FROM users
          WHERE id=$1 AND blocked_at IS NULL
          AND EXISTS (SELECT 1 FROM sessions WHERE user_id=$1 AND digest=$2 AND expires_at>now())
          FOR UPDATE`,
          [user.id, key],
        );
        if (!current) throw new UnauthorizedException();
        if (current.nickname === name) return { user: profile(current) };
        if (current.locked)
          throw new ConflictException({
            message: 'NICKNAME_COOLDOWN',
            nicknameChangeAvailableAt: current.nickname_change_available_at,
          });
        const result = await c.query<User>(
          `UPDATE users SET nickname=$1,
         nickname_change_available_at=((now() AT TIME ZONE 'UTC') + interval '1 month') AT TIME ZONE 'UTC'
         WHERE id=$2 RETURNING ${fields}`,
          [name, user.id],
        );
        return { user: profile(result.rows[0]) };
      })
      .catch(handleNicknameConflict);
  }
  async requestMail(
    email: string,
    purpose: Purpose,
    registration?: { hash: string; nickname: string | null; terms: number; transfer?: number },
  ) {
    const token = newToken();
    const send = await this.db.tx(async (c) => {
      if (registration) {
        await versionLock(c, 'terms', registration.terms);
        if (registration.transfer) await versionLock(c, 'consent', registration.transfer);
        // Report reserved names independently of whether the email already has an account.
        // The unique index also covers concurrent registrations and profile changes.
        if (registration.nickname) {
          const taken = await c.query(
            `SELECT 1 FROM users WHERE lower(nickname COLLATE "pg_unicode_fast")=$1
             AND (verified_at IS NOT NULL OR email<>$2)`,
            [registration.nickname.toLowerCase(), email],
          );
          if (taken.rowCount) throw new ConflictException('NICKNAME_TAKEN');
        }
        await c.query(
          'INSERT INTO users(email,password_hash) VALUES($1,$2) ON CONFLICT(email) DO NOTHING',
          [email, registration.hash],
        );
      }
      const user = (
        await c.query<User>('SELECT ' + fields + ' FROM users WHERE email=$1 FOR UPDATE', [email])
      ).rows[0];
      if (!user || user.blocked_at || Boolean(user.verified_at) !== (purpose === 'reset'))
        return false;
      // Serialize resends. An unsolicited retry must never overwrite an active account.
      const issued = await c.query(
        `INSERT INTO email_tokens(user_id,purpose,digest,expires_at)
      VALUES ($1,$2,$3,now()+$4::interval)
      ON CONFLICT(user_id,purpose) DO UPDATE SET digest=excluded.digest,created_at=now(),expires_at=excluded.expires_at
      WHERE email_tokens.created_at <= now()-interval '60 seconds'`,
        [user.id, purpose, digest(token), purpose === 'verify' ? '24 hours' : '30 minutes'],
      );
      if (!issued.rowCount) return false;
      if (registration) {
        await recordChoice(c, user.id, 'terms', registration.terms, true);
        const v =
          registration.transfer ??
          (await c.query("SELECT version FROM legal_current WHERE key='consent'")).rows[0].version;
        await recordChoice(c, user.id, 'consent', v, !!registration.transfer);
        await c.query(
          'UPDATE users SET password_hash=$2,nickname=$3,password_changed_at=now() WHERE id=$1',
          [user.id, registration.hash, registration.nickname],
        );
      }
      return true;
    });
    // Don't reveal account existence through an SMTP round trip.
    if (send)
      void this.mail.send(email, purpose, token).catch(() => console.error('Mail delivery error'));
    return accepted;
  }
  private async link(token: string, purpose: Purpose) {
    const { rows } = await this.db.pool.query<Account>(
      `SELECT u.* FROM users u JOIN email_tokens t ON t.user_id=u.id
   WHERE u.blocked_at IS NULL AND t.digest=$1 AND t.purpose=$2 AND t.expires_at>now()`,
      [digest(token), purpose],
    );
    if (!rows[0]) throw invalidLink();
    return rows[0];
  }
  private async consume(c: PoolClient, id: string, token: string, purpose: Purpose) {
    await c.query('SELECT id FROM users WHERE id=$1 FOR UPDATE', [id]);
    const r = await c.query(
      'DELETE FROM email_tokens WHERE user_id=$1 AND digest=$2 AND purpose=$3 AND expires_at>now()',
      [id, digest(token), purpose],
    );
    if (!r.rowCount) throw invalidLink();
  }
  async verify(dto: VerifyDto) {
    const user = await this.link(dto.token, 'verify');
    if (!(await matches(user.password_hash, dto.password))) throw invalidLink();
    await this.db.tx(async (c) => {
      await this.consume(c, user.id, dto.token, 'verify');
      await c.query('UPDATE users SET verified_at=now() WHERE id=$1', [user.id]);
    });
    return { verified: true };
  }
  async login(dto: CredentialsDto) {
    const u = (await this.db.pool.query<Account>('SELECT * FROM users WHERE email=$1', [dto.email]))
      .rows[0];
    const ok = await matches(u?.password_hash ?? this.dummy, dto.password);
    if (!u || !ok) throw invalidLogin();
    if (u.blocked_at) throw new ForbiddenException('ACCOUNT_BLOCKED');
    if (!u.verified_at) throw new ForbiddenException('EMAIL_NOT_VERIFIED');
    const accessToken = newToken();
    return this.db.tx(async (c) => {
      const user = (
        await c.query<User>(
          'SELECT ' +
            fields +
            ' FROM users WHERE id=$1 AND password_hash=$2 AND blocked_at IS NULL AND (temporary_until IS NULL OR temporary_until>now()) FOR UPDATE',
          [u.id, u.password_hash],
        )
      ).rows[0];
      if (!user) throw invalidLogin();
      const expiresIn = user.temporary_until ? 900 : 604800;
      const result = await c.query<{ expires_at: Date }>(
        `INSERT INTO sessions(user_id,digest,expires_at) VALUES ($1,$2,least(now()+$3*interval '1 second',$4::timestamptz)) RETURNING expires_at`,
        [u.id, digest(accessToken), expiresIn, user.temporary_until],
      );
      await c.query(
        'DELETE FROM sessions WHERE digest IN (SELECT digest FROM sessions WHERE user_id=$1 ORDER BY created_at DESC OFFSET 10)',
        [u.id],
      );
      return {
        accessToken,
        tokenType: 'Bearer',
        expiresAt: result.rows[0].expires_at,
        user: profile(user),
      };
    });
  }
  async session(header?: string): Promise<Session> {
    const token = header?.match(/^Bearer ([a-zA-Z0-9_-]{43})$/i)?.[1];
    if (!token) throw new UnauthorizedException();
    const key = digest(token);
    const user = (
      await this.db.pool.query<User & { expires_at: Date }>(
        `SELECT ${fields},s.expires_at FROM users u JOIN sessions s ON s.user_id=u.id
    WHERE s.digest=$1 AND s.expires_at>now() AND u.verified_at IS NOT NULL AND u.blocked_at IS NULL AND (u.temporary_until IS NULL OR u.temporary_until>now())`,
        [key],
      )
    ).rows[0];
    if (!user) throw new UnauthorizedException();
    return { key, user, expiresAt: user.expires_at };
  }
  async logout({ key }: Session) {
    await this.db.pool.query('DELETE FROM sessions WHERE digest=$1', [key]);
    return { ok: true };
  }
  private async replacePassword(c: PoolClient, id: string, hash: string) {
    await c.query(
      'UPDATE users SET password_hash=$1,temporary_until=NULL,password_changed_at=now() WHERE id=$2',
      [hash, id],
    );
    await c.query('DELETE FROM sessions WHERE user_id=$1', [id]);
    await c.query('DELETE FROM email_tokens WHERE user_id=$1', [id]);
    return { ok: true };
  }
  async change({ user, key }: Session, dto: ChangeDto) {
    const prev = (
      await this.db.pool.query<Account>('SELECT password_hash FROM users WHERE id=$1', [user.id])
    ).rows[0];
    if (!prev || !(await matches(prev.password_hash, dto.currentPassword))) throw invalidLogin();
    if (dto.currentPassword === dto.newPassword)
      throw new BadRequestException('PASSWORD_UNCHANGED');
    const hash = await hashPassword(dto.newPassword);
    return this.db.tx(async (c) => {
      const current = await c.query(
        'SELECT id FROM users WHERE id=$1 AND password_hash=$2 FOR UPDATE',
        [user.id, prev.password_hash],
      );
      if (
        !current.rowCount ||
        !(
          await c.query(
            'SELECT 1 FROM sessions WHERE digest=$1 AND user_id=$2 AND expires_at>now()',
            [key, user.id],
          )
        ).rowCount
      )
        throw new UnauthorizedException();
      return this.replacePassword(c, user.id, hash);
    });
  }
  async reset(dto: ResetDto) {
    const user = await this.link(dto.token, 'reset');
    if (await matches(user.password_hash, dto.newPassword))
      throw new BadRequestException('PASSWORD_UNCHANGED');
    const hash = await hashPassword(dto.newPassword);
    return this.db.tx(async (c) => {
      await this.consume(c, user.id, dto.token, 'reset');
      return this.replacePassword(c, user.id, hash);
    });
  }
}

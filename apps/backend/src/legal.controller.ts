import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  Equals,
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import type { Request, Response } from 'express';
import { AccessLevel, Current } from './access';
import { AuthService, Session } from './auth.service';
import { browserRequest, clearCookie, credentials, options, cookieName } from './browser';
import { deleteParticipation } from './vote-privacy';
import { Db } from './db';
import {
  catalog,
  decision,
  decisionName,
  recordChoice,
  requireTerms,
  status,
  versionLock,
} from './legal';
import { digest, matches, newToken } from './security';

class Version {
  @IsInt() @Min(1) version!: number;
}
class Decision extends Version {
  @IsBoolean() granted!: boolean;
}
class Sharing extends Decision {
  @IsBoolean() profile!: boolean;
  @IsBoolean() ranking!: boolean;
  @IsBoolean() badges!: boolean;
  @IsBoolean() stats!: boolean;
  @IsOptional() @IsString() @Length(3, 150) signer?: string;
}
class Ticket extends Version {
  @IsIn(['rights', 'privacy', 'support']) topic!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @Length(10, 2000) @Matches(/\S/) message!: string;
  @Equals(true) consent!: boolean;
}
class Remove {
  @Equals('УДАЛИТЬ') confirm!: string;
  @IsString() @Length(1, 128) password!: string;
}
const limited = () => Throttle({ default: { ttl: 60000, limit: 4 } });

@Controller('legal')
@AccessLevel('account')
export class LegalController {
  constructor(
    private readonly db: Db,
    private readonly auth: AuthService,
  ) {}
  @AccessLevel('public')
  @Get()
  documents() {
    return catalog(this.db.pool);
  }

  @AccessLevel('public')
  @Get('state')
  async state(@Req() req: Request) {
    const header = credentials(req);
    let id;
    if (header)
      try {
        id = (await this.auth.session(header)).user.id;
      } catch (e) {
        if (!(e instanceof UnauthorizedException)) throw e;
      }
    return status(this.db.pool, id, browserRequest(req) ? decision(req) : undefined);
  }

  @AccessLevel('public')
  @Post('cookies')
  async cookies(
    @Body() dto: Decision,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (!browserRequest(req)) throw new ForbiddenException();
    const token = decision(req) ?? newToken();
    await this.db.tx(async (c) => {
      await versionLock(c, 'cookies', dto.version);
      await c.query(
        "INSERT INTO legal_receipts(browser,key,version,granted) VALUES($1,'cookies',$2,$3)",
        [digest(token), dto.version, dto.granted],
      );
    });
    res.cookie(decisionName(), token, { ...options(), maxAge: 180 * 86400000 });
    return { ok: true };
  }

  @AccessLevel('public')
  @Post('requests')
  @limited()
  async request(@Body() dto: Ticket) {
    if (dto.message.trim().length < 10) throw new BadRequestException();
    return this.db.tx(async (c) => {
      await versionLock(c, 'contacts', dto.version);
      return (
        await c.query(
          'INSERT INTO legal_tickets(topic,email,message,version) VALUES($1,$2,$3,$4) RETURNING id',
          [dto.topic, dto.email, dto.message.trim(), dto.version],
        )
      ).rows[0];
    });
  }
  @Post('terms')
  async terms(@Body() dto: Version, @Current() s: Session) {
    await this.db.tx((c) => recordChoice(c, s.user.id, 'terms', dto.version, true));
    return { ok: true };
  }
  @Post('sharing')
  async sharing(@Body() dto: Sharing, @Current() s: Session) {
    const { profile, ranking, badges, stats, granted, version } = dto;
    let signer = dto.signer?.trim();
    if (granted !== (profile || ranking) || (!profile && (badges || stats)))
      throw new BadRequestException('INVALID_VISIBILITY');
    await this.db.tx(async (c) => {
      // Serialize changes so an old form cannot silently restore a revoked permission.
      await c.query("SELECT pg_advisory_xact_lock(hashtext('sharing'), hashtext($1))", [s.user.id]);
      if (granted) {
        await requireTerms(c, s.user.id);
        if (!signer) {
          // Reducing the current selection does not require another signature.
          const previous = (
            await c.query(
              `SELECT r.signer, r.options, r.granted, r.version >= d.required AS valid
             FROM legal_receipts r JOIN legal_current d USING(key)
             WHERE r.user_id=$1 AND r.key='publication'
             ORDER BY r.id DESC LIMIT 1`,
              [s.user.id],
            )
          ).rows[0];
          const allowed = previous?.valid && previous.granted && previous.options;
          if (
            allowed &&
            (!profile || allowed.profile) &&
            (!ranking || allowed.ranking) &&
            (!badges || allowed.badges) &&
            (!stats || allowed.stats)
          )
            signer = previous.signer;
        }
        if (!signer || !/^\p{L}[\p{L}'’.-]*(?: +[\p{L}'’.-]+)+$/u.test(signer))
          throw new BadRequestException('SIGNATURE_REQUIRED');
      }
      await recordChoice(
        c,
        s.user.id,
        'publication',
        version,
        granted,
        { profile, ranking, badges, stats },
        granted ? signer : undefined,
      );
    });
    return { ok: true };
  }
  @Post('delete')
  @limited()
  async remove(
    @Body() dto: Remove,
    @Current() s: Session,
    @Res({ passthrough: true }) res: Response,
  ) {
    const id = s.user.id;
    const hash = (await this.db.pool.query('SELECT password_hash FROM users WHERE id=$1', [id]))
      .rows[0]?.password_hash;
    if (!hash || !(await matches(hash, dto.password)))
      throw new ForbiddenException('INVALID_PASSWORD');
    await this.db.tx(async (c) => {
      const users = (
        await c.query(
          `SELECT id,role,password_hash FROM users
        WHERE id=$1 OR (role='admin' AND blocked_at IS NULL AND verified_at IS NOT NULL AND temporary_until IS NULL)
        ORDER BY id FOR UPDATE`,
          [id],
        )
      ).rows;
      const user = users.find((u) => u.id === id);
      if (
        user?.password_hash !== hash ||
        !(
          await c.query(
            'SELECT 1 FROM sessions WHERE user_id=$1 AND digest=$2 AND expires_at>now()',
            [id, s.key],
          )
        ).rowCount
      )
        throw new UnauthorizedException();
      if (user.role === 'admin' && users.length < 2) throw new ForbiddenException('LAST_ADMIN');
      for (const table of ['role_changes', 'access_changes', 'progress_changes']) {
        await c.query(`UPDATE ${table} SET actor_id=NULL,actor_nickname=NULL WHERE actor_id=$1`, [
          id,
        ]);
        if (table !== 'progress_changes')
          await c.query(`UPDATE ${table} SET user_id=NULL,user_nickname=NULL WHERE user_id=$1`, [
            id,
          ]);
      }
      await c.query(
        "DELETE FROM choice_questions WHERE author_id=$1 AND status IN ('pending','rejected')",
        [id],
      );
      await deleteParticipation(c, id);
      await c.query('DELETE FROM users WHERE id=$1', [id]);
    });
    clearCookie(res);
    res.clearCookie(cookieName() + '-choices', options());
    res.clearCookie(decisionName(), options());
    return { ok: true };
  }
}

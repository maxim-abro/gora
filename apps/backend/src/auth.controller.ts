import { MemoryService } from './memory.service';
import { ReactionService } from './reaction.service';
import { ChoicesService } from './choices.service';
import {
  browserRequest,
  existingGameBrowser,
  credentials,
  issueCookie,
  clearCookie,
} from './browser';
import type { Request, Response } from 'express';
import {
  Controller,
  Get,
  Patch,
  Post,
  HttpCode,
  Body,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AccessLevel, Current } from './access';
import { AuthService, Session } from './auth.service';
import {
  EmailDto,
  NicknameDto,
  RegisterDto,
  VerifyDto,
  CredentialsDto,
  ChangeDto,
  ResetDto,
} from './dto';
import { digest, profile } from './security';

const Limit = (limit: number) => Throttle({ default: { ttl: 60000, limit } });
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly choices: ChoicesService,
    private readonly reaction: ReactionService,
    private readonly memory: MemoryService,
  ) {}
  @Post('register')
  @HttpCode(202)
  @AccessLevel('public')
  @Limit(5)
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }
  @Post('resend-verification')
  @HttpCode(202)
  @AccessLevel('public')
  @Limit(4)
  resend(@Body() dto: EmailDto) {
    return this.auth.requestMail(dto.email, 'verify');
  }
  @Post('verify-email')
  @HttpCode(200)
  @AccessLevel('public')
  @Limit(8)
  verify(@Body() dto: VerifyDto) {
    return this.auth.verify(dto);
  }
  @Post('forgot-password')
  @HttpCode(202)
  @AccessLevel('public')
  @Limit(4)
  forgot(@Body() dto: EmailDto) {
    return this.auth.requestMail(dto.email, 'reset');
  }
  @Post('reset-password')
  @HttpCode(200)
  @AccessLevel('public')
  @Limit(8)
  reset(@Body() dto: ResetDto) {
    return this.auth.reset(dto);
  }
  @Post('login')
  @HttpCode(200)
  @AccessLevel('public')
  @Limit(10)
  async login(
    @Body() dto: CredentialsDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const web = browserRequest(req);
    const result = await this.auth.login(dto);
    if (!web) return result;
    const browser = existingGameBrowser(req);
    if (browser && (await this.auth.mayTransfer(result.user.id))) {
      // Game reconciliation can be retried on the next visit and should not block login.
      await this.choices.claimGuestVotes(digest(browser), result.user.id).catch(() => {
        console.error('Could not reconcile guest votes');
      });
      await this.reaction.claimGuestResults(digest(browser), result.user.id).catch(() => {
        console.error('Could not reconcile reaction results');
      });
      await this.memory.claimGuestResults(digest(browser), result.user.id).catch(() => {
        console.error('Could not reconcile memory results');
      });
    }
    issueCookie(res, result.accessToken, result.expiresAt);
    return { user: result.user, expiresAt: result.expiresAt };
  }
  @Get('session')
  @AccessLevel('public')
  async restore(@Req() req: Request) {
    const header = credentials(req);
    if (!header) return { user: null };
    try {
      return { user: profile((await this.auth.session(header)).user) };
    } catch (e) {
      if (e instanceof UnauthorizedException) return { user: null };
      throw e;
    }
  }
  @Get('me')
  @AccessLevel('account')
  me(@Current() s: Session) {
    return profile(s.user);
  }
  @Patch('nickname')
  @AccessLevel('account')
  @Limit(10)
  setNickname(@Current() s: Session, @Body() dto: NicknameDto) {
    return this.auth.setNickname(s, dto.nickname);
  }
  @Post('change-password')
  @HttpCode(200)
  @AccessLevel('account')
  @Limit(6)
  async change(
    @Current() s: Session,
    @Body() dto: ChangeDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.change(s, dto);
    if (browserRequest(req)) clearCookie(res);
    return result;
  }
  @Post('logout')
  @HttpCode(200)
  @AccessLevel('account')
  async logout(
    @Current() s: Session,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.logout(s);
    if (browserRequest(req)) clearCookie(res);
    return result;
  }
}

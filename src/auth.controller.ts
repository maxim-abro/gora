import { Controller, Get, Post, HttpCode, Body } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AccessLevel, Current } from './access';
import { AuthService, Session } from './auth.service';
import { EmailDto, RegisterDto, VerifyDto, CredentialsDto, ChangeDto, ResetDto } from './dto';
import { profile } from './security';

const Limit = (limit: number) => Throttle({ default: { ttl: 60000, limit } });
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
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
  login(@Body() dto: CredentialsDto) {
    return this.auth.login(dto);
  }
  @Get('me')
  @AccessLevel('account')
  me(@Current() s: Session) {
    return profile(s.user);
  }
  @Post('change-password')
  @HttpCode(200)
  @AccessLevel('account')
  @Limit(6)
  change(@Current() s: Session, @Body() dto: ChangeDto) {
    return this.auth.change(s, dto);
  }
  @Post('logout')
  @HttpCode(200)
  @AccessLevel('account')
  logout(@Current() s: Session) {
    return this.auth.logout(s);
  }
}

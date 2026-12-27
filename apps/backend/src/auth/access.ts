import { Availability } from '../operations/availability';
import { credentials } from './browser';
import {
  CanActivate,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AuthService, Session } from './auth.service';

type Access = 'public' | 'admin' | 'account';
export const AccessLevel = (level: Access) => SetMetadata('access', level);
type ApiRequest = Request & { sessionInfo: Session };
export const Current = createParamDecorator(
  (_v: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<ApiRequest>().sessionInfo,
);

@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
    private readonly availability: Availability,
  ) {}
  async canActivate(ctx: ExecutionContext) {
    const level = this.reflector.getAllAndOverride<Access>('access', [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    const req = ctx.switchToHttp().getRequest<ApiRequest>();
    const reason = await this.availability.restriction(req);
    if (reason === 'off') this.availability.reject(reason);
    if (level === 'public' && reason === 'everyone') return true;
    const reject = () => {
      if (reason === 'maintenance') {
        const res = ctx.switchToHttp().getResponse();
        res.setHeader('X-Gora-Maintenance', '1');
        res.setHeader('Retry-After', '120');
      }
      return this.availability.reject(reason);
    };
    const token = credentials(req);
    if (!token && reason !== 'everyone') reject();
    const session = await this.auth.session(token);
    if (reason !== 'everyone' && (session.user.role !== 'admin' || session.user.temporary_until))
      reject();
    if (level === 'public') return true;
    if (
      session.user.temporary_until &&
      (level !== 'account' || (req.path.startsWith('/legal/') && req.method !== 'GET'))
    )
      throw new ForbiddenException('PASSWORD_CHANGE_REQUIRED');
    if (level === 'admin' && session.user.role !== 'admin')
      throw new ForbiddenException('ADMIN_REQUIRED');
    if (
      level === 'account' &&
      req.method !== 'GET' &&
      !/^\/(auth\/(logout|change-password)|legal\/|progress\/notifications\/read)/.test(req.path)
    )
      await this.auth.checkTerms(session.user.id);
    req.sessionInfo = session;
    return true;
  }
}

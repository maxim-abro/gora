import { ForbiddenException } from '@nestjs/common';
import type { CookieOptions, Request, Response } from 'express';
import { origin, required } from './config';

export const webOrigins = () => required('WEB_ORIGINS').split(',').map(origin);
const production = () => process.env.NODE_ENV === 'production';
const cookieName = () => (production() ? '__Host-gora' : 'gora-dev');
const options = (): CookieOptions => ({
  httpOnly: true,
  secure: production(),
  sameSite: 'strict',
  path: '/',
});

// Cookies are opt-in. Other clients must send a Bearer token, including legacy API pages.
export function browserRequest(req: Request) {
  if (req.get('X-Gora-Client') !== 'web') return false;
  if (!webOrigins().includes(req.get('Origin') || ''))
    throw new ForbiddenException('INVALID_ORIGIN');
  return true;
}
export function credentials(req: Request) {
  if (!browserRequest(req)) return req.headers.authorization;
  const name = cookieName() + '=';
  const raw = req.headers.cookie
    ?.split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(name));
  return raw ? 'Bearer ' + raw.slice(name.length) : undefined;
}
export function issueCookie(res: Response, token: string, expires: Date) {
  res.cookie(cookieName(), token, { ...options(), expires });
}
export function clearCookie(res: Response) {
  res.clearCookie(cookieName(), options());
}

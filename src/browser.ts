import { isUUID } from 'class-validator';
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
  const token = readCookie(req, cookieName());
  return token ? 'Bearer ' + token : undefined;
}
function readCookie(req: Request, key: string) {
  const name = key + '=';
  const raw = req.headers.cookie
    ?.split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(name));
  return raw?.slice(name.length);
}

export function existingChoiceBrowser(req: Request) {
  const id = readCookie(req, cookieName() + '-choices');
  return id && isUUID(id, '4') ? id.toLowerCase() : undefined;
}

// The persisted client UUID also makes simultaneous first votes and network retries idempotent.
export function choiceBrowser(req: Request, res: Response, fallback: string) {
  if (!browserRequest(req)) return fallback;
  const name = cookieName() + '-choices';
  const current = existingChoiceBrowser(req);
  if (current) return current;
  res.cookie(name, fallback, { ...options(), maxAge: 365 * 86400000 });
  return fallback;
}
export function issueCookie(res: Response, token: string, expires: Date) {
  res.cookie(cookieName(), token, { ...options(), expires });
}
export function clearCookie(res: Response) {
  res.clearCookie(cookieName(), options());
}

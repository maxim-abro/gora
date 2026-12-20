import { isUUID } from 'class-validator';
import { ForbiddenException } from '@nestjs/common';
import type { IncomingMessage } from 'node:http';
import type { CookieOptions, Request, Response } from 'express';
import { origin, required } from './config';

export const webOrigins = () => required('WEB_ORIGINS').split(',').map(origin);
const production = () => process.env.NODE_ENV === 'production';
export const cookieName = () => (production() ? '__Host-gora' : 'gora-dev');
export const options = (): CookieOptions => ({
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
  return sessionCookie(req);
}
export function sessionCookie(req: IncomingMessage) {
  const token = readCookie(req, cookieName());
  return token ? 'Bearer ' + token : undefined;
}
export function readCookie(req: IncomingMessage, key: string) {
  const name = key + '=';
  const raw = req.headers.cookie
    ?.split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(name));
  return raw?.slice(name.length);
}

export function existingGameBrowser(req: Request) {
  const id = readCookie(req, cookieName() + '-choices');
  return id && isUUID(id, '4') ? id.toLowerCase() : undefined;
}

// Keep the original choices cookie name so returning guests retain their game identity.
export function gameBrowser(req: Request, res: Response, fallback: string) {
  if (!browserRequest(req)) return fallback;
  const name = cookieName() + '-choices';
  const current = existingGameBrowser(req);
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

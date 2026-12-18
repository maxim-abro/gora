import { UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { gameBrowser, credentials } from './browser';
import { digest } from './security';

export type GamePlayer = { browser: Buffer; userId: string | null };

export async function gamePlayer(
  auth: AuthService,
  req: Request,
  res: Response,
  browserId: string,
): Promise<GamePlayer> {
  const header = credentials(req);
  let userId: string | null = null;
  if (header) {
    try {
      userId = (await auth.session(header)).user.id;
    } catch (e) {
      if (!(e instanceof UnauthorizedException)) throw e;
    }
  }
  return { userId, browser: digest(gameBrowser(req, res, browserId).toLowerCase()) };
}

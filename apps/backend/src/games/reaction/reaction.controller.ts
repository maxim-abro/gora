import { Body, Controller, Get, HttpCode, Post, Query, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsInt, IsUUID, Max, Min } from 'class-validator';
import type { Request, Response } from 'express';
import { randomInt } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import { AccessLevel } from '../../auth/access';
import { AuthService } from '../../auth/auth.service';
import { gamePlayer } from '../game-player';
import { ReactionService } from './reaction.service';

class PlayerDto {
  @IsUUID('4') browserId!: string;
}
class FinishDto extends PlayerDto {
  @IsUUID('4') attemptId!: string;
  @IsInt() @Min(1) @Max(10000) ms!: number;
}

@Controller('reaction')
@AccessLevel('public')
export class ReactionController {
  constructor(
    private readonly game: ReactionService,
    private readonly auth: AuthService,
  ) {}

  @Get('leaderboard')
  leaderboard(@Query('include') include?: string) {
    return this.game.standings(undefined, include === 'average');
  }

  @Post('stats')
  @HttpCode(200)
  async stats(
    @Body() dto: PlayerDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Query('include') include?: string,
  ) {
    const player = await gamePlayer(this.auth, req, res, dto.browserId);
    return this.game.standings(player, include === 'average');
  }

  @Post('start')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  async start(
    @Body() dto: PlayerDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const player = await gamePlayer(this.auth, req, res, dto.browserId);
    // Wait here with no open transaction. The browser starts its timer on the first dark frame.
    await wait(randomInt(650, 3101));
    if (res.destroyed) return;
    return this.game.signal(player);
  }

  @Post('finish')
  @HttpCode(200)
  async finish(
    @Body() dto: FinishDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Query('include') include?: string,
  ) {
    const player = await gamePlayer(this.auth, req, res, dto.browserId);
    return this.game.finish(player, dto.attemptId, dto.ms, include === 'average');
  }
}

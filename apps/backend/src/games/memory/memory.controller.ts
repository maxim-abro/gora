import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsInt, IsUUID, Max, Min } from 'class-validator';
import type { Request, Response } from 'express';
import { AccessLevel } from '../../auth/access';
import { AuthService } from '../../auth/auth.service';
import { gamePlayer } from '../game-player';
import { MemoryService, CARD_COUNT } from './memory.service';

class PlayerDto {
  @IsUUID('4') browserId!: string;
}
class FirstCardDto extends PlayerDto {
  @IsInt() @Min(0) @Max(CARD_COUNT - 1) index!: number;
}
class FlipDto extends FirstCardDto {
  @IsUUID('4') attemptId!: string;
  @IsInt() @Min(2) @Max(2147483647) flip!: number;
}

@Controller('memory')
@AccessLevel('public')
export class MemoryController {
  constructor(
    private readonly game: MemoryService,
    private readonly auth: AuthService,
  ) {}

  @Get('leaderboard')
  leaderboard() {
    return this.game.standings();
  }

  @Post('stats')
  @HttpCode(200)
  async stats(
    @Body() dto: PlayerDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.game.standings(await gamePlayer(this.auth, req, res, dto.browserId));
  }

  @Post('start')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  async start(
    @Body() dto: FirstCardDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.game.start(await gamePlayer(this.auth, req, res, dto.browserId), dto.index);
  }

  @Post('reveal')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 360 } })
  async reveal(
    @Body() dto: FlipDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.game.reveal(
      await gamePlayer(this.auth, req, res, dto.browserId),
      dto.attemptId,
      dto.flip,
      dto.index,
    );
  }
}

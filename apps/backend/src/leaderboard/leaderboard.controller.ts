import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { isUUID } from 'class-validator';
import { AccessLevel } from '../auth/access';
import { Db } from '../database/db';
import { xpBoard } from './summary';
import { playerStats, publicPlayer } from '../progress/player-stats';

@Controller('progress')
@AccessLevel('public')
export class LeaderboardController {
  constructor(private readonly db: Db) {}

  @Get('leaderboard')
  async top() {
    return xpBoard(this.db.pool);
  }

  @Get('players/:publicId')
  async player(@Param('publicId') publicId: string) {
    if (!isUUID(publicId, '4')) throw new NotFoundException();
    const [row] = await playerStats(this.db.pool, { publicId });
    if (!row?.profile) throw new NotFoundException();
    return publicPlayer(row);
  }
}

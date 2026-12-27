import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { LeaderboardController } from './leaderboard.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [LeaderboardController],
})
export class LeaderboardModule {}

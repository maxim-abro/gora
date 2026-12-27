import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ProgressController } from './progress.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [ProgressController],
})
export class ProgressModule {}

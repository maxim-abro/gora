import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AiJobsController } from './jobs.controller';
import { AiWorker } from './worker';
import { AiService } from './ai.service';

@Module({
  imports: [DatabaseModule],
  controllers: [AiJobsController],
  providers: [AiService, AiWorker],
  exports: [AiService],
})
export class AiModule {}

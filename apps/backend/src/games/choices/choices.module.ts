import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../../auth/auth.module';
import { AiModule } from '../../ai/ai.module';
import { ChoicesController } from './choices.controller';
import { QuestionsController, AdminQuestionsController, QuestionsService } from './questions.controller';
import { ChoicesService } from './choices.service';

@Module({
  imports: [DatabaseModule, AuthModule, AiModule],
  controllers: [ChoicesController, QuestionsController, AdminQuestionsController],
  providers: [QuestionsService, ChoicesService],
})
export class ChoicesModule {}

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../../auth/auth.module';
import { ReactionController } from './reaction.controller';
import { ReactionService } from './reaction.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ReactionController],
  providers: [ReactionService],
})
export class ReactionModule {}

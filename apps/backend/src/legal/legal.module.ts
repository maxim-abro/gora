import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { LegalController } from './legal.controller';
import { AdminLegalController } from './admin-legal.controller';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [LegalController, AdminLegalController],
})
export class LegalModule {}

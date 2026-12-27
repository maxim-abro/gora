import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthController } from './auth.controller';
import { PagesController } from './pages.controller';
import { AuthService } from './auth.service';
import { Mailer } from './mail';

@Module({
  imports: [DatabaseModule],
  controllers: [AuthController, PagesController],
  providers: [AuthService, Mailer],
  exports: [AuthService],
})
export class AuthModule {}

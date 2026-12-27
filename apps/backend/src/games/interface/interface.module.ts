import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../../auth/auth.module';
import { AiModule } from '../../ai/ai.module';
import { InterfaceController } from './interface.controller';
import { AdminInterfaceController } from './admin-interface.controller';

@Module({
  imports: [DatabaseModule, AuthModule, AiModule],
  controllers: [InterfaceController, AdminInterfaceController],
})
export class InterfaceModule {}

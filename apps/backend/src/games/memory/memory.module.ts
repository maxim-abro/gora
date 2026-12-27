import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../../auth/auth.module';
import { MemoryController } from './memory.controller';
import { MemoryService } from './memory.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [MemoryController],
  providers: [MemoryService],
})
export class MemoryModule {}

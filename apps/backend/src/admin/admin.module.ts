import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AdminController } from './admin.controller';
import { TasksController } from './tasks.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [AdminController, TasksController],
})
export class AdminModule {}

import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { ShopController } from './shop.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [ShopController],
})
export class ShopModule {}

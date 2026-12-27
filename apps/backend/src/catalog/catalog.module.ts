import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { GameCatalogController, GameSearchController } from './game-catalog.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [GameCatalogController, GameSearchController],
})
export class CatalogModule {}

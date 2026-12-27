import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import type { CatalogGame, GameDetails } from '@gora/shared';
import { AccessLevel } from '../auth/access';
import { Db } from '../database/db';
import { adminFields, listGames, suggestGames } from './game-search';
import { indexGames, normalize } from './game-terms';

class GameQuery {
  @IsString() @MaxLength(100) q = '';
}
class ListQuery extends GameQuery {
  @IsIn(['all', 'visible', 'hidden']) state: 'all' | 'visible' | 'hidden' = 'all';
  @Type(() => Number) @IsInt() @Min(1) @Max(100000) page = 1;
}
class GameId {
  @Type(() => Number) @IsInt() @Min(1) @Max(2147483647) id!: number;
}
class CreateGame implements GameDetails {
  @IsString() @Length(1, 180) title!: string;
  @ValidateIf((_, v) => v !== null) @IsString() @Length(1, 180) titleRu!: string | null;
  @ValidateIf((_, v) => v !== null) @IsInt() @Min(1940) @Max(2100) year!: number | null;
  @ValidateIf((_, v) => v !== null) @IsInt() @Min(1) @Max(2147483647) igdbId!: number | null;
  @IsBoolean() visible!: boolean;
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Length(2, 80, { each: true })
  aliases!: string[];
}
class UpdateGame extends CreateGame {
  @IsInt() @Min(1) @Max(2147483646) revision!: number;
}

function clean(s: string) {
  if (/\p{Cc}/u.test(s) || !normalize(s)) throw new BadRequestException('INVALID_TITLE');
  return s.trim().replace(/\s+/gu, ' ');
}

@AccessLevel('public')
@Controller('games')
export class GameSearchController {
  constructor(private readonly db: Db) {}
  @Get('search')
  async search(@Query() query: GameQuery) {
    return { items: await suggestGames(this.db.pool, query.q) };
  }
}

@AccessLevel('admin')
@Controller('admin/games')
export class GameCatalogController {
  constructor(private readonly db: Db) {}

  @Get()
  list(@Query() query: ListQuery) {
    return listGames(this.db.pool, query.q, query.state, query.page);
  }

  @Post()
  add(@Body() data: CreateGame) {
    return this.save(data);
  }

  @Patch(':id')
  update(@Param() params: GameId, @Body() data: UpdateGame) {
    return this.save(data, { id: params.id, revision: data.revision });
  }

  private async save(data: CreateGame, edit?: { id: number; revision: number }) {
    const title = clean(data.title);
    const ru = data.titleRu === null ? null : clean(data.titleRu);
    const aliases = data.aliases.map(clean);
    const keys = aliases.map(normalize);
    if (
      new Set(keys).size !== keys.length ||
      keys.some((k) => k.length < 2) ||
      ![title, ru ?? '', ...aliases].some((t) => normalize(t).length >= 2)
    )
      throw new BadRequestException('INVALID_ALIASES');
    const values = [title, ru, data.year, aliases, data.visible, data.igdbId];
    try {
      return await this.db.tx(async (c) => {
        const {
          rows: [game],
        } = edit
          ? await c.query<CatalogGame>(
              `UPDATE game_catalog SET title=$1,title_ru=$2,
            release_year=$3,aliases=$4,visible=$5,igdb_id=$6,revision=revision+1
            WHERE id=$7 AND revision=$8 RETURNING ${adminFields}`,
              [...values, edit.id, edit.revision],
            )
          : await c.query<CatalogGame>(
              `INSERT INTO game_catalog
            (title,title_ru,release_year,aliases,visible,igdb_id)
            VALUES ($1,$2,$3,$4,$5,$6) RETURNING ${adminFields}`,
              values,
            );
        if (edit) {
          if (!game) {
            const exists = await c.query('SELECT 1 FROM game_catalog WHERE id=$1', [edit.id]);
            if (exists.rowCount) throw new ConflictException('STALE_GAME');
            throw new NotFoundException();
          }
          await c.query('DELETE FROM game_terms WHERE game_id=$1', [edit.id]);
        }
        await indexGames(c, [game]);
        return game;
      });
    } catch (e) {
      const error = e as { code?: string; constraint?: string };
      if (error.code === '23505')
        throw new ConflictException(
          error.constraint === 'game_catalog_igdb_id_key' ? 'DUPLICATE_IGDB' : 'DUPLICATE_GAME',
        );
      throw e;
    }
  }
}

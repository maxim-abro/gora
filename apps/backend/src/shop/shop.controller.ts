import { Query, Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import type { CraftItems, SellDuplicates, SellStack } from '@gora/shared';
import { AccessLevel, Current } from '../auth/access';
import type { Session } from '../auth/auth.service';
import { Db } from '../database/db';
import {
  stacked,
  catalog,
  chances,
  craft,
  inventory,
  slots,
  themes,
  type PackRequest,
} from './shop';

import { frameLevels } from '../progress/progress';

class LevelFrameDto {
  @IsIn(frameLevels) frameLevel!: number;
  @IsBoolean() equipped!: boolean;
}

class OpenDto implements PackRequest {
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(5)
  free?: number;
  // Retired single-series packs are accepted only for retries of paid orders.
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(['frost', 'neon', 'sun', 'racing'])
  theme?: PackRequest['theme'];
  @ValidateIf((_, value) => value !== undefined)
  @IsIn([1, 5])
  count?: 1 | 5;
  @IsUUID('4') order!: string;
  @IsInt() @Min(0) price!: number;
  @IsInt() @Min(0) opened!: number;
}

class CraftDto implements CraftItems {
  @Matches(/^[0-9a-f]{64}$/) revision!: string;
  @IsArray()
  @ArrayMinSize(craft.count)
  @ArrayMaxSize(craft.count)
  @ArrayUnique()
  @IsUUID('4', { each: true })
  ingredients!: string[];
}

class EquipDto {
  @IsUUID('4') id!: string;
  @IsBoolean() equipped!: boolean;
}

class SellDuplicatesDto implements SellDuplicates {
  @Matches(/^[0-9a-f]{64}$/) quote!: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(themes.length * slots.length * Object.keys(chances).length)
  @ArrayUnique()
  @IsUUID('4', { each: true })
  keep!: string[];
}

class SellStackDto implements SellStack {
  @Matches(/^[0-9a-f]{64}$/) quote!: string;
  @IsUUID('4') keepId!: string;
}

@AccessLevel('account')
@Controller('progress')
export class ShopController {
  constructor(private readonly db: Db) {}

  @AccessLevel('public')
  @Get('shop')
  catalog() {
    return catalog(this.db.pool);
  }

  @Get('inventory')
  items(@Current() session: Session, @Query('view') view?: string) {
    return this.db.tx((c) => inventory(c, session)).then((data) => stacked(data, view));
  }

  @Post('shop/open')
  @HttpCode(200)
  // Only slow bursts. Let the next request through as soon as the oldest hit expires.
  @Throttle({ default: { ttl: 5000, limit: 8, blockDuration: 0 } })
  open(@Current() session: Session, @Body() order: OpenDto, @Query('view') view?: string) {
    return this.db.tx((c) => inventory(c, session, order)).then((data) => stacked(data, view));
  }

  @Post('inventory/craft')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  craft(@Current() session: Session, @Body() dto: CraftDto) {
    return this.db.tx((c) => inventory(c, session, dto));
  }

  @Post('inventory/level-frame')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 45 } })
  levelFrame(
    @Current() session: Session,
    @Body() dto: LevelFrameDto,
    @Query('view') view?: string,
  ) {
    return this.db.tx((c) => inventory(c, session, dto)).then((data) => stacked(data, view));
  }

  @Post('inventory/equip')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 45 } })
  equip(@Current() session: Session, @Body() dto: EquipDto, @Query('view') view?: string) {
    return this.db.tx((c) => inventory(c, session, dto)).then((data) => stacked(data, view));
  }

  @Post('inventory/sell-duplicates')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 20 } })
  sell(@Current() session: Session, @Body() dto: SellDuplicatesDto, @Query('view') view?: string) {
    return this.db.tx((c) => inventory(c, session, dto)).then((data) => stacked(data, view));
  }

  @Post('inventory/sell-stack')
  @HttpCode(200)
  @Throttle({ default: { ttl: 60000, limit: 45 } })
  sellStack(@Current() session: Session, @Body() dto: SellStackDto, @Query('view') view?: string) {
    return this.db.tx((c) => inventory(c, session, dto)).then((data) => stacked(data, view));
  }
}

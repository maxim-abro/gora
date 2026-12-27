import { Body, Controller, ForbiddenException, Get, HttpCode, Post, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsIn } from 'class-validator';
import type { Request } from 'express';
import type { ClientFault } from '@gora/shared';
import { AccessLevel } from '../auth/access';
import { browserRequest } from '../auth/browser';
import { analyticsAllowed, decision } from '../legal/legal';
import { Db } from '../database/db';
import { Metrics } from './metrics';

class FaultDto implements ClientFault {
  @IsIn(['vue', 'runtime', 'promise']) kind!: ClientFault['kind'];
  @IsIn(['games', 'inventory', 'site']) area!: ClientFault['area'];
}

@Controller()
export class MonitoringController {
  constructor(
    private readonly db: Db,
    private readonly metrics: Metrics,
  ) {}

  @Get('admin/metrics')
  @AccessLevel('admin')
  report() {
    return this.metrics.report(this.db.pool);
  }

  @Post('analytics/fault')
  @HttpCode(204)
  @AccessLevel('public')
  @Throttle({ default: { limit: 12, ttl: 60000 } })
  async reportFault(@Req() req: Request, @Body() fault: FaultDto) {
    if (!browserRequest(req) || !(await analyticsAllowed(this.db.pool, decision(req))))
      throw new ForbiddenException();
    this.metrics.fault(fault);
  }
}

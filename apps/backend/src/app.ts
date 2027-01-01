import { FranchiseController } from './franchises/public.controller';
import { EditorialController } from './franchises/admin.controller';
import { History, apiVersion } from './operations/history';
import { Availability } from './operations/availability';
import { Cleanup } from './operations/cleanup';
import { OperationsController } from './operations/operations.controller';
import 'reflect-metadata';
import {
  Controller,
  Get,
  Header,
  Module,
  ValidationPipe,
  ServiceUnavailableException,
} from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { Request, Response, NextFunction } from 'express';
import { Metrics } from './monitoring/metrics';
import { MonitoringController } from './monitoring/monitoring.controller';
import helmet from 'helmet';
import { NotificationSocket } from './notifications/notification-socket';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { LegalModule } from './legal/legal.module';
import { CatalogModule } from './catalog/catalog.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ProgressModule } from './progress/progress.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { ShopModule } from './shop/shop.module';
import { ChoicesModule } from './games/choices/choices.module';
import { ReactionModule } from './games/reaction/reaction.module';
import { MemoryModule } from './games/memory/memory.module';
import { InterfaceModule } from './games/interface/interface.module';
import { AccessLevel, AccessGuard } from './auth/access';
import { Db } from './database/db';
import { webOrigins } from './auth/browser';

@Controller()
@AccessLevel('public')
class HealthController {
  constructor(private readonly db: Db) {}
  @Get('health')
  @Header('X-Gora-Version', apiVersion)
  async health() {
    try {
      await this.db.pool.query('SELECT 1 FROM users LIMIT 0');
      return { status: 'ok' };
    } catch {
      throw new ServiceUnavailableException();
    }
  }
  @Get()
  index() {
    return { service: 'GORA API', health: '/health' };
  }
}

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    DatabaseModule,
    AuthModule,
    AdminModule,
    AnalyticsModule,
    LegalModule,
    CatalogModule,
    NotificationsModule,
    ProgressModule,
    LeaderboardModule,
    ShopModule,
    ChoicesModule,
    ReactionModule,
    MemoryModule,
    InterfaceModule,
  ],
  controllers: [
    HealthController,
    MonitoringController,
    OperationsController,
    FranchiseController,
    EditorialController,
  ],
  providers: [
    Metrics,
    History,
    Availability,
    Cleanup,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AccessGuard },
  ],
})
export class AppModule {}

export async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    logger: ['error', 'warn', 'log'],
  });
  const metrics = app.get(Metrics);
  const history = app.get(History);
  metrics.onFailure = (label) => history.error('api', apiVersion, label, 'SQL');
  metrics.observe(app.get(Db).pool);
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = performance.now();
    res.once('finish', () => {
      // Express route patterns contain placeholders, never actual account IDs.
      const pattern = req.route?.path;
      if (
        res.statusCode >= 500 &&
        res.getHeader('X-Gora-Maintenance') !== '1' &&
        typeof pattern === 'string' &&
        req.route?.path &&
        pattern.startsWith('/')
      )
        history.error('api', apiVersion, pattern, String(res.statusCode));
      metrics.http.add(
        typeof pattern === 'string' ? pattern : 'other',
        performance.now() - start,
        res.statusCode >= 500,
      );
    });
    next();
  });
  app.set('trust proxy', 'loopback');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'none'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'"],
          connectSrc: ["'self'"],
          frameAncestors: ["'none'"],
          formAction: ["'none'"],
          baseUri: ["'none'"],
        },
      },
    }),
  );
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.enableCors({
    origin: webOrigins(),
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Authorization', 'Content-Type', 'X-Gora-Client'],
    exposedHeaders: ['Retry-After'],
  });
  app.useBodyParser('json', { limit: '12kb' });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      validationError: { target: false, value: false },
      disableErrorMessages: true,
    }),
  );
  app.get(NotificationSocket).attach(app.getHttpServer());
  return app;
}

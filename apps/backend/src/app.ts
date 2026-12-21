import 'reflect-metadata';
import {
  Controller,
  Get,
  Module,
  ValidationPipe,
  ServiceUnavailableException,
} from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import { AuthController } from './auth.controller';
import {
  QuestionsService,
  QuestionsController,
  AdminQuestionsController,
} from './questions.controller';
import { NotificationSocket } from './notification-socket';
import { ShopController } from './shop.controller';
import { ProgressController } from './progress.controller';
import { MemoryController } from './memory.controller';
import { TasksController } from './tasks.controller';
import { InterfaceController } from './interface.controller';
import { AdminInterfaceController } from './admin-interface.controller';
import { AiService } from './ai.service';
import { MemoryService } from './memory.service';
import { ReactionService } from './reaction.service';
import { ReactionController } from './reaction.controller';
import { ChoicesService } from './choices.service';
import { ChoicesController } from './choices.controller';
import { AnalyticsController } from './analytics.controller';
import { AdminController } from './admin.controller';
import { LegalController } from './legal.controller';
import { AdminLegalController } from './admin-legal.controller';
import { PagesController } from './pages.controller';
import { AuthService } from './auth.service';
import { AccessLevel, AccessGuard } from './access';
import { Db } from './db';
import { GameCatalogController, GameSearchController } from './game-catalog.controller';
import { Mailer } from './mail';
import { webOrigins } from './browser';

@Controller()
@AccessLevel('public')
class HealthController {
  constructor(private readonly db: Db) {}
  @Get('health')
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
  imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }])],
  controllers: [
    AuthController,
    LegalController,
    AdminLegalController,
    ChoicesController,
    ReactionController,
    MemoryController,
    TasksController,
    AdminInterfaceController,
    InterfaceController,
    ProgressController,
    ShopController,
    QuestionsController,
    AdminQuestionsController,
    AdminController,
    GameCatalogController,
    GameSearchController,
    AnalyticsController,
    HealthController,
    PagesController,
  ],
  providers: [
    Db,
    AiService,
    NotificationSocket,
    AuthService,
    ChoicesService,
    ReactionService,
    MemoryService,
    QuestionsService,
    Mailer,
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

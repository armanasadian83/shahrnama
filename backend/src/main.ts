import 'reflect-metadata';
import { Controller, Get, Module, ServiceUnavailableException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NextFunction, Request, Response } from 'express';
import { Database, DatabaseModule } from './database';
import { ListingsModule } from './listings';

@Controller('health')
class HealthController {
  constructor(private readonly db: Database) {}

  @Get()
  async check() {
    try {
      await this.db.query('SELECT 1');
    } catch {
      throw new ServiceUnavailableException('The database is unavailable.');
    }
    return { status: 'ok', database: 'up' };
  }
}

@Module({
  imports: [DatabaseModule, ListingsModule],
  controllers: [HealthController],
})
class AppModule {}

async function bootstrap() {
  const port = Number(process.env.PORT ?? 4195);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be a valid port number.');

  const app = await NestFactory.create(AppModule, { logger: ['log', 'error', 'warn'] });
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.header('sec-fetch-site') === 'cross-site') {
      res.status(403).json({ message: 'Cross-site changes are forbidden.' });
      return;
    }
    next();
  });
  await app.listen(port, process.env.HOST ?? '127.0.0.1');
}

bootstrap().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'API startup failed');
  process.exitCode = 1;
});

import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { APP_CONFIG } from './config/config.module';
import type { AppConfig } from './config/configuration';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  const config = app.get<AppConfig>(APP_CONFIG);

  app.use(cookieParser());

  // El cliente vive en otro origen y manda cookies de sesion: CORS debe
  // permitir credenciales y una lista explicita de origenes.
  app.enableCors({
    origin: config.corsOrigins,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  // Necesario detras de un proxy (nginx, Railway, Fly) para que request.ip
  // refleje al cliente real y no al balanceador.
  app.set('trust proxy', 1);

  await app.listen(config.port);

  const logger = new Logger('Bootstrap');
  logger.log(`API escuchando en http://localhost:${config.port}`);
  logger.log(
    config.google.enabled
      ? 'Google OAuth: configurado'
      : 'Google OAuth: sin credenciales (el boton se ocultara en el frontend)',
  );
}

void bootstrap();

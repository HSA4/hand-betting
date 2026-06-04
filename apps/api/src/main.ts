import { join } from 'path';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app/app.module';
import { PORT, SERVE_WEB, USE_MONGO, WEB_ROOT } from './app/config';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);

  // Allow the Angular dev server (and any origin in this assessment) to call us.
  app.enableCors();

  // Validate & strip request bodies against the DTOs automatically.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  // When a production web build exists, serve it from this same origin and let
  // the Angular router handle deep links (SPA fallback for non-/api GETs).
  if (SERVE_WEB) {
    app.useStaticAssets(WEB_ROOT);
    app
      .getHttpAdapter()
      .getInstance()
      .get(/^\/(?!api\/).*/, (_req: unknown, res: { sendFile: (p: string) => void }) =>
        res.sendFile(join(WEB_ROOT, 'index.html'))
      );
  }

  await app.listen(PORT);
  Logger.log(`🚀 API running at http://localhost:${PORT}/${globalPrefix}`);
  if (SERVE_WEB) {
    Logger.log(`🌐 Web app served at http://localhost:${PORT}`);
  }
  Logger.log(`🗄️  Leaderboard store: ${USE_MONGO ? 'MongoDB' : 'in-memory (set MONGODB_URI to persist)'}`);
}

bootstrap();

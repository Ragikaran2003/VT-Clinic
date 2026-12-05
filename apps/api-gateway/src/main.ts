import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { loadConfig } from '@vt-clinic/lib-config';
import { VtExceptionFilter } from '@vt-clinic/lib-exceptions';
import { createServiceLogger } from '@vt-clinic/lib-logger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = createServiceLogger('api-gateway');
  const config = loadConfig();

  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.setGlobalPrefix('api/v1', { exclude: ['health'] });
  app.useGlobalFilters(new VtExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('VT Clinic API')
    .setDescription('Sri Lanka Multi-Clinic Healthcare Marketplace API (v1)')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(config.apiGatewayPort);
  logger.log(`VT Clinic API Gateway listening on http://localhost:${config.apiGatewayPort}/api/v1`);
  logger.log(`Swagger OpenAPI Docs at http://localhost:${config.apiGatewayPort}/api/docs`);
}

bootstrap();

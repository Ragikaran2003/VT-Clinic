import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { loadConfig } from '@vt-clinic/lib-config';
import { VtExceptionFilter } from '@vt-clinic/lib-exceptions';
import { createServiceLogger } from '@vt-clinic/lib-logger';
import { VT_QUEUES } from '@vt-clinic/lib-messaging';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = createServiceLogger('notification-service');
  const config = loadConfig();
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new VtExceptionFilter());

  if (process.env.ENABLE_RMQ === 'true') {
    app.connectMicroservice<MicroserviceOptions>({
      transport: Transport.RMQ,
      options: {
        urls: [config.rabbitmqUrl],
        queue: VT_QUEUES.NOTIFICATION,
        queueOptions: { durable: true },
      },
    });
    await app.startAllMicroservices();
  }

  const port = Number(process.env.NOTIFICATION_SERVICE_PORT ?? 3009);
  await app.listen(port);
  logger.log('Notification Service running on port ' + port);
}

bootstrap();

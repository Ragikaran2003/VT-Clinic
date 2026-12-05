import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { loadConfig } from '@vt-clinic/lib-config';
import { VtExceptionFilter } from '@vt-clinic/lib-exceptions';
import { createServiceLogger } from '@vt-clinic/lib-logger';
import { VT_QUEUES } from '@vt-clinic/lib-messaging';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = createServiceLogger('doctor-service');
  const config = loadConfig();
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new VtExceptionFilter());

  if (process.env.ENABLE_RMQ === 'true') {
    app.connectMicroservice<MicroserviceOptions>({
      transport: Transport.RMQ,
      options: {
        urls: [config.rabbitmqUrl],
        queue: VT_QUEUES.DOCTOR,
        queueOptions: { durable: true },
      },
    });
    await app.startAllMicroservices();
  }

  const port = Number(process.env.DOCTOR_SERVICE_PORT ?? 3004);
  await app.listen(port);
  logger.log('Doctor Service running on port ' + port);
}

bootstrap();

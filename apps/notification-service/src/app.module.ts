import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class NotificationServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('notification-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'notification-service',
      domain: 'Notification',
      routes: ["send","read","device-token"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [NotificationServiceController],
})
export class AppModule {}

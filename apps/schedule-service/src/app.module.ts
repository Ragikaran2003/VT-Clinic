import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class ScheduleServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('schedule-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'schedule-service',
      domain: 'Schedule',
      routes: ["schedules","leaves","availability","hold"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [ScheduleServiceController],
})
export class AppModule {}

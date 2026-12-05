import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class AppointmentServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('appointment-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'appointment-service',
      domain: 'Appointment',
      routes: ["create","accept","reject","cancel","reschedule","complete"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [AppointmentServiceController],
})
export class AppModule {}

import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class DoctorServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('doctor-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'doctor-service',
      domain: 'Doctor',
      routes: ["register","profile","documents","verification-status"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [DoctorServiceController],
})
export class AppModule {}

import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class PatientServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('patient-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'patient-service',
      domain: 'Patient',
      routes: ["profile","appointments","favorites","family"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [PatientServiceController],
})
export class AppModule {}

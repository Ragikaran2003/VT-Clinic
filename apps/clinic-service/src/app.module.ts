import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class ClinicServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('clinic-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'clinic-service',
      domain: 'Clinic',
      routes: ["branches","doctors","staff","verification"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [ClinicServiceController],
})
export class AppModule {}

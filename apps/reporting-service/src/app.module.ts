import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class ReportingServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('reporting-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'reporting-service',
      domain: 'Reporting',
      routes: ["platform-summary","clinic-analytics","revenue"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [ReportingServiceController],
})
export class AppModule {}

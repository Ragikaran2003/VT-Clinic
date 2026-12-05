import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class VerificationServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('verification-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'verification-service',
      domain: 'Verification',
      routes: ["generate","validate","check-in"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [VerificationServiceController],
})
export class AppModule {}

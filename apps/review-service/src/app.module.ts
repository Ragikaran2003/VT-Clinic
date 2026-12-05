import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class ReviewServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('review-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'review-service',
      domain: 'Review',
      routes: ["create","moderate","list"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [ReviewServiceController],
})
export class AppModule {}

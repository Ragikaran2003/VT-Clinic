import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class UserServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('user-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'user-service',
      domain: 'User',
      routes: ["profile","preferences","status"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [UserServiceController],
})
export class AppModule {}

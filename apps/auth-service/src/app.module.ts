import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class AuthServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('auth-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'auth-service',
      domain: 'Auth',
      routes: ["register","login","verify-otp","refresh","logout"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [AuthServiceController],
})
export class AppModule {}

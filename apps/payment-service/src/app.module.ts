import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { okResponse } from '@vt-clinic/lib-common';
import { buildHealthPayload } from '@vt-clinic/lib-observability';

@Controller()
class PaymentServiceController {
  @Get('health')
  health() {
    return buildHealthPayload('payment-service');
  }

  @Get('capabilities')
  capabilities() {
    return okResponse({
      service: 'payment-service',
      domain: 'Payment',
      routes: ["initiate","webhook","clinic-collect","refund"],
    });
  }
}

@Module({
  imports: [DatabaseModule],
  controllers: [PaymentServiceController],
})
export class AppModule {}

import { Controller, Get, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from '@vt-clinic/lib-database';
import { buildHealthPayload } from '@vt-clinic/lib-observability';
import { AuthController } from './modules/auth.controller';
import { DoctorsClinicsController } from './modules/doctors-clinics.controller';
import { PaymentsVerificationController } from './modules/payments-verification.controller';
import { SchedulesAppointmentsController } from './modules/schedules-appointments.controller';

@Controller('health')
class HealthController {
  @Get()
  check() {
    return buildHealthPayload('api-gateway');
  }
}

@Module({
  imports: [
    DatabaseModule,
    JwtModule.register({ global: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
  ],
  controllers: [
    HealthController,
    AuthController,
    DoctorsClinicsController,
    SchedulesAppointmentsController,
    PaymentsVerificationController,
  ],
})
export class AppModule {}

import { Controller, Get } from '@nestjs/common';

export function buildHealthPayload(service: string) {
  return {
    service,
    status: 'ok',
    timestamp: new Date().toISOString(),
    timezone: 'Asia/Colombo',
  };
}

@Controller('health')
export class BaseHealthController {
  @Get()
  check() {
    return buildHealthPayload(process.env.SERVICE_NAME ?? 'vt-clinic-service');
  }
}

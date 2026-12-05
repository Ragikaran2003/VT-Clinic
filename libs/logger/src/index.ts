import { Logger } from '@nestjs/common';

export function createServiceLogger(serviceName: string): Logger {
  return new Logger(`VT:${serviceName}`);
}

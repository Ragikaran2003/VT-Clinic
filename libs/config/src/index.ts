export interface VtClinicConfig {
  nodeEnv: string;
  apiGatewayPort: number;
  databaseUrl: string;
  redisUrl: string;
  rabbitmqUrl: string;
  jwtAccessSecret: string;
  jwtRefreshSecret: string;
  jwtAccessExpiresIn: string;
  jwtRefreshExpiresIn: string;
  qrSigningSecret: string;
  paymentProvider: string;
  paymentWebhookSecret: string;
}

export function loadConfig(): VtClinicConfig {
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    apiGatewayPort: Number(process.env.API_GATEWAY_PORT ?? 3000),
    databaseUrl: process.env.DATABASE_URL ?? 'postgresql://vtclinic:vtclinic_dev_pass@localhost:5432/vt_clinic?schema=public',
    redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
    rabbitmqUrl: process.env.RABBITMQ_URL ?? 'amqp://vtclinic:vtclinic_dev_pass@localhost:5672',
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET ?? 'vt-clinic-dev-access-secret',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET ?? 'vt-clinic-dev-refresh-secret',
    jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
    qrSigningSecret: process.env.QR_SIGNING_SECRET ?? 'vt-clinic-dev-qr-secret',
    paymentProvider: process.env.PAYMENT_PROVIDER ?? 'payhere',
    paymentWebhookSecret: process.env.PAYMENT_WEBHOOK_SECRET ?? 'vt-clinic-dev-webhook-secret',
  };
}

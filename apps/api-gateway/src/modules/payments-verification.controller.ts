import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  Param,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AppointmentStatus, PaymentMethod, PaymentStatus } from '@prisma/client';
import * as crypto from 'crypto';
import { AuthenticatedUser, CurrentUser, Roles, RolesGuard } from '@vt-clinic/lib-auth';
import { DEFAULT_CURRENCY, okResponse, RoleName } from '@vt-clinic/lib-common';
import { loadConfig } from '@vt-clinic/lib-config';
import { PrismaService } from '@vt-clinic/lib-database';
import { VT_EVENTS } from '@vt-clinic/lib-messaging';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@ApiTags('Payments & QR Verification')
@Controller()
export class PaymentsVerificationController {
  private readonly config = loadConfig();

  constructor(private readonly prisma: PrismaService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('payments/initiate')
  async initiateOnlinePayment(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { appointmentId: string; provider?: string },
  ) {
    const appointment = await this.prisma.appointment.findUniqueOrThrow({
      where: { id: body.appointmentId },
    });
    const ref = `PAY-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const payment = await this.prisma.payment.create({
      data: {
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        amount: appointment.consultationFee,
        currency: DEFAULT_CURRENCY,
        paymentMethod: PaymentMethod.ONLINE,
        paymentProvider: body.provider ?? this.config.paymentProvider,
        transactionReference: ref,
        paymentStatus: PaymentStatus.PENDING,
      },
    });

    return okResponse({
      paymentId: payment.id,
      transactionReference: ref,
      amount: payment.amount,
      currency: payment.currency,
      provider: payment.paymentProvider,
      checkoutUrl: `https://sandbox.payhere.lk/pay/checkout?order_id=${ref}`,
      initiatedBy: user.sub,
    });
  }

  @Post('payments/webhook/:provider')
  async handleGatewayWebhook(
    @Param('provider') provider: string,
    @Headers('x-vt-signature') signature: string | undefined,
    @Body() body: { transactionReference: string; providerReference: string; status: 'PAID' | 'FAILED' },
  ) {
    const expected = crypto
      .createHmac('sha256', this.config.paymentWebhookSecret)
      .update(`${body.transactionReference}:${body.providerReference}:${body.status}`)
      .digest('hex');

    if (signature && signature !== expected) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    // Idempotent check
    const existingTx = await this.prisma.paymentTransaction.findUnique({
      where: { providerReference: body.providerReference },
    });
    if (existingTx) {
      return okResponse({ idempotent: true }, 'Webhook already processed');
    }

    const payment = await this.prisma.payment.findUniqueOrThrow({
      where: { transactionReference: body.transactionReference },
    });

    const nextStatus = body.status === 'PAID' ? PaymentStatus.PAID : PaymentStatus.FAILED;

    await this.prisma.$transaction([
      this.prisma.payment.update({
        where: { id: payment.id },
        data: { paymentStatus: nextStatus, paidAt: nextStatus === PaymentStatus.PAID ? new Date() : null },
      }),
      this.prisma.appointment.update({
        where: { id: payment.appointmentId },
        data: { paymentStatus: nextStatus },
      }),
      this.prisma.paymentTransaction.create({
        data: {
          paymentId: payment.id,
          providerReference: body.providerReference,
          transactionType: 'CHARGE',
          amount: payment.amount,
          status: nextStatus,
          responseReference: provider,
        },
      }),
      this.prisma.outboxEvent.create({
        data: {
          eventType: nextStatus === PaymentStatus.PAID ? VT_EVENTS.PAYMENT_COMPLETED : VT_EVENTS.PAYMENT_FAILED,
          aggregateType: 'Payment',
          aggregateId: payment.id,
          payload: { paymentId: payment.id, appointmentId: payment.appointmentId, status: nextStatus },
        },
      }),
    ]);

    return okResponse({ processed: true, status: nextStatus });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.RECEPTIONIST, RoleName.CLINIC_ADMIN)
  @Post('payments/clinic/collect')
  async collectClinicPayment(@Body() body: { appointmentId: string }) {
    const appointment = await this.prisma.appointment.findUniqueOrThrow({
      where: { id: body.appointmentId },
    });
    const ref = `CLINIC-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const [payment] = await this.prisma.$transaction([
      this.prisma.payment.create({
        data: {
          appointmentId: appointment.id,
          patientId: appointment.patientId,
          amount: appointment.consultationFee,
          currency: DEFAULT_CURRENCY,
          paymentMethod: PaymentMethod.PAY_AT_CLINIC,
          transactionReference: ref,
          paymentStatus: PaymentStatus.PAID,
          paidAt: new Date(),
        },
      }),
      this.prisma.appointment.update({
        where: { id: appointment.id },
        data: { paymentStatus: PaymentStatus.PAID },
      }),
    ]);

    return okResponse(payment, 'Pay-at-clinic payment recorded');
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('verification/generate')
  async generateQrToken(@Body() body: { appointmentId: string }) {
    const appointment = await this.prisma.appointment.findUniqueOrThrow({
      where: { id: body.appointmentId },
    });
    if (appointment.appointmentStatus !== AppointmentStatus.CONFIRMED) {
      throw new BadRequestException('QR pass is only available for confirmed appointments');
    }

    // Opaque signed token — exposes zero medical information
    const rawToken = `VTQR.${appointment.bookingReference}.${crypto.randomBytes(16).toString('hex')}`;
    const tokenHash = crypto
      .createHmac('sha256', this.config.qrSigningSecret)
      .update(rawToken)
      .digest('hex');

    const expiresAt = new Date(appointment.endDatetime.getTime() + 2 * 60 * 60 * 1000);

    await this.prisma.appointmentVerification.create({
      data: {
        appointmentId: appointment.id,
        tokenHash,
        expiresAt,
      },
    });

    return okResponse({ qrToken: rawToken, bookingReference: appointment.bookingReference, expiresAt });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.RECEPTIONIST, RoleName.CLINIC_ADMIN)
  @Post('verification/check-in')
  async verifyAndCheckIn(
    @CurrentUser() staff: AuthenticatedUser,
    @Body() body: { qrToken?: string; bookingReference?: string },
  ) {
    let appointmentId: string | null = null;

    if (body.qrToken) {
      const tokenHash = crypto
        .createHmac('sha256', this.config.qrSigningSecret)
        .update(body.qrToken)
        .digest('hex');

      const record = await this.prisma.appointmentVerification.findUnique({ where: { tokenHash } });
      if (!record || record.expiresAt < new Date()) {
        throw new BadRequestException('Invalid or expired QR verification token');
      }
      appointmentId = record.appointmentId;
      await this.prisma.appointmentVerification.update({
        where: { id: record.id },
        data: { verifiedAt: new Date(), verifiedBy: staff.sub },
      });
    } else if (body.bookingReference) {
      const found = await this.prisma.appointment.findUnique({
        where: { bookingReference: body.bookingReference },
      });
      if (!found) throw new BadRequestException('Booking reference not found');
      appointmentId = found.id;
    } else {
      throw new BadRequestException('Provide either qrToken or bookingReference');
    }

    const updated = await this.prisma.appointment.update({
      where: { id: appointmentId },
      data: {
        appointmentStatus: AppointmentStatus.CHECKED_IN,
        statusHistory: {
          create: {
            previousStatus: AppointmentStatus.CONFIRMED,
            newStatus: AppointmentStatus.CHECKED_IN,
            changedBy: staff.sub,
            reason: 'Verified at clinic reception',
          },
        },
      },
    });

    return okResponse(updated, 'Patient checked in successfully');
  }
}

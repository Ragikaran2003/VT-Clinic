import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AppointmentStatus, BookingMode, PaymentMethod, SlotStatus } from '@prisma/client';
import { AuthenticatedUser, CurrentUser } from '@vt-clinic/lib-auth';
import { generateBookingReference, okResponse } from '@vt-clinic/lib-common';
import { PrismaService } from '@vt-clinic/lib-database';
import { VT_EVENTS } from '@vt-clinic/lib-messaging';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@ApiTags('Schedules & Appointments')
@Controller()
export class SchedulesAppointmentsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('availability')
  async getAvailability(
    @Query('doctorId') doctorId: string,
    @Query('branchId') branchId: string,
    @Query('date') date?: string,
  ) {
    const startOfDay = date ? new Date(`${date}T00:00:00.000Z`) : new Date();
    const endOfDay = date
      ? new Date(`${date}T23:59:59.999Z`)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Release expired holds lazily
    await this.prisma.appointmentSlot.updateMany({
      where: { status: SlotStatus.HELD, holdExpiresAt: { lt: new Date() } },
      data: { status: SlotStatus.AVAILABLE, heldByUserId: null, holdExpiresAt: null },
    });

    const slots = await this.prisma.appointmentSlot.findMany({
      where: {
        doctorId,
        clinicBranchId: branchId,
        startDatetime: { gte: startOfDay, lte: endOfDay },
      },
      orderBy: { startDatetime: 'asc' },
    });

    return okResponse(slots);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('availability/hold')
  async holdSlot(@CurrentUser() user: AuthenticatedUser, @Body() body: { slotId: string }) {
    const holdUntil = new Date(Date.now() + 5 * 60 * 1000);
    const updated = await this.prisma.appointmentSlot.updateMany({
      where: {
        id: body.slotId,
        OR: [{ status: SlotStatus.AVAILABLE }, { status: SlotStatus.HELD, holdExpiresAt: { lt: new Date() } }],
      },
      data: {
        status: SlotStatus.HELD,
        heldByUserId: user.sub,
        holdExpiresAt: holdUntil,
      },
    });
    if (updated.count === 0) {
      throw new ConflictException('Selected slot is no longer available');
    }
    return okResponse({ slotId: body.slotId, holdExpiresAt: holdUntil }, 'Slot temporarily held for 5 minutes');
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('appointments')
  async createAppointment(
    @CurrentUser() user: AuthenticatedUser,
    @Body()
    body: {
      doctorId: string;
      clinicId: string;
      branchId: string;
      slotId: string;
      paymentMethod: PaymentMethod;
      notes?: string;
      idempotencyKey?: string;
    },
  ) {
    if (body.idempotencyKey) {
      const existing = await this.prisma.appointment.findUnique({
        where: { idempotencyKey: body.idempotencyKey },
      });
      if (existing) return okResponse(existing, 'Idempotent appointment returned');
    }

    const patient = await this.prisma.patient.findUnique({ where: { userId: user.sub } });
    if (!patient) throw new BadRequestException('Patient profile is required to book an appointment');

    // PostgreSQL transaction as the final authority for double-booking prevention
    const appointment = await this.prisma.$transaction(async (tx) => {
      const association = await tx.clinicDoctor.findUnique({
        where: {
          clinicId_branchId_doctorId: {
            clinicId: body.clinicId,
            branchId: body.branchId,
            doctorId: body.doctorId,
          },
        },
        include: { clinic: true, doctor: true },
      });

      if (
        !association ||
        association.associationStatus !== 'ACTIVE' ||
        association.clinic.verificationStatus !== 'VERIFIED' ||
        association.doctor.verificationStatus !== 'VERIFIED'
      ) {
        throw new BadRequestException('Doctor and clinic must be verified and actively associated');
      }

      // Atomic slot lock & transition to BOOKED
      const locked = await tx.appointmentSlot.updateMany({
        where: {
          id: body.slotId,
          doctorId: body.doctorId,
          clinicBranchId: body.branchId,
          OR: [
            { status: SlotStatus.AVAILABLE },
            { status: SlotStatus.HELD, heldByUserId: user.sub },
            { status: SlotStatus.HELD, holdExpiresAt: { lt: new Date() } },
          ],
        },
        data: { status: SlotStatus.BOOKED, heldByUserId: null, holdExpiresAt: null },
      });

      if (locked.count === 0) {
        throw new ConflictException('Double booking prevented: slot is already booked');
      }

      const slot = await tx.appointmentSlot.findUniqueOrThrow({ where: { id: body.slotId } });
      const initialStatus =
        association.bookingMode === BookingMode.INSTANT
          ? AppointmentStatus.CONFIRMED
          : AppointmentStatus.PENDING;

      const created = await tx.appointment.create({
        data: {
          bookingReference: generateBookingReference(),
          patientId: patient.id,
          doctorId: body.doctorId,
          clinicId: body.clinicId,
          branchId: body.branchId,
          slotId: slot.id,
          appointmentDate: slot.startDatetime,
          startDatetime: slot.startDatetime,
          endDatetime: slot.endDatetime,
          bookingMode: association.bookingMode,
          appointmentStatus: initialStatus,
          // Always calculate fee from trusted backend record, never client payload!
          consultationFee: association.consultationFee,
          paymentMethod: body.paymentMethod,
          notes: body.notes,
          idempotencyKey: body.idempotencyKey,
          statusHistory: {
            create: {
              newStatus: initialStatus,
              changedBy: user.sub,
              reason:
                initialStatus === AppointmentStatus.CONFIRMED
                  ? 'Instant booking confirmed'
                  : 'Booking request submitted for doctor approval',
            },
          },
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType:
            initialStatus === AppointmentStatus.CONFIRMED
              ? VT_EVENTS.APPOINTMENT_CONFIRMED
              : VT_EVENTS.APPOINTMENT_REQUESTED,
          aggregateType: 'Appointment',
          aggregateId: created.id,
          payload: {
            appointmentId: created.id,
            bookingReference: created.bookingReference,
            status: initialStatus,
          },
        },
      });

      return created;
    });

    return okResponse(appointment, 'Appointment created successfully');
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('appointments/:id/:action')
  async transitionAppointment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Param('action') action: 'accept' | 'reject' | 'cancel' | 'complete',
    @Body() body: { reason?: string },
  ) {
    const statusMap: Record<string, AppointmentStatus> = {
      accept: AppointmentStatus.CONFIRMED,
      reject: AppointmentStatus.REJECTED,
      cancel: AppointmentStatus.CANCELLED,
      complete: AppointmentStatus.COMPLETED,
    };

    const nextStatus = statusMap[action];
    if (!nextStatus) throw new BadRequestException('Unsupported appointment action');

    const updated = await this.prisma.$transaction(async (tx) => {
      const current = await tx.appointment.findUniqueOrThrow({ where: { id } });
      const result = await tx.appointment.update({
        where: { id },
        data: {
          appointmentStatus: nextStatus,
          statusHistory: {
            create: {
              previousStatus: current.appointmentStatus,
              newStatus: nextStatus,
              changedBy: user.sub,
              reason: body.reason ?? `Action: ${action}`,
            },
          },
        },
      });

      if (nextStatus === AppointmentStatus.REJECTED || nextStatus === AppointmentStatus.CANCELLED) {
        await tx.appointmentSlot.update({
          where: { id: current.slotId },
          data: { status: SlotStatus.AVAILABLE },
        });
      }

      return result;
    });

    return okResponse(updated, `Appointment ${action}ed`);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('appointments')
  async listAppointments(@Query('status') status?: AppointmentStatus) {
    const items = await this.prisma.appointment.findMany({
      where: status ? { appointmentStatus: status } : undefined,
      include: {
        patient: { include: { user: { select: { fullName: true, phone: true } } } },
        doctor: { include: { user: { select: { fullName: true } } } },
        clinic: { select: { name: true, city: true } },
        branch: { select: { branchName: true } },
      },
      orderBy: { startDatetime: 'desc' },
      take: 50,
    });
    return okResponse(items);
  }
}

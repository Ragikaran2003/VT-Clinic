import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BookingMode, VerificationStatus } from '@prisma/client';
import { AuthenticatedUser, CurrentUser, Roles, RolesGuard } from '@vt-clinic/lib-auth';
import { okResponse, RoleName } from '@vt-clinic/lib-common';
import { PrismaService } from '@vt-clinic/lib-database';
import { VT_EVENTS } from '@vt-clinic/lib-messaging';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@ApiTags('Search, Doctors & Clinics')
@Controller()
export class DoctorsClinicsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('specializations')
  async listSpecializations() {
    const items = await this.prisma.specialization.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    return okResponse(items);
  }

  @Get('search/doctors')
  async searchDoctors(
    @Query('q') q?: string,
    @Query('specialization') specialization?: string,
    @Query('district') district?: string,
    @Query('province') province?: string,
    @Query('language') language?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const take = Math.min(50, Math.max(1, Number(limit) || 10));
    const skip = (Math.max(1, Number(page) || 1) - 1) * take;

    const where = {
      verificationStatus: VerificationStatus.VERIFIED,
      ...(q
        ? {
            user: { fullName: { contains: q, mode: 'insensitive' as const } },
          }
        : {}),
      ...(specialization
        ? {
            specializations: {
              some: { specialization: { slug: specialization } },
            },
          }
        : {}),
      ...(language ? { languagesSpoken: { has: language } } : {}),
      clinicDoctors: {
        some: {
          associationStatus: 'ACTIVE' as const,
          clinic: {
            verificationStatus: VerificationStatus.VERIFIED,
            ...(district ? { district: { equals: district, mode: 'insensitive' as const } } : {}),
            ...(province ? { province: { equals: province, mode: 'insensitive' as const } } : {}),
          },
        },
      },
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.doctor.findMany({
        where,
        skip,
        take,
        include: {
          user: { select: { fullName: true, avatarUrl: true } },
          specializations: { include: { specialization: true } },
          clinicDoctors: {
            where: { associationStatus: 'ACTIVE' },
            include: { clinic: true, branch: true },
          },
        },
      }),
      this.prisma.doctor.count({ where }),
    ]);

    return okResponse(items, 'Doctors retrieved', { page: Number(page), limit: take, total });
  }

  @Get('search/clinics')
  async searchClinics(
    @Query('q') q?: string,
    @Query('district') district?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const take = Math.min(50, Math.max(1, Number(limit) || 10));
    const skip = (Math.max(1, Number(page) || 1) - 1) * take;
    const where = {
      verificationStatus: VerificationStatus.VERIFIED,
      ...(q ? { name: { contains: q, mode: 'insensitive' as const } } : {}),
      ...(district ? { district: { equals: district, mode: 'insensitive' as const } } : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.clinic.findMany({
        where,
        skip,
        take,
        include: { branches: true, _count: { select: { clinicDoctors: true } } },
      }),
      this.prisma.clinic.count({ where }),
    ]);

    return okResponse(items, 'Clinics retrieved', { page: Number(page), limit: take, total });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('doctors/register')
  async registerDoctor(
    @CurrentUser() user: AuthenticatedUser,
    @Body()
    body: {
      medicalRegistrationNumber: string;
      qualifications: string;
      experienceYears: number;
      consultationBio?: string;
      specializationIds: string[];
      languagesSpoken?: string[];
    },
  ) {
    const doctor = await this.prisma.$transaction(async (tx) => {
      const created = await tx.doctor.create({
        data: {
          userId: user.sub,
          medicalRegistrationNumber: body.medicalRegistrationNumber,
          qualifications: body.qualifications,
          experienceYears: body.experienceYears,
          consultationBio: body.consultationBio,
          languagesSpoken: body.languagesSpoken ?? ['en-LK'],
          verificationStatus: VerificationStatus.PENDING,
          specializations: {
            create: (body.specializationIds ?? []).map((specializationId) => ({ specializationId })),
          },
        },
      });
      await tx.outboxEvent.create({
        data: {
          eventType: VT_EVENTS.DOCTOR_REGISTERED,
          aggregateType: 'Doctor',
          aggregateId: created.id,
          payload: { doctorId: created.id, userId: user.sub },
        },
      });
      return created;
    });
    return okResponse(doctor, 'Doctor registration submitted for verification');
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.PLATFORM_ADMIN)
  @Put('admin/doctors/:id/verify')
  async verifyDoctor(
    @Param('id') doctorId: string,
    @Body() body: { status: VerificationStatus; reason?: string },
  ) {
    const updated = await this.prisma.doctor.update({
      where: { id: doctorId },
      data: {
        verificationStatus: body.status,
        verifiedAt: body.status === VerificationStatus.VERIFIED ? new Date() : null,
        rejectionReason: body.reason ?? null,
      },
    });
    return okResponse(updated, `Doctor verification updated to ${body.status}`);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('clinics')
  async registerClinic(
    @CurrentUser() user: AuthenticatedUser,
    @Body()
    body: {
      name: string;
      registrationNumber?: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      district: string;
      province: string;
    },
  ) {
    const clinic = await this.prisma.clinic.create({
      data: {
        ...body,
        ownerUserId: user.sub,
        verificationStatus: VerificationStatus.PENDING,
        branches: {
          create: {
            branchName: `${body.name} - Main Branch`,
            address: body.address,
            phone: body.phone,
          },
        },
      },
      include: { branches: true },
    });
    return okResponse(clinic, 'Clinic registered and pending verification');
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.CLINIC_ADMIN, RoleName.PLATFORM_ADMIN)
  @Post('clinics/:id/doctors')
  async associateDoctor(
    @Param('id') clinicId: string,
    @Body() body: { branchId: string; doctorId: string; consultationFee: number; bookingMode?: BookingMode },
  ) {
    const assoc = await this.prisma.clinicDoctor.create({
      data: {
        clinicId,
        branchId: body.branchId,
        doctorId: body.doctorId,
        consultationFee: body.consultationFee,
        bookingMode: body.bookingMode ?? BookingMode.INSTANT,
      },
    });
    return okResponse(assoc, 'Doctor associated with clinic branch');
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.CLINIC_ADMIN, RoleName.PLATFORM_ADMIN)
  @Delete('clinics/:id/doctors/:doctorId')
  async removeAssociation(@Param('id') clinicId: string, @Param('doctorId') doctorId: string) {
    await this.prisma.clinicDoctor.deleteMany({ where: { clinicId, doctorId } });
    return okResponse({ removed: true }, 'Doctor association removed');
  }
}

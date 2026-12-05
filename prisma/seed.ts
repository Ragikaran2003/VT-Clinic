import { PrismaClient, BookingMode, VerificationStatus, UserStatus, SlotStatus, AppointmentStatus, PaymentMethod, PaymentStatus } from '@prisma/client';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

function simpleDevHash(password: string): string {
  // Seed helper (runtime auth uses argon2)
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function main() {
  console.log('Seeding VT Clinic Sri Lanka database...');

  const roleNames = [
    { name: 'PATIENT', description: 'General & specialist patients' },
    { name: 'DOCTOR', description: 'Registered Sri Lankan medical practitioners' },
    { name: 'CLINIC_ADMIN', description: 'Private clinic owner / manager' },
    { name: 'RECEPTIONIST', description: 'Clinic front-desk & QR check-in staff' },
    { name: 'PLATFORM_ADMIN', description: 'VT Clinic platform administrator' },
  ];

  const roles: Record<string, string> = {};
  for (const r of roleNames) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: {},
      create: r,
    });
    roles[r.name] = role.id;
  }

  const specList = [
    { name: 'Cardiology', slug: 'cardiology', description: 'Heart and cardiovascular care' },
    { name: 'Pediatrics', slug: 'pediatrics', description: 'Infant, child, and adolescent medicine' },
    { name: 'Dermatology', slug: 'dermatology', description: 'Skin, hair, and nail specialists' },
    { name: 'General Medicine', slug: 'general-medicine', description: 'Primary care physicians' },
    { name: 'Orthopedics', slug: 'orthopedics', description: 'Bone, joint, and musculoskeletal care' },
    { name: 'ENT Specialist', slug: 'ent', description: 'Ear, nose, and throat specialists' },
  ];

  const specs: Record<string, string> = {};
  for (const s of specList) {
    const spec = await prisma.specialization.upsert({
      where: { slug: s.slug },
      update: {},
      create: s,
    });
    specs[s.slug] = spec.id;
  }

  // Platform Admin
  const adminUser = await prisma.user.upsert({
    where: { phone: '+94770000001' },
    update: {},
    create: {
      fullName: 'Nimal Perera',
      email: 'admin@vtclinic.lk',
      phone: '+94770000001',
      passwordHash: simpleDevHash('Admin@1234'),
      status: UserStatus.ACTIVE,
      preferredLanguage: 'en-LK',
      roles: { create: [{ roleId: roles.PLATFORM_ADMIN }] },
    },
  });

  // Clinic Owner & Receptionist
  const clinicOwner = await prisma.user.upsert({
    where: { phone: '+94770000002' },
    update: {},
    create: {
      fullName: 'Dr. Kavitha Selvarajah',
      email: 'owner@jaffnamedical.lk',
      phone: '+94770000002',
      passwordHash: simpleDevHash('Clinic@1234'),
      status: UserStatus.ACTIVE,
      preferredLanguage: 'ta-LK',
      roles: { create: [{ roleId: roles.CLINIC_ADMIN }, { roleId: roles.RECEPTIONIST }] },
    },
  });

  // Verified Doctor
  const docUser = await prisma.user.upsert({
    where: { phone: '+94770000003' },
    update: {},
    create: {
      fullName: 'Dr. Aravindan Sivakumar',
      email: 'aravindan@vtclinic.lk',
      phone: '+94770000003',
      passwordHash: simpleDevHash('Doctor@1234'),
      status: UserStatus.ACTIVE,
      preferredLanguage: 'ta-LK',
      roles: { create: [{ roleId: roles.DOCTOR }] },
    },
  });

  const doctor = await prisma.doctor.upsert({
    where: { userId: docUser.id },
    update: {},
    create: {
      userId: docUser.id,
      medicalRegistrationNumber: 'SLMC-24819',
      qualifications: 'MBBS (Colombo), MD (Medicine), MRCP (UK)',
      experienceYears: 12,
      consultationBio: 'Senior Consultant Cardiologist practicing across Jaffna and Colombo.',
      languagesSpoken: ['en-LK', 'ta-LK', 'si-LK'],
      verificationStatus: VerificationStatus.VERIFIED,
      verifiedAt: new Date(),
      specializations: { create: [{ specializationId: specs.cardiology }] },
    },
  });

  // Patient
  const patientUser = await prisma.user.upsert({
    where: { phone: '+94770000004' },
    update: {},
    create: {
      fullName: 'Kasun Bandara',
      email: 'kasun@example.lk',
      phone: '+94770000004',
      passwordHash: simpleDevHash('Patient@1234'),
      status: UserStatus.ACTIVE,
      preferredLanguage: 'si-LK',
      roles: { create: [{ roleId: roles.PATIENT }] },
    },
  });

  const patient = await prisma.patient.upsert({
    where: { userId: patientUser.id },
    update: {},
    create: {
      userId: patientUser.id,
      gender: 'Male',
      address: '42 Hospital Road, Jaffna',
      emergencyContact: '+94779998877',
    },
  });

  // Verified Clinic + Branch
  const clinic = await prisma.clinic.upsert({
    where: { registrationNumber: 'PHSRC-JF-1042' },
    update: {},
    create: {
      name: 'Northern Care Specialist Clinic',
      registrationNumber: 'PHSRC-JF-1042',
      email: 'info@northerncare.lk',
      phone: '+94212224455',
      address: '118 Palaly Road, Jaffna',
      city: 'Jaffna',
      district: 'Jaffna',
      province: 'Northern',
      latitude: 9.6615,
      longitude: 80.0255,
      verificationStatus: VerificationStatus.VERIFIED,
      ownerUserId: clinicOwner.id,
    },
  });

  let branch = await prisma.clinicBranch.findFirst({ where: { clinicId: clinic.id } });
  if (!branch) {
    branch = await prisma.clinicBranch.create({
      data: {
        clinicId: clinic.id,
        branchName: 'Jaffna Main Branch',
        address: '118 Palaly Road, Jaffna',
        phone: '+94212224455',
        latitude: 9.6615,
        longitude: 80.0255,
      },
    });
  }

  await prisma.clinicDoctor.upsert({
    where: {
      clinicId_branchId_doctorId: {
        clinicId: clinic.id,
        branchId: branch.id,
        doctorId: doctor.id,
      },
    },
    update: {},
    create: {
      clinicId: clinic.id,
      branchId: branch.id,
      doctorId: doctor.id,
      consultationFee: 3500.0,
      bookingMode: BookingMode.INSTANT,
    },
  });

  // Create upcoming slots
  const baseDate = new Date();
  baseDate.setUTCDate(baseDate.getUTCDate() + 1);
  baseDate.setUTCHours(4, 0, 0, 0); // 09:30 Asia/Colombo

  const slotStart = new Date(baseDate);
  const slotEnd = new Date(baseDate.getTime() + 15 * 60000);

  const slot = await prisma.appointmentSlot.upsert({
    where: {
      doctorId_clinicBranchId_startDatetime: {
        doctorId: doctor.id,
        clinicBranchId: branch.id,
        startDatetime: slotStart,
      },
    },
    update: {},
    create: {
      doctorId: doctor.id,
      clinicBranchId: branch.id,
      startDatetime: slotStart,
      endDatetime: slotEnd,
      status: SlotStatus.BOOKED,
    },
  });

  await prisma.appointment.upsert({
    where: { bookingReference: 'VT-2026-0001' },
    update: {},
    create: {
      bookingReference: 'VT-2026-0001',
      patientId: patient.id,
      doctorId: doctor.id,
      clinicId: clinic.id,
      branchId: branch.id,
      slotId: slot.id,
      appointmentDate: slotStart,
      startDatetime: slotStart,
      endDatetime: slotEnd,
      bookingMode: BookingMode.INSTANT,
      appointmentStatus: AppointmentStatus.CONFIRMED,
      consultationFee: 3500.0,
      paymentMethod: PaymentMethod.PAY_AT_CLINIC,
      paymentStatus: PaymentStatus.UNPAID,
      notes: 'Follow-up ECG consultation',
      statusHistory: {
        create: {
          newStatus: AppointmentStatus.CONFIRMED,
          changedBy: patientUser.id,
          reason: 'Instant booking confirmed',
        },
      },
    },
  });

  console.log('Seed complete!', { admin: adminUser.email, clinic: clinic.name, doctor: docUser.fullName });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

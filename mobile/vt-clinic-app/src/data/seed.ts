/**
 * Sample data seed script.
 *
 * This is the ONLY file that contains sample / demo data. The app reads the
 * clinic, doctors, login accounts and appointments from here, so replacing
 * this file (or swapping it for API calls) changes the data without touching
 * any screen code.
 *
 * Appointments are generated relative to the current date and time so the
 * demo always looks realistic (past visits completed, current patient in
 * consultation, later slots still upcoming).
 */
import { AppImages } from '../assets/images';
import type { AuthUser, UserRole } from '../app/store/useAuthStore';
import type { Appointment, AppointmentStatus } from '../app/store/useClinicStore';
import type { ClinicInfo } from '../core/clinic';
import { isDoctorAvailableOn, sessionSlots, tokenForSlot, type Doctor } from '../core/scheduling';
import { addDays, nowMinutes, todayISO, toMinutes } from '../core/utils/format';

/* ------------------------------------------------------------------ */
/* Clinic                                                              */
/* ------------------------------------------------------------------ */

export const SEED_CLINIC: ClinicInfo = {
  name: 'VT Clinic',
  fullName: 'VT Specialist Medical Centre',
  tagline: 'Specialist care, close to home',
  registrationNo: 'PHSRC-JF-1042',
  address: '118 Palaly Road, Jaffna',
  city: 'Jaffna',
  province: 'Northern Province',
  phone: '+94 21 222 4567',
  phoneDial: '+94212224567',
  email: 'hello@vtclinic.lk',
  coordinates: { lat: 9.6847, lng: 80.0219 },
  rating: 4.8,
  reviewCount: 412,
  image: AppImages.heroClinic,
  hours: [
    { days: [1, 2, 3, 4, 5, 6], label: 'Mon – Sat', open: '07:30', close: '21:00' },
    { days: [0], label: 'Sunday', open: '08:00', close: '13:00' },
  ],
  payments: ['Cash', 'Card', 'Online (LKR)'],
  bookingPolicy: { maxAdvanceDays: 7, cancelBeforeHours: 2, arriveBeforeMinutes: 15 },
};

/* ------------------------------------------------------------------ */
/* Doctors                                                             */
/* ------------------------------------------------------------------ */

export const SEED_DOCTORS: Doctor[] = [
  {
    id: 'doc-aravindan',
    name: 'Dr. Aravindan Sivakumar',
    title: 'Consultant Cardiologist',
    specialty: 'Cardiology',
    slmcNo: 'SLMC 24819',
    qualifications: 'MBBS (Colombo), MD (Medicine), MRCP (UK)',
    experienceYears: 14,
    patientsTreated: 5200,
    rating: 4.9,
    reviewCount: 186,
    languages: ['English', 'Tamil', 'Sinhala'],
    feeLkr: 3500,
    bookingMode: 'INSTANT',
    room: 'Room 03 · Ground Floor',
    bio: 'Senior consultant cardiologist focused on preventive cardiology, ECG and echo diagnostics, hypertension and long-term heart-failure care.',
    avatar: AppImages.doctorAravindan,
    schedule: { days: [1, 2, 3, 4, 5, 6], start: '09:00', end: '13:00', slotMinutes: 15 },
    reviews: [
      { id: 'r1', author: 'Kasun B.', rating: 5, comment: 'Explained my ECG results calmly and clearly. Almost no waiting with the QR check-in.', date: '2 days ago' },
      { id: 'r2', author: 'Thushyanthy S.', rating: 5, comment: 'Spoke to us in Tamil and took time to answer every question.', date: '1 week ago' },
    ],
  },
  {
    id: 'doc-meera',
    name: 'Dr. Meera Subramaniam',
    title: 'Consultant Paediatrician',
    specialty: 'Paediatrics',
    slmcNo: 'SLMC 28904',
    qualifications: 'MBBS (Jaffna), DCH, MD (Paediatrics)',
    experienceYears: 10,
    patientsTreated: 3800,
    rating: 4.8,
    reviewCount: 142,
    languages: ['English', 'Tamil'],
    feeLkr: 2800,
    bookingMode: 'APPROVAL_REQUIRED',
    room: 'Room 05 · Ground Floor',
    bio: 'Paediatrician caring for newborns and children — vaccinations, growth and development checks, allergies and childhood asthma.',
    avatar: AppImages.doctorMeera,
    schedule: { days: [1, 2, 3, 4, 5, 6], start: '15:00', end: '19:00', slotMinutes: 20 },
    reviews: [
      { id: 'r3', author: 'Nadeesha F.', rating: 5, comment: 'So gentle with my daughter. Booking and check-in were very smooth.', date: '4 days ago' },
    ],
  },
  {
    id: 'doc-ruwan',
    name: 'Dr. Ruwan Wijesinghe',
    title: 'Consultant Dermatologist',
    specialty: 'Dermatology',
    slmcNo: 'SLMC 26110',
    qualifications: 'MBBS (Peradeniya), MD (Dermatology)',
    experienceYears: 11,
    patientsTreated: 4100,
    rating: 4.9,
    reviewCount: 119,
    languages: ['English', 'Sinhala'],
    feeLkr: 4000,
    bookingMode: 'INSTANT',
    room: 'Room 08 · First Floor',
    bio: 'Dermatologist treating eczema, acne, psoriasis, fungal and tropical skin conditions for adults and children.',
    avatar: AppImages.doctorRuwan,
    schedule: { days: [2, 4, 6], start: '16:00', end: '20:00', slotMinutes: 15 },
    reviews: [
      { id: 'r4', author: 'Dilani R.', rating: 5, comment: 'Accurate diagnosis on the first visit and a clear treatment plan.', date: '5 days ago' },
    ],
  },
  {
    id: 'doc-nirosha',
    name: 'Dr. Nirosha Kanagaratnam',
    title: 'Family Physician',
    specialty: 'General Medicine',
    slmcNo: 'SLMC 30215',
    qualifications: 'MBBS (Jaffna), MD (Family Medicine)',
    experienceYears: 8,
    patientsTreated: 6400,
    rating: 4.7,
    reviewCount: 203,
    languages: ['English', 'Tamil'],
    feeLkr: 2000,
    bookingMode: 'INSTANT',
    room: 'Room 01 · Ground Floor',
    bio: 'Family physician for everyday illness, fever, diabetes and blood-pressure follow-ups, medical checkups and referrals.',
    schedule: { days: [0, 1, 2, 3, 4, 5, 6], start: '08:00', end: '12:00', slotMinutes: 10 },
    reviews: [
      { id: 'r5', author: 'Sivaranjan P.', rating: 5, comment: 'Quick, friendly and thorough. Great for regular sugar checkups.', date: '3 days ago' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Login accounts (used when the API is unreachable)                   */
/* ------------------------------------------------------------------ */

export interface SeedAccount {
  label: string;
  description: string;
  login: string;
  password: string;
  user: AuthUser;
}

const account = (
  label: string,
  description: string,
  login: string,
  password: string,
  role: UserRole,
  fullName: string,
  extra: Partial<AuthUser> = {},
): SeedAccount => ({
  label,
  description,
  login,
  password,
  user: { id: `local-${role.toLowerCase()}`, fullName, phone: login, roles: [role], ...extra },
});

export const SEED_ACCOUNTS: SeedAccount[] = [
  account('Patient', 'Book visits & view passes', '+94770000004', 'Patient@1234', 'PATIENT', 'Kasun Bandara', { age: 34, gender: 'Male' }),
  account('Doctor', 'Queue, requests & schedule', '+94770000003', 'Doctor@1234', 'DOCTOR', 'Dr. Aravindan Sivakumar'),
  account('Reception', 'Check-in & payments', '+94770000002', 'Clinic@1234', 'RECEPTIONIST', 'Kavitha Selvarajah'),
  account('Admin', 'Clinic overview & reports', 'admin@vtclinic.lk', 'Admin@1234', 'CLINIC_ADMIN', 'Nimal Perera'),
];

/* ------------------------------------------------------------------ */
/* Appointments                                                        */
/* ------------------------------------------------------------------ */

const SEED_PATIENTS: Pick<Appointment, 'patientName' | 'patientPhone' | 'patientAge' | 'patientGender' | 'reason'>[] = [
  { patientName: 'Anusha Tharmalingam', patientPhone: '+94771234501', patientAge: 41, patientGender: 'Female', reason: 'Chest discomfort review' },
  { patientName: 'Mohamed Rizwan', patientPhone: '+94771234502', patientAge: 56, patientGender: 'Male', reason: 'Blood pressure follow-up' },
  { patientName: 'Shalini Perera', patientPhone: '+94771234503', patientAge: 29, patientGender: 'Female', reason: 'Fever and cough' },
  { patientName: 'Kumaran Yogarajah', patientPhone: '+94771234504', patientAge: 63, patientGender: 'Male', reason: 'Diabetes review' },
  { patientName: 'Priya Navaratnam', patientPhone: '+94771234505', patientAge: 7, patientGender: 'Female', reason: 'Vaccination' },
  { patientName: 'Dinesh Fernando', patientPhone: '+94771234506', patientAge: 38, patientGender: 'Male', reason: 'Skin rash' },
  { patientName: 'Lakshmi Raveendran', patientPhone: '+94771234507', patientAge: 47, patientGender: 'Female', reason: 'ECG report review' },
  { patientName: 'Tharsan Kugan', patientPhone: '+94771234508', patientAge: 4, patientGender: 'Male', reason: 'Recurring ear pain' },
];

export const SEED_REF_START = 1040;

export const buildSeedAppointments = (nextRef: () => string): Appointment[] => {
  const today = todayISO();
  const now = nowMinutes();
  const list: Appointment[] = [];

  const push = (doctor: Doctor, date: string, time: string, fields: Partial<Appointment>) => {
    const patient = SEED_PATIENTS[list.length % SEED_PATIENTS.length];
    list.push({
      id: `apt-${list.length + 1}`,
      ref: nextRef(),
      patientId: `seed-${list.length + 1}`,
      ...patient,
      doctorId: doctor.id,
      date,
      time,
      token: tokenForSlot(doctor, time),
      status: 'CONFIRMED',
      paymentMethod: 'PAY_AT_CLINIC',
      paymentStatus: 'UNPAID',
      feeLkr: doctor.feeLkr,
      ...fields,
    });
  };

  // Today's queue — 7 bookings spread across each doctor's session.
  SEED_DOCTORS.forEach((doctor) => {
    if (!isDoctorAvailableOn(doctor, today)) return;
    const slots = sessionSlots(doctor);
    const sessionOver = toMinutes(doctor.schedule.end) <= now;
    let consulting = false;

    [0, 1, 2, 3, 4, 5, 6].forEach((i) => {
      const time = slots[Math.round((i * (slots.length - 1)) / 6)];
      const start = toMinutes(time);
      let status: AppointmentStatus;
      if (sessionOver || start + doctor.schedule.slotMinutes * 2 < now) {
        status = i === 2 ? 'NO_SHOW' : 'COMPLETED';
      } else if (start <= now + 45) {
        status = consulting ? 'CHECKED_IN' : 'IN_CONSULTATION'; // one patient with the doctor at a time
        consulting = true;
      } else {
        status = doctor.bookingMode === 'APPROVAL_REQUIRED' && i >= 5 ? 'PENDING' : 'CONFIRMED';
      }
      const online = list.length % 3 === 0;
      push(doctor, today, time, {
        status,
        paymentMethod: online ? 'ONLINE' : 'PAY_AT_CLINIC',
        paymentStatus: status === 'COMPLETED' || online ? 'PAID' : 'UNPAID',
      });
    });
  });

  // Demo patient — one upcoming and one past visit.
  const patient = SEED_ACCOUNTS[0].user;
  const patientFields = {
    patientId: patient.id,
    patientName: patient.fullName,
    patientPhone: patient.phone,
    patientAge: patient.age,
    patientGender: patient.gender,
  };

  const cardiologist = SEED_DOCTORS[0];
  let upcoming = addDays(today, 1);
  while (!isDoctorAvailableOn(cardiologist, upcoming)) upcoming = addDays(upcoming, 1);
  push(cardiologist, upcoming, sessionSlots(cardiologist)[2], { ...patientFields, reason: 'Follow-up ECG review' });

  const gp = SEED_DOCTORS[3];
  push(gp, addDays(today, -12), sessionSlots(gp)[3], {
    ...patientFields,
    reason: 'Fever and body pain',
    status: 'COMPLETED',
    paymentMethod: 'ONLINE',
    paymentStatus: 'PAID',
  });

  return list;
};

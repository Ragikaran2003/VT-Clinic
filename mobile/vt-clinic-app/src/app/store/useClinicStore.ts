import { create } from 'zustand';
import { getDoctor } from '../../core/clinic';
import { tokenForSlot } from '../../core/scheduling';
import { toMinutes } from '../../core/utils/format';
import { buildSeedAppointments, SEED_REF_START } from '../../data/seed';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'IN_CONSULTATION'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export type PaymentMethod = 'PAY_AT_CLINIC' | 'ONLINE';
export type PaymentStatus = 'PAID' | 'UNPAID' | 'REFUNDED';

export interface Appointment {
  id: string;
  ref: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientAge?: number;
  patientGender?: 'Male' | 'Female';
  doctorId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  token: number;
  reason: string;
  status: AppointmentStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  feeLkr: number;
}

export type BookingInput = Pick<
  Appointment,
  'patientId' | 'patientName' | 'patientPhone' | 'patientAge' | 'patientGender' | 'doctorId' | 'date' | 'time' | 'reason' | 'paymentMethod'
>;

const ACTIVE: AppointmentStatus[] = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'IN_CONSULTATION'];
export const isActiveStatus = (s: AppointmentStatus) => ACTIVE.includes(s);

let refCounter = SEED_REF_START;
const nextRef = () => `VT-${++refCounter}`;

interface ClinicState {
  appointments: Appointment[];
  book: (input: BookingInput) => { ok: true; appointment: Appointment } | { ok: false; error: string };
  cancel: (id: string) => void;
  approve: (id: string) => void;
  checkIn: (id: string) => void;
  collectPayment: (id: string) => void;
  startConsultation: (id: string) => void;
  complete: (id: string) => void;
  markNoShow: (id: string) => void;
}

export const useClinicStore = create<ClinicState>((set, get) => {
  const patch = (id: string, changes: Partial<Appointment>) =>
    set((state) => ({ appointments: state.appointments.map((a) => (a.id === id ? { ...a, ...changes } : a)) }));

  return {
    appointments: buildSeedAppointments(nextRef),

    book: (input) => {
      const doctor = getDoctor(input.doctorId);
      if (!doctor) return { ok: false, error: 'Doctor not found.' };
      const taken = get().appointments.some(
        (a) => a.doctorId === input.doctorId && a.date === input.date && a.time === input.time && isActiveStatus(a.status),
      );
      if (taken) return { ok: false, error: 'This slot was just taken. Please choose another time.' };

      const appointment: Appointment = {
        ...input,
        id: `apt-${Date.now()}`,
        ref: nextRef(),
        token: tokenForSlot(doctor, input.time),
        reason: input.reason.trim() || 'General consultation',
        status: doctor.bookingMode === 'INSTANT' ? 'CONFIRMED' : 'PENDING',
        paymentStatus: input.paymentMethod === 'ONLINE' ? 'PAID' : 'UNPAID',
        feeLkr: doctor.feeLkr,
      };
      set((state) => ({ appointments: [...state.appointments, appointment] }));
      return { ok: true, appointment };
    },

    // Cancelling or declining refunds anything already paid.
    cancel: (id) => {
      const apt = get().appointments.find((a) => a.id === id);
      patch(id, { status: 'CANCELLED', paymentStatus: apt?.paymentStatus === 'PAID' ? 'REFUNDED' : apt?.paymentStatus });
    },
    approve: (id) => patch(id, { status: 'CONFIRMED' }),
    checkIn: (id) => patch(id, { status: 'CHECKED_IN' }),
    collectPayment: (id) => patch(id, { paymentStatus: 'PAID' }),
    startConsultation: (id) => patch(id, { status: 'IN_CONSULTATION' }),
    complete: (id) => patch(id, { status: 'COMPLETED' }),
    markNoShow: (id) => patch(id, { status: 'NO_SHOW' }),
  };
});

/* ---------- helpers ---------- */

export const sortByTime = (a: Appointment, b: Appointment) =>
  a.date === b.date ? toMinutes(a.time) - toMinutes(b.time) : a.date < b.date ? -1 : 1;

export const bookedTimesFor = (appointments: Appointment[], doctorId: string, date: string): string[] =>
  appointments.filter((a) => a.doctorId === doctorId && a.date === date && isActiveStatus(a.status)).map((a) => a.time);

/** Accepts "VT-1041", "1041" or the patient's mobile number. */
export const findBooking = (appointments: Appointment[], query: string): Appointment | undefined => {
  const q = query.trim().toUpperCase().replace(/\s+/g, '');
  if (!q) return undefined;
  return appointments.find((a) => a.ref === q || a.ref === `VT-${q}` || a.patientPhone === q);
};

/** "41 yrs · Female" — skips details that are unknown. */
export const patientMeta = (a: Appointment, ...extra: string[]) =>
  [a.patientAge !== undefined ? `${a.patientAge} yrs` : '', a.patientGender ?? '', ...extra].filter(Boolean).join(' · ');

import { type ImageSourcePropType } from 'react-native';
import { fromMinutes, nextDays, nowMinutes, todayISO, toMinutes, weekdayOf } from './utils/format';

export type BookingMode = 'INSTANT' | 'APPROVAL_REQUIRED';

export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialty: string;
  slmcNo: string;
  qualifications: string;
  experienceYears: number;
  patientsTreated: number;
  rating: number;
  reviewCount: number;
  languages: string[];
  feeLkr: number;
  bookingMode: BookingMode;
  room: string;
  bio: string;
  avatar?: ImageSourcePropType;
  schedule: {
    days: number[]; // 0 = Sunday … 6 = Saturday
    start: string; // HH:MM 24h
    end: string; // HH:MM 24h
    slotMinutes: number;
  };
  reviews: { id: string; author: string; rating: number; comment: string; date: string }[];
}

export const isDoctorAvailableOn = (doctor: Doctor, iso: string): boolean =>
  doctor.schedule.days.includes(weekdayOf(iso));

/** All slot start times (HH:MM) in a doctor's session. */
export const sessionSlots = (doctor: Doctor): string[] => {
  const { start, end, slotMinutes } = doctor.schedule;
  const out: string[] = [];
  for (let m = toMinutes(start); m + slotMinutes <= toMinutes(end); m += slotMinutes) out.push(fromMinutes(m));
  return out;
};

/** Token / queue number = the slot's position in the session. */
export const tokenForSlot = (doctor: Doctor, time: string): number => sessionSlots(doctor).indexOf(time) + 1;

export interface SlotState {
  time: string;
  available: boolean;
}

export const slotsForDate = (doctor: Doctor, iso: string, bookedTimes: string[]): SlotState[] => {
  if (!isDoctorAvailableOn(doctor, iso)) return [];
  const isToday = iso === todayISO();
  const now = nowMinutes();
  return sessionSlots(doctor).map((time) => ({
    time,
    available: !(isToday && toMinutes(time) <= now) && !bookedTimes.includes(time),
  }));
};

export const nextAvailableSlot = (
  doctor: Doctor,
  bookedFor: (iso: string) => string[],
  days = 7,
): { date: string; time: string } | null => {
  for (const iso of nextDays(days)) {
    const slot = slotsForDate(doctor, iso, bookedFor(iso)).find((s) => s.available);
    if (slot) return { date: iso, time: slot.time };
  }
  return null;
};

export const nextSessionDate = (doctor: Doctor, includeToday = false): string | undefined =>
  nextDays(8)
    .slice(includeToday ? 0 : 1)
    .find((d) => isDoctorAvailableOn(doctor, d));

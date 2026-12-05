import { type ImageSourcePropType } from 'react-native';
import { SEED_CLINIC, SEED_DOCTORS } from '../data/seed';
import { type Doctor } from './scheduling';
import { formatTime, nowMinutes, todayISO, toMinutes, weekdayOf } from './utils/format';

export interface OpeningHours {
  days: number[]; // 0 = Sunday … 6 = Saturday
  label: string;
  open: string; // HH:MM 24h
  close: string; // HH:MM 24h
}

export interface ClinicInfo {
  name: string;
  fullName: string;
  tagline: string;
  registrationNo: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  phoneDial: string;
  email: string;
  coordinates: { lat: number; lng: number };
  rating: number;
  reviewCount: number;
  image: ImageSourcePropType;
  hours: OpeningHours[];
  payments: string[];
  bookingPolicy: { maxAdvanceDays: number; cancelBeforeHours: number; arriveBeforeMinutes: number };
}

/** Data source for the clinic. Swap the seed for an API call here later. */
export const CLINIC: ClinicInfo = SEED_CLINIC;
export const DOCTORS: Doctor[] = SEED_DOCTORS;

export const SPECIALTIES = ['All', ...Array.from(new Set(DOCTORS.map((d) => d.specialty)))];

export const getDoctor = (id: string): Doctor | undefined => DOCTORS.find((d) => d.id === id);

export const todaysHours = (iso: string = todayISO()): OpeningHours | undefined =>
  CLINIC.hours.find((h) => h.days.includes(weekdayOf(iso)));

export const clinicOpenStatus = (): { isOpen: boolean; label: string } => {
  const hours = todaysHours();
  if (!hours) return { isOpen: false, label: 'Closed today' };
  const now = nowMinutes();
  if (now < toMinutes(hours.open)) return { isOpen: false, label: `Opens at ${formatTime(hours.open)}` };
  if (now >= toMinutes(hours.close)) return { isOpen: false, label: 'Closed for today' };
  return { isOpen: true, label: `Open · until ${formatTime(hours.close)}` };
};

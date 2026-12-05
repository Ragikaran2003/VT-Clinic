import { create } from 'zustand';
import { type MobileLocale } from '../../components';

export type UserRole = 'PLATFORM_ADMIN' | 'PATIENT' | 'DOCTOR' | 'CLINIC_ADMIN' | 'RECEPTIONIST';

export interface AuthUser {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  roles: UserRole[];
  age?: number;
  gender?: 'Male' | 'Female';
}

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  locale: MobileLocale;
  loginSuccess: (user: AuthUser, accessToken: string) => void;
  logout: () => void;
  setLocale: (locale: MobileLocale) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  locale: 'en-LK',
  loginSuccess: (user, accessToken) => set({ user, accessToken }),
  logout: () => set({ user: null, accessToken: null }),
  setLocale: (locale) => set({ locale }),
}));

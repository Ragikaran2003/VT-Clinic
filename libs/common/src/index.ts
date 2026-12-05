export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T | null;
  meta: Record<string, unknown> | null;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  error: {
    code: string;
    details: unknown[];
  };
}

export function okResponse<T>(
  data: T,
  message = 'Operation completed',
  meta: Record<string, unknown> | null = null,
): ApiResponse<T> {
  return { success: true, message, data, meta };
}

export enum RoleName {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR',
  CLINIC_ADMIN = 'CLINIC_ADMIN',
  RECEPTIONIST = 'RECEPTIONIST',
  PLATFORM_ADMIN = 'PLATFORM_ADMIN',
}

export const SRI_LANKA_TIMEZONE = 'Asia/Colombo';
export const DEFAULT_CURRENCY = 'LKR';
export const SUPPORTED_LANGUAGES = ['en-LK', 'ta-LK', 'si-LK'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export function normalizeSriLankaPhone(phone: string): string {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    return `+94${cleaned.slice(1)}`;
  }
  if (cleaned.startsWith('94') && cleaned.length === 11) {
    return `+${cleaned}`;
  }
  return cleaned;
}

export function generateBookingReference(): string {
  const year = new Date().getUTCFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `VT-${year}-${rand}`;
}

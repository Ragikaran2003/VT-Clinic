export interface VerificationQueueItem {
  id: string;
  entityType: 'DOCTOR' | 'CLINIC';
  name: string;
  subtitle: string;
  registrationId: string;
  location: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';
  documentsCount: number;
}

export interface PlatformAppointment {
  id: string;
  bookingRef: string;
  patientName: string;
  doctorName: string;
  clinicName: string;
  district: string;
  dateTime: string;
  fee: number;
  bookingMode: 'INSTANT' | 'APPROVAL_REQUIRED';
  status: string;
  paymentMethod: 'ONLINE' | 'PAY_AT_CLINIC';
  paymentStatus: string;
}

export const INITIAL_VERIFICATIONS: VerificationQueueItem[] = [
  {
    id: 'doc-1',
    entityType: 'DOCTOR',
    name: 'Dr. Tharindu Jayawardena',
    subtitle: 'MBBS (Peradeniya), MD • Pediatrics • 8 yrs exp',
    registrationId: 'SLMC-31044',
    location: 'Kandy, Central Province',
    status: 'PENDING',
    documentsCount: 4,
  },
  {
    id: 'cln-1',
    entityType: 'CLINIC',
    name: 'Lanka Wellness Medical Centre',
    subtitle: 'Multi-Specialty Private Clinic • 3 Branches',
    registrationId: 'PHSRC-CMB-8821',
    location: 'Colombo 07, Western Province',
    status: 'UNDER_REVIEW',
    documentsCount: 6,
  },
  {
    id: 'doc-2',
    entityType: 'DOCTOR',
    name: 'Dr. Fathima Rizna',
    subtitle: 'MBBS (Colombo), Dip. Dermatology • 6 yrs exp',
    registrationId: 'SLMC-29412',
    location: 'Galle, Southern Province',
    status: 'PENDING',
    documentsCount: 3,
  },
  {
    id: 'cln-2',
    entityType: 'CLINIC',
    name: 'Northern Care Specialist Clinic',
    subtitle: 'Cardiology & General Medicine',
    registrationId: 'PHSRC-JF-1042',
    location: 'Jaffna, Northern Province',
    status: 'VERIFIED',
    documentsCount: 5,
  },
];

export const PLATFORM_APPOINTMENTS: PlatformAppointment[] = [
  {
    id: 'apt-1',
    bookingRef: 'VT-2026-0001',
    patientName: 'Kasun Bandara',
    doctorName: 'Dr. Aravindan Sivakumar',
    clinicName: 'Northern Care Specialist Clinic',
    district: 'Jaffna',
    dateTime: '2026-12-06T04:00:00Z',
    fee: 3500,
    bookingMode: 'INSTANT',
    status: 'CONFIRMED',
    paymentMethod: 'PAY_AT_CLINIC',
    paymentStatus: 'UNPAID',
  },
  {
    id: 'apt-2',
    bookingRef: 'VT-2026-0002',
    patientName: 'Nadeesha Fernando',
    doctorName: 'Dr. Kavitha Selvarajah',
    clinicName: 'Colombo City Medical',
    district: 'Colombo',
    dateTime: '2026-12-06T05:30:00Z',
    fee: 4500,
    bookingMode: 'APPROVAL_REQUIRED',
    status: 'PENDING',
    paymentMethod: 'ONLINE',
    paymentStatus: 'PAID',
  },
  {
    id: 'apt-3',
    bookingRef: 'VT-2026-0003',
    patientName: 'Suresh Kumar',
    doctorName: 'Dr. Aravindan Sivakumar',
    clinicName: 'Northern Care Specialist Clinic',
    district: 'Jaffna',
    dateTime: '2026-12-06T06:15:00Z',
    fee: 3500,
    bookingMode: 'INSTANT',
    status: 'CHECKED_IN',
    paymentMethod: 'ONLINE',
    paymentStatus: 'PAID',
  },
  {
    id: 'apt-4',
    bookingRef: 'VT-2026-0004',
    patientName: 'Dilani Rajapaksha',
    doctorName: 'Dr. Ruwan Wijesinghe',
    clinicName: 'Kandy Heart Institute',
    district: 'Kandy',
    dateTime: '2026-12-05T09:00:00Z',
    fee: 5000,
    bookingMode: 'INSTANT',
    status: 'COMPLETED',
    paymentMethod: 'PAY_AT_CLINIC',
    paymentStatus: 'PAID',
  },
];

export const WEEKLY_BOOKINGS_DATA = [
  { label: 'Mon', value: 142 },
  { label: 'Tue', value: 186 },
  { label: 'Wed', value: 164 },
  { label: 'Thu', value: 210 },
  { label: 'Fri', value: 238 },
  { label: 'Sat', value: 295 },
  { label: 'Sun', value: 174 },
];

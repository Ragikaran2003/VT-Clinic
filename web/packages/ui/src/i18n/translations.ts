export type VtLocale = 'en-LK' | 'ta-LK' | 'si-LK';

export const VT_LOCALES: { code: VtLocale; label: string; nativeLabel: string }[] = [
  { code: 'en-LK', label: 'English', nativeLabel: 'English' },
  { code: 'ta-LK', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'si-LK', label: 'Sinhala', nativeLabel: 'සිංහල' },
];

export const VT_TRANSLATIONS: Record<VtLocale, Record<string, string>> = {
  'en-LK': {
    brandSubtitle: 'Sri Lanka Healthcare Network',
    dashboard: 'Dashboard',
    doctors: 'Doctors',
    clinics: 'Clinics',
    appointments: 'Appointments',
    payments: 'Payments',
    verifications: 'Verifications',
    checkIn: 'QR Check-In',
    schedules: 'Schedules',
    staff: 'Clinic Staff',
    reviews: 'Reviews',
    auditLogs: 'Audit Logs',
    searchPlaceholder: 'Search doctors, clinics, booking ID...',
    approve: 'Approve',
    reject: 'Reject',
    collectPayment: 'Collect Cash',
    verifyArrival: 'Verify & Check-In',
    noRecords: 'No records found',
  },
  'ta-LK': {
    brandSubtitle: 'இலங்கை மருத்துவ சேவை வலையமைப்பு',
    dashboard: 'முகப்பு',
    doctors: 'மருத்துவர்கள்',
    clinics: 'மருத்துவமனைகள்',
    appointments: 'முன்பதிவுகள்',
    payments: 'கட்டணங்கள்',
    verifications: 'சரிபார்ப்புகள்',
    checkIn: 'QR வருகை பதிவு',
    schedules: 'நேர அட்டவணை',
    staff: 'பணியாளர்கள்',
    reviews: 'மதிப்புரைகள்',
    auditLogs: 'தணிக்கை பதிவுகள்',
    searchPlaceholder: 'மருத்துவர், மருத்துவமனை, பதிவு எண் தேடுங்கள்...',
    approve: 'அனுமதி',
    reject: 'நிராகரி',
    collectPayment: 'பணம் பெறுக',
    verifyArrival: 'வருகையை உறுதிசெய்',
    noRecords: 'தகவல்கள் இல்லை',
  },
  'si-LK': {
    brandSubtitle: 'ශ්‍රී ලංකා සෞඛ්‍ය සේවා ජාලය',
    dashboard: 'ප්‍රධාන පුවරුව',
    doctors: 'වෛද්‍යවරු',
    clinics: 'සායන',
    appointments: 'හමුවීම්',
    payments: 'ගෙවීම්',
    verifications: 'සත්‍යාපන',
    checkIn: 'QR පැමිණීම',
    schedules: 'කාලසටහන්',
    staff: 'කාර්ය මණ්ඩලය',
    reviews: 'සමාලෝචන',
    auditLogs: 'විගණන සටහන්',
    searchPlaceholder: 'වෛද්‍යවරු, සායන, අංකය සොයන්න...',
    approve: 'අනුමත කරන්න',
    reject: 'ප්‍රතික්ෂේප කරන්න',
    collectPayment: 'මුදල් ලබාගන්න',
    verifyArrival: 'පැමිණීම තහවුරු කරන්න',
    noRecords: 'වාර්තා හමු නොවීය',
  },
};

export function t(locale: VtLocale, key: string): string {
  return VT_TRANSLATIONS[locale]?.[key] ?? VT_TRANSLATIONS['en-LK'][key] ?? key;
}

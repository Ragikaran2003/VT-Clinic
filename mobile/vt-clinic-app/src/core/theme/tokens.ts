import { type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  primary: '#0E7C86',
  primaryDark: '#0A5E66',
  primarySoft: '#E7F4F5',
  primaryBorder: '#BFE3E6',

  ink: '#0F172A',
  inkSecondary: '#334155',
  muted: '#64748B',
  subtle: '#94A3B8',

  background: '#F4F6F9',
  surface: '#FFFFFF',
  surfaceAlt: '#F8FAFC',
  border: '#E5E9F0',
  divider: '#EEF1F5',

  success: '#15803D',
  successSoft: '#EAF7EE',
  warning: '#B45309',
  warningSoft: '#FEF5E7',
  danger: '#DC2626',
  dangerSoft: '#FDEEEE',
  info: '#2563EB',
  infoSoft: '#EDF3FE',
  star: '#F59E0B',

  white: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.45)',
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 9999,
} as const;

export const shadows: Record<'card' | 'raised' | 'bar', ViewStyle> = {
  card: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  raised: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  bar: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -2 },
    elevation: 12,
  },
};

export const typography: Record<
  'display' | 'title' | 'heading' | 'subheading' | 'body' | 'bodyStrong' | 'label' | 'caption' | 'overline',
  TextStyle
> = {
  display: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.3 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '700', letterSpacing: -0.2 },
  subheading: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  bodyStrong: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
};

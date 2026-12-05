import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radii, shadows, spacing } from '../../core/theme/tokens';

export const Card: React.FC<{
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  padded?: boolean;
  variant?: 'elevated' | 'outlined' | 'flat';
  onPress?: () => void;
}> = ({ children, style, padded = true, variant = 'elevated', onPress }) => {
  const base = [
    styles.card,
    variant === 'elevated' && shadows.card,
    variant === 'flat' && styles.flat,
    padded && styles.padded,
    style,
  ];
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [...base, pressed && styles.pressed]}>
        {children}
      </Pressable>
    );
  }
  return <View style={base}>{children}</View>;
};

export type BadgeTone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const BADGE_TONES: Record<BadgeTone, { bg: string; fg: string }> = {
  primary: { bg: colors.primarySoft, fg: colors.primaryDark },
  success: { bg: colors.successSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  info: { bg: colors.infoSoft, fg: colors.info },
  neutral: { bg: '#EEF1F5', fg: colors.inkSecondary },
};

export const Badge: React.FC<{ label: string; tone?: BadgeTone; dot?: boolean; style?: ViewStyle }> = ({
  label,
  tone = 'neutral',
  dot = false,
  style,
}) => {
  const t = BADGE_TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }, style]}>
      {dot && <View style={[styles.badgeDot, { backgroundColor: t.fg }]} />}
      <Text style={[styles.badgeText, { color: t.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const Divider: React.FC<{ style?: ViewStyle; inset?: number }> = ({ style, inset = 0 }) => (
  <View style={[styles.divider, { marginLeft: inset }, style]} />
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  flat: { backgroundColor: colors.surfaceAlt },
  padded: { padding: spacing.lg },
  pressed: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radii.full,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.2 },
  divider: { height: StyleSheet.hairlineWidth * 2, backgroundColor: colors.divider },
});

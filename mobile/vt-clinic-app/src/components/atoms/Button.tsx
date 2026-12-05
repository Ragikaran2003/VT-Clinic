import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radii, spacing } from '../../core/theme/tokens';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'soft' | 'outline' | 'ghost' | 'success' | 'danger' | 'dangerSoft';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const PALETTE: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.primary, fg: colors.white },
  soft: { bg: colors.primarySoft, fg: colors.primaryDark },
  outline: { bg: colors.surface, fg: colors.ink, border: colors.border },
  ghost: { bg: 'transparent', fg: colors.primary },
  success: { bg: colors.success, fg: colors.white },
  danger: { bg: colors.danger, fg: colors.white },
  dangerSoft: { bg: colors.dangerSoft, fg: colors.danger },
};

const SIZES: Record<ButtonSize, { h: number; px: number; font: number; icon: number }> = {
  sm: { h: 36, px: spacing.md, font: 13, icon: 15 },
  md: { h: 46, px: spacing.lg, font: 14, icon: 17 },
  lg: { h: 52, px: spacing.xl, font: 15, icon: 18 },
};

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
}) => {
  const p = PALETTE[variant];
  const z = SIZES[size];
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive }}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: z.h,
          paddingHorizontal: z.px,
          backgroundColor: p.bg,
          borderColor: p.border ?? 'transparent',
          borderWidth: p.border ? 1 : 0,
          opacity: inactive ? 0.5 : pressed ? 0.85 : 1,
        },
        fullWidth && styles.full,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={p.fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Icon name={icon} size={z.icon} color={p.fg} />}
          <Text style={[styles.label, { color: p.fg, fontSize: z.font }]} numberOfLines={1}>
            {label}
          </Text>
          {iconRight && <Icon name={iconRight} size={z.icon} color={p.fg} />}
        </View>
      )}
    </Pressable>
  );
};

export const IconButton: React.FC<{
  icon: IconName;
  onPress: () => void;
  size?: number;
  color?: string;
  background?: string;
  badge?: boolean;
  accessibilityLabel: string;
  style?: ViewStyle;
}> = ({ icon, onPress, size = 40, color = colors.ink, background = colors.surfaceAlt, badge, accessibilityLabel, style }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    hitSlop={6}
    style={({ pressed }) => [
      styles.iconBtn,
      { width: size, height: size, borderRadius: size / 2, backgroundColor: background, opacity: pressed ? 0.7 : 1 },
      style,
    ]}
  >
    <Icon name={icon} size={size * 0.48} color={color} />
    {badge && <View style={styles.iconBadge} />}
  </Pressable>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  full: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { fontWeight: '700', letterSpacing: 0.1 },
  iconBtn: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  iconBadge: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
});

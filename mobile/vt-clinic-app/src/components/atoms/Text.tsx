import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors, typography } from '../../core/theme/tokens';

export type TextVariant = keyof typeof typography;
export type TextTone =
  | 'default'
  | 'secondary'
  | 'muted'
  | 'subtle'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'inverse';

const TONES: Record<TextTone, string> = {
  default: colors.ink,
  secondary: colors.inkSecondary,
  muted: colors.muted,
  subtle: colors.subtle,
  primary: colors.primary,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
  inverse: colors.white,
};

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
  align?: TextStyle['textAlign'];
  weight?: TextStyle['fontWeight'];
}

export const AppText: React.FC<AppTextProps> = ({
  variant = 'body',
  tone = 'default',
  align,
  weight,
  style,
  ...props
}) => (
  <Text
    {...props}
    style={[
      typography[variant],
      { color: TONES[tone] },
      align ? { textAlign: align } : null,
      weight ? { fontWeight: weight } : null,
      style,
    ]}
  />
);

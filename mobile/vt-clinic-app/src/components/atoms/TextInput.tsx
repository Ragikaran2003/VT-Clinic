import React, { useState } from 'react';
import { StyleSheet, TextInput as RNTextInput, View, type TextInputProps } from 'react-native';
import { colors, radii, spacing } from '../../core/theme/tokens';
import { Icon, type IconName } from './Icon';

export interface AppTextInputProps extends TextInputProps {
  hasError?: boolean;
  leftIcon?: IconName;
  right?: React.ReactNode;
}

export const TextInput: React.FC<AppTextInputProps> = ({ hasError, leftIcon, right, style, onFocus, onBlur, ...props }) => {
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={[
        styles.wrap,
        focused && styles.focused,
        hasError && styles.error,
        props.multiline && styles.multiline,
      ]}
    >
      {leftIcon && <Icon name={leftIcon} size={18} color={focused ? colors.primary : colors.subtle} />}
      <RNTextInput
        placeholderTextColor={colors.subtle}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[styles.input, props.multiline && styles.inputMultiline, style]}
        {...props}
      />
      {right}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  focused: { borderColor: colors.primary, backgroundColor: colors.surface },
  error: { borderColor: colors.danger },
  multiline: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  input: { flex: 1, fontSize: 14, color: colors.ink, paddingVertical: 10 },
  inputMultiline: { minHeight: 72, textAlignVertical: 'top', paddingVertical: 4 },
});

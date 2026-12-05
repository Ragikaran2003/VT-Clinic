import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAuthStore } from '../../app/store/useAuthStore';
import { AppText, AuthTemplate, Button, Card, FormField, Icon, IconBox, TextInput, type IconName } from '../../components';
import { apiClient } from '../../core/api/client';
import { CLINIC } from '../../core/clinic';
import { colors, radii, spacing } from '../../core/theme/tokens';
import { SEED_ACCOUNTS } from '../../data/seed';

const ROLE_ICONS: Record<string, IconName> = { Patient: 'user', Doctor: 'medical', Reception: 'qr', Admin: 'grid' };

export const LoginScreen: React.FC = () => {
  const loginSuccess = useAuthStore((s) => s.loginSuccess);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!login.trim() || !password) {
      setError('Enter your mobile number or email and password.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await apiClient.post('/auth/login', { phoneOrEmail: login.trim(), password, device: 'mobile' });
      const data = res.data?.data;
      if (data?.user && data?.accessToken) loginSuccess(data.user, data.accessToken);
      else setError('Unexpected response from server. Please try again.');
    } catch {
      // API unreachable: fall back to the sample accounts from the seed script.
      const match = SEED_ACCOUNTS.find((a) => a.login.toLowerCase() === login.trim().toLowerCase() && a.password === password);
      if (match) loginSuccess(match.user, 'offline-dev-token');
      else setError('Incorrect mobile number / email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthTemplate>
      <View style={styles.brand}>
        <View style={styles.logo}>
          <Icon name="plus" size={26} color={colors.white} />
        </View>
        <AppText variant="heading">{CLINIC.fullName}</AppText>
        <AppText variant="caption" tone="muted">{CLINIC.address}</AppText>
      </View>

      <View style={styles.titleBlock}>
        <AppText variant="display">Welcome back</AppText>
        <AppText variant="body" tone="muted">Sign in to continue.</AppText>
      </View>

      <View style={styles.form}>
        <FormField label="Mobile number or email">
          <TextInput
            value={login}
            onChangeText={(t) => {
              setLogin(t);
              setError(null);
            }}
            placeholder="+94 77 000 0000"
            leftIcon="phone"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="username"
          />
        </FormField>
        <FormField label="Password" error={error ?? undefined}>
          <TextInput
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              setError(null);
            }}
            placeholder="Enter your password"
            leftIcon="shield"
            secureTextEntry={!showPassword}
            textContentType="password"
            hasError={Boolean(error)}
            returnKeyType="go"
            onSubmitEditing={handleLogin}
            right={
              <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                <AppText variant="label" tone="primary">{showPassword ? 'Hide' : 'Show'}</AppText>
              </Pressable>
            }
          />
        </FormField>
        <Button label="Sign in" onPress={handleLogin} loading={loading} size="lg" fullWidth />
      </View>

      <Card style={styles.demoCard}>
        <AppText variant="overline" tone="muted">Sample accounts · tap to fill</AppText>
        {SEED_ACCOUNTS.map((acc, i) => {
          const active = login === acc.login;
          return (
            <Pressable
              key={acc.label}
              onPress={() => {
                setLogin(acc.login);
                setPassword(acc.password);
                setError(null);
              }}
              style={[styles.demoRow, i < SEED_ACCOUNTS.length - 1 && styles.demoDivider]}
            >
              <IconBox icon={ROLE_ICONS[acc.label] ?? 'user'} tone={active ? 'primary' : 'neutral'} size={36} />
              <View style={styles.flex1}>
                <AppText variant="bodyStrong" tone={active ? 'primary' : 'default'}>{acc.label}</AppText>
                <AppText variant="caption" tone="muted">{acc.description}</AppText>
              </View>
              {active && <Icon name="check" size={18} color={colors.primary} />}
            </Pressable>
          );
        })}
      </Card>
    </AuthTemplate>
  );
};

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  brand: { alignItems: 'center', gap: spacing.xs, paddingTop: spacing.xxl },
  logo: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  titleBlock: { gap: spacing.xs, marginTop: spacing.md },
  form: { gap: spacing.lg },
  demoCard: { gap: spacing.xs, paddingVertical: spacing.md },
  demoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  demoDivider: { borderBottomWidth: 1, borderBottomColor: colors.divider },
});

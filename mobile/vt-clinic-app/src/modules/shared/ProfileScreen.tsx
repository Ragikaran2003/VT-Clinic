import React from 'react';
import { Alert, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useAuthStore } from '../../app/store/useAuthStore';
import {
  AppText,
  Card,
  InfoRow,
  LanguageSwitcher,
  MenuRow,
  PageTitle,
  ProfileHeaderCard,
  type IconName,
} from '../../components';
import { CLINIC } from '../../core/clinic';
import { spacing } from '../../core/theme/tokens';
import { callClinic, emailClinic, openDirections } from './clinicActions';

export interface ProfileDetail {
  icon: IconName;
  label: string;
  value: string;
}

export const ProfileScreen: React.FC<{
  name: string;
  subtitle: string;
  badge: string;
  avatar?: ImageSourcePropType;
  detailsTitle: string;
  details: ProfileDetail[];
  children?: React.ReactNode;
}> = ({ name, subtitle, badge, avatar, detailsTitle, details, children }) => {
  const { locale, setLocale, logout } = useAuthStore();

  const confirmLogout = () =>
    Alert.alert('Log out', 'Are you sure you want to log out of VT Clinic?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);

  return (
    <>
      <PageTitle title="Profile" />
      <ProfileHeaderCard name={name} subtitle={subtitle} badge={badge} avatar={avatar} />

      <Section title={detailsTitle}>
        <Card style={styles.listCard}>
          {details.map((d, i) => (
            <InfoRow key={d.label} icon={d.icon} label={d.label} value={d.value} last={i === details.length - 1} />
          ))}
        </Card>
      </Section>

      {children}

      <Section title="Language">
        <LanguageSwitcher locale={locale} onChange={setLocale} />
      </Section>

      <Section title={CLINIC.fullName}>
        <Card style={styles.listCard}>
          <MenuRow icon="phone" title="Call clinic" subtitle={CLINIC.phone} tone="primary" onPress={callClinic} />
          <MenuRow icon="pin" title="Get directions" subtitle={CLINIC.address} tone="primary" onPress={openDirections} />
          <MenuRow icon="mail" title="Email" subtitle={CLINIC.email} tone="primary" onPress={emailClinic} last />
        </Card>
      </Section>

      <Card style={styles.listCard}>
        <MenuRow icon="logout" title="Log out" danger onPress={confirmLogout} last />
      </Card>

      <AppText variant="caption" tone="subtle" align="center">
        {CLINIC.name} · {CLINIC.registrationNo} · v1.0.0
      </AppText>
    </>
  );
};

export const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <View style={styles.section}>
    <AppText variant="overline" tone="muted">{title}</AppText>
    {children}
  </View>
);

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  listCard: { paddingVertical: spacing.xs },
});

import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from './app/store/useAuthStore';
import { AdminDashboardScreen } from './modules/admin/AdminDashboardScreen';
import { LoginScreen } from './modules/authentication/LoginScreen';
import { ClinicReceptionScreen } from './modules/clinic/ClinicReceptionScreen';
import { DoctorDashboardScreen } from './modules/doctor/DoctorDashboardScreen';
import { PatientHomeScreen } from './modules/patient/PatientHomeScreen';

const RootNavigator: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  if (!user) return <LoginScreen />;

  const { roles } = user;
  if (roles.includes('CLINIC_ADMIN') || roles.includes('PLATFORM_ADMIN')) return <AdminDashboardScreen user={user} />;
  if (roles.includes('DOCTOR')) return <DoctorDashboardScreen user={user} />;
  if (roles.includes('RECEPTIONIST')) return <ClinicReceptionScreen user={user} />;
  return <PatientHomeScreen user={user} />;
};

export const App: React.FC = () => (
  <SafeAreaProvider>
    <StatusBar barStyle="dark-content" />
    <RootNavigator />
  </SafeAreaProvider>
);

export default App;

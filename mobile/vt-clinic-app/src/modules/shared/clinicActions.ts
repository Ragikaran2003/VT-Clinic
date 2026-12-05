import { Alert, Linking, Platform } from 'react-native';
import { CLINIC } from '../../core/clinic';

const open = (url: string, fallback?: string) =>
  Linking.openURL(url).catch(() => {
    if (fallback) {
      Linking.openURL(fallback).catch(() => Alert.alert('Unable to open', 'No app is available to handle this action.'));
    } else {
      Alert.alert('Unable to open', 'No app is available to handle this action.');
    }
  });

export const callClinic = () => open(`tel:${CLINIC.phoneDial}`);

export const emailClinic = () => open(`mailto:${CLINIC.email}`);

export const openDirections = () => {
  const { lat, lng } = CLINIC.coordinates;
  const label = encodeURIComponent(CLINIC.fullName);
  const web = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const native = Platform.select({
    ios: `maps:0,0?q=${label}@${lat},${lng}`,
    default: `geo:0,0?q=${lat},${lng}(${label})`,
  });
  open(native, web);
};

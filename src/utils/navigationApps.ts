import { Linking } from 'react-native';
import { LatLng } from './directions';

export type NavigationApp = 'maps' | 'waze';

// Usamos enlaces universales: abren la app si está instalada
// y, si no, la versión web. No requieren permisos extra en Android/iOS.
export function buildNavigationUrl(app: NavigationApp, coord: LatLng): string {
  const { latitude, longitude } = coord;
  if (app === 'waze') {
    return `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=driving`;
}

export async function openInNavigationApp(
  app: NavigationApp,
  coord: LatLng
): Promise<boolean> {
  try {
    await Linking.openURL(buildNavigationUrl(app, coord));
    return true;
  } catch {
    return false;
  }
}

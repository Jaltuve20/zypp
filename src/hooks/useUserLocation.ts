import { useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { LatLng } from '../utils/directions';

// Sigue la ubicación real del dispositivo (para el repartidor y para "Localízame").
export function useUserLocation(enabled = true) {
  const [coordinate, setCoordinate] = useState<LatLng | null>(null);
  const [granted, setGranted] = useState<boolean | null>(null);
  const subRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!active) return;
        if (status !== 'granted') {
          setGranted(false);
          return;
        }
        setGranted(true);
        const sub = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 15,
            timeInterval: 4000,
          },
          (pos) => {
            if (!active) return;
            setCoordinate({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            });
          }
        );
        if (active) {
          subRef.current = sub;
        } else {
          sub.remove();
        }
      } catch {
        if (active) setGranted(false);
      }
    })();

    return () => {
      active = false;
      subRef.current?.remove();
      subRef.current = null;
    };
  }, [enabled]);

  return { coordinate, granted };
}

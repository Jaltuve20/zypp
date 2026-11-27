export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface RouteCalculationResult {
  coordinates: LatLng[];
  distanceKm: number;
  durationText: string;
  usedFallback: boolean;
  errorMessage?: string;
}

export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;

    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const deltaLat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += deltaLat;

    shift = 0;
    result = 0;

    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const deltaLng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += deltaLng;

    points.push({
      latitude: lat / 1e5,
      longitude: lng / 1e5,
    });
  }

  return points;
}

export function haversineKm(origin: LatLng, destination: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(destination.latitude - origin.latitude);
  const dLon = toRad(destination.longitude - origin.longitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(origin.latitude)) *
      Math.cos(toRad(destination.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const raw = earthRadiusKm * c;
  return Math.max(0.5, Math.round(raw * 10) / 10);
}

export async function fetchDirectionsRoute(
  origin: LatLng,
  destination: LatLng
): Promise<RouteCalculationResult> {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
  const fallbackDistanceKm = haversineKm(origin, destination);
  const fallbackCoordinates = [origin, destination];

  if (!apiKey) {
    return {
      coordinates: fallbackCoordinates,
      distanceKm: fallbackDistanceKm,
      durationText: 'Estimado',
      usedFallback: true,
      errorMessage:
        'Falta la clave EXPO_PUBLIC_GOOGLE_MAPS_API_KEY en tu archivo .env.',
    };
  }

  try {
    const url =
      `https://maps.googleapis.com/maps/api/directions/json` +
      `?origin=${origin.latitude},${origin.longitude}` +
      `&destination=${destination.latitude},${destination.longitude}` +
      `&mode=driving&language=es&key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url);
    if (!response.ok) {
      return {
        coordinates: fallbackCoordinates,
        distanceKm: fallbackDistanceKm,
        durationText: 'Estimado',
        usedFallback: true,
        errorMessage:
          'No se pudo conectar con Google Directions. Revisa tu conexión a internet.',
      };
    }

    const data = await response.json();
    const firstRoute = data?.routes?.[0];
    const firstLeg = firstRoute?.legs?.[0];
    const encodedPolyline = firstRoute?.overview_polyline?.points;

    if (data?.status !== 'OK' || !firstLeg || !encodedPolyline) {
      return {
        coordinates: fallbackCoordinates,
        distanceKm: fallbackDistanceKm,
        durationText: 'Estimado',
        usedFallback: true,
        errorMessage:
          'No se pudo calcular la ruta real. Verifica en Google Cloud que Directions API esté habilitada.',
      };
    }

    const meters = Number(firstLeg.distance?.value ?? 0);
    const distanceKm = Math.max(0.5, Math.round((meters / 1000) * 10) / 10);

    return {
      coordinates: decodePolyline(encodedPolyline),
      distanceKm,
      durationText: String(firstLeg.duration?.text ?? 'Estimado'),
      usedFallback: false,
    };
  } catch {
    return {
      coordinates: fallbackCoordinates,
      distanceKm: fallbackDistanceKm,
      durationText: 'Estimado',
      usedFallback: true,
      errorMessage:
        'Sin conexión a internet. Mostrando ruta aproximada de demostración.',
    };
  }
}

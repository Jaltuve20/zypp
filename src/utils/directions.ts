import { FALLBACK_SPEED_KMH } from '../config/appConfig';

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface RouteCalculationResult {
  coordinates: LatLng[];
  distanceKm: number;
  durationText: string;
  durationMinutes: number;
  usedFallback: boolean;
  errorMessage?: string;
}

export function estimateMinutesFromKm(distanceKm: number): number {
  return Math.max(1, Math.round((distanceKm / FALLBACK_SPEED_KMH) * 60));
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

export function sumPolylineDistanceKm(points: LatLng[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += haversineKm(points[i], points[i + 1]);
  }
  return Math.max(0.5, Math.round(total * 10) / 10);
}

export async function fetchMultiStopDirectionsRoute(
  stops: LatLng[]
): Promise<RouteCalculationResult> {
  if (stops.length < 2) {
    return {
      coordinates: stops,
      distanceKm: 0,
      durationText: '0 min',
      durationMinutes: 0,
      usedFallback: true,
    };
  }

  const origin = stops[0];
  const destination = stops[stops.length - 1];
  const intermediateWaypoints = stops.slice(1, -1);

  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
  const fallbackDistanceKm = sumPolylineDistanceKm(stops);
  const fallbackCoordinates = stops;

  if (!apiKey) {
    return {
      coordinates: fallbackCoordinates,
      distanceKm: fallbackDistanceKm,
      durationText: 'Estimado',
      durationMinutes: estimateMinutesFromKm(fallbackDistanceKm),
      usedFallback: true,
      errorMessage:
        'Falta la clave EXPO_PUBLIC_GOOGLE_MAPS_API_KEY en tu archivo .env.',
    };
  }

  const fallback = (errorMessage: string): RouteCalculationResult => ({
    coordinates: fallbackCoordinates,
    distanceKm: fallbackDistanceKm,
    durationText: 'Estimado',
    durationMinutes: estimateMinutesFromKm(fallbackDistanceKm),
    usedFallback: true,
    errorMessage,
  });

  // 1) Routes API (la nueva). 2) Directions API (la clásica). Se usa la que responda.
  let routesApiError = '';
  let legacyError = '';

  try {
    const body: Record<string, unknown> = {
      origin: { location: { latLng: origin } },
      destination: { location: { latLng: destination } },
      travelMode: 'DRIVE',
      languageCode: 'es',
    };
    if (intermediateWaypoints.length > 0) {
      body.intermediates = intermediateWaypoints.map((w) => ({
        location: { latLng: w },
      }));
    }
    const res = await fetch(
      'https://routes.googleapis.com/directions/v2:computeRoutes',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline',
        },
        body: JSON.stringify(body),
      }
    );
    const data = await res.json();
    const route = data?.routes?.[0];
    if (res.ok && route?.polyline?.encodedPolyline) {
      const meters = Number(route.distanceMeters ?? 0);
      const seconds = parseInt(String(route.duration ?? '0').replace('s', ''), 10) || 0;
      const minutes = Math.max(1, Math.round(seconds / 60));
      return {
        coordinates: decodePolyline(route.polyline.encodedPolyline),
        distanceKm: Math.max(0.5, Math.round(meters / 100) / 10),
        durationText: `${minutes} min`,
        durationMinutes: minutes,
        usedFallback: false,
      };
    }
    routesApiError = data?.error?.status ?? (res.ok ? 'SIN_RUTA' : `HTTP ${res.status}`);
  } catch {
    routesApiError = 'SIN_CONEXION';
  }

  try {
    const waypointsParam =
      intermediateWaypoints.length > 0
        ? `&waypoints=${intermediateWaypoints
            .map((w) => `${w.latitude},${w.longitude}`)
            .join('|')}`
        : '';

    const url =
      `https://maps.googleapis.com/maps/api/directions/json` +
      `?origin=${origin.latitude},${origin.longitude}` +
      `&destination=${destination.latitude},${destination.longitude}` +
      waypointsParam +
      `&mode=driving&language=es&key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url);
    const data = await response.json();
    const firstRoute = data?.routes?.[0];
    const legs = Array.isArray(firstRoute?.legs) ? firstRoute.legs : [];
    const encodedPolyline = firstRoute?.overview_polyline?.points;

    if (data?.status === 'OK' && legs.length > 0 && encodedPolyline) {
      const totalMeters = legs.reduce(
        (sum: number, leg: any) => sum + Number(leg?.distance?.value ?? 0),
        0
      );
      const totalSeconds = legs.reduce(
        (sum: number, leg: any) => sum + Number(leg?.duration?.value ?? 0),
        0
      );
      const totalMinutes = Math.max(1, Math.round(totalSeconds / 60));
      return {
        coordinates: decodePolyline(encodedPolyline),
        distanceKm: Math.max(0.5, Math.round((totalMeters / 1000) * 10) / 10),
        durationText: `${totalMinutes} min`,
        durationMinutes: totalMinutes,
        usedFallback: false,
      };
    }
    legacyError = String(data?.status ?? `HTTP ${response.status}`);
  } catch {
    legacyError = 'SIN_CONEXION';
  }

  if (routesApiError === 'SIN_CONEXION' && legacyError === 'SIN_CONEXION') {
    return fallback('Sin conexión a internet. Mostrando ruta aproximada.');
  }
  if (legacyError === 'ZERO_RESULTS' || routesApiError === 'SIN_RUTA') {
    return fallback(
      'Google no encontró una ruta en moto/auto entre esos puntos. Mostrando línea aproximada.'
    );
  }
  return fallback(
    `No se pudo calcular la ruta real (Routes API: ${routesApiError || '-'} · Directions: ${legacyError || '-'}). ` +
      'Habilita "Routes API" (o "Directions API") en Google Cloud y revisa que la clave no esté restringida a apps Android.'
  );
}

export async function fetchDirectionsRoute(
  origin: LatLng,
  destination: LatLng
): Promise<RouteCalculationResult> {
  return fetchMultiStopDirectionsRoute([origin, destination]);
}

export function haversineMeters(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

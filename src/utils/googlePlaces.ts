import { LatLng } from './directions';

export interface PlaceSuggestion {
  placeId: string;
  primaryText: string;
  secondaryText: string;
  description: string;
}

export interface PlaceSearchResult {
  suggestions: PlaceSuggestion[];
  errorMessage?: string;
}

export interface ResolvedPlace {
  address: string;
  coordinate: LatLng;
  errorMessage?: string;
}

export interface ReverseGeocodeResult {
  address: string;
  usedFallback: boolean;
  errorMessage?: string;
}

const LIMA_BIAS_LAT = -12.0464;
const LIMA_BIAS_LNG = -77.0428;

export async function searchPeruPlaces(
  query: string
): Promise<PlaceSearchResult> {
  const trimmed = query.trim();
  if (trimmed.length < 3) {
    return { suggestions: [] };
  }

  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return {
      suggestions: [],
      errorMessage:
        'Falta la clave EXPO_PUBLIC_GOOGLE_MAPS_API_KEY en tu archivo .env.',
    };
  }

  try {
    const url =
      `https://maps.googleapis.com/maps/api/place/autocomplete/json` +
      `?input=${encodeURIComponent(trimmed)}` +
      `&components=country:pe` +
      `&location=${LIMA_BIAS_LAT},${LIMA_BIAS_LNG}` +
      `&radius=35000` +
      `&language=es` +
      `&key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url);
    if (!response.ok) {
      return {
        suggestions: [],
        errorMessage:
          'No se pudo buscar direcciones. Revisa tu conexión a internet.',
      };
    }

    const data = await response.json();

    if (data?.status === 'ZERO_RESULTS') {
      return { suggestions: [] };
    }

    if (data?.status !== 'OK') {
      return {
        suggestions: [],
        errorMessage:
          'No se pudo usar el buscador. Verifica que Places API esté habilitada en Google Cloud o usa "Elegir en el mapa".',
      };
    }

    const predictions = Array.isArray(data.predictions) ? data.predictions : [];
    const suggestions: PlaceSuggestion[] = predictions.map((item: any) => ({
      placeId: String(item.place_id ?? ''),
      primaryText: String(
        item.structured_formatting?.main_text ?? item.description ?? ''
      ),
      secondaryText: String(item.structured_formatting?.secondary_text ?? 'Perú'),
      description: String(item.description ?? ''),
    }));

    return { suggestions };
  } catch {
    return {
      suggestions: [],
      errorMessage:
        'Sin conexión a internet para buscar direcciones. Puedes elegir el punto en el mapa.',
    };
  }
}

export async function fetchPlaceDetails(
  placeId: string,
  fallbackDescription: string
): Promise<ResolvedPlace | null> {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey || !placeId) {
    return null;
  }

  try {
    const url =
      `https://maps.googleapis.com/maps/api/place/details/json` +
      `?place_id=${encodeURIComponent(placeId)}` +
      `&fields=geometry,formatted_address,name` +
      `&language=es` +
      `&key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url);
    if (!response.ok) return null;

    const data = await response.json();
    const loc = data?.result?.geometry?.location;
    if (data?.status !== 'OK' || !loc) {
      return null;
    }

    return {
      address: String(
        data.result.formatted_address ?? data.result.name ?? fallbackDescription
      ),
      coordinate: {
        latitude: Number(loc.lat),
        longitude: Number(loc.lng),
      },
    };
  } catch {
    return null;
  }
}

export async function reverseGeocodeCoordinate(
  coordinate: LatLng
): Promise<ReverseGeocodeResult> {
  const fallbackAddress = `Punto en mapa (${coordinate.latitude.toFixed(4)}, ${coordinate.longitude.toFixed(4)})`;
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return {
      address: fallbackAddress,
      usedFallback: true,
      errorMessage:
        'Falta la clave EXPO_PUBLIC_GOOGLE_MAPS_API_KEY en tu archivo .env.',
    };
  }

  try {
    const url =
      `https://maps.googleapis.com/maps/api/geocode/json` +
      `?latlng=${coordinate.latitude},${coordinate.longitude}` +
      `&language=es` +
      `&key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url);
    if (!response.ok) {
      return {
        address: fallbackAddress,
        usedFallback: true,
        errorMessage:
          'No se pudo obtener la dirección. Revisa tu conexión a internet.',
      };
    }

    const data = await response.json();
    const firstResult = data?.results?.[0];

    if (data?.status !== 'OK' || !firstResult?.formatted_address) {
      return {
        address: fallbackAddress,
        usedFallback: true,
        errorMessage:
          'Verifica que Geocoding API esté habilitada en Google Cloud para ver la dirección exacta.',
      };
    }

    return {
      address: String(firstResult.formatted_address),
      usedFallback: false,
    };
  } catch {
    return {
      address: fallbackAddress,
      usedFallback: true,
      errorMessage:
        'Sin conexión a internet. Se guardará la ubicación seleccionada en el mapa.',
    };
  }
}

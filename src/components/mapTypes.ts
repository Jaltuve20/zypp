import { LatLng } from '../utils/directions';

export interface NearbyDriverPin {
  id: string;
  name: string;
  coordinate: LatLng;
}

export interface RouteCalculationInfo {
  distanceKm: number;
  durationText: string;
  durationMinutes: number;
  usedFallback: boolean;
  errorMessage?: string;
}

export interface ZyppMapProps {
  height?: number;
  // Recojo (punto A). Si no existe todavía, el mapa solo muestra tu ubicación.
  pickupCoordinate?: LatLng | null;
  // Entrega única (punto B). Se ignora si se envía dropoffCoordinates.
  dropoffCoordinate?: LatLng | null;
  // Todas las entregas en orden (B1, B2, B3...). Para pedidos de varios puntos.
  dropoffCoordinates?: LatLng[];
  driverCoordinate?: LatLng;
  nearbyDrivers?: NearbyDriverPin[];
  badgeText?: string;
  onBackPress?: () => void;
  topOffset?: number;
  // Botón flotante "Localízame" que centra el mapa en tu ubicación.
  showLocateButton?: boolean;
  onRouteCalculated?: (info: RouteCalculationInfo) => void;
}

export function resolveDropoffs(props: {
  dropoffCoordinate?: LatLng | null;
  dropoffCoordinates?: LatLng[];
}): LatLng[] {
  if (props.dropoffCoordinates) return props.dropoffCoordinates;
  return props.dropoffCoordinate ? [props.dropoffCoordinate] : [];
}

export interface PickedPlace {
  address: string;
  coordinate: LatLng;
}

export interface LocationPickerModalProps {
  visible: boolean;
  title: string;
  initialCoordinate?: LatLng | null;
  onClose: () => void;
  onConfirm: (place: PickedPlace) => void;
}

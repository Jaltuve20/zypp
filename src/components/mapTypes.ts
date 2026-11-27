import { LatLng } from '../utils/directions';

export interface NearbyDriverPin {
  id: string;
  name: string;
  coordinate: LatLng;
}

export interface RouteCalculationInfo {
  distanceKm: number;
  durationText: string;
  usedFallback: boolean;
  errorMessage?: string;
}

export interface ZyppMapProps {
  height?: number;
  pickupCoordinate: LatLng;
  dropoffCoordinate: LatLng;
  driverCoordinate?: LatLng;
  nearbyDrivers?: NearbyDriverPin[];
  badgeText?: string;
  onBackPress?: () => void;
  topOffset?: number;
  onRouteCalculated?: (info: RouteCalculationInfo) => void;
}

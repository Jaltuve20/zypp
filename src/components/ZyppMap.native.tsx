import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, radii, shadows, spacing } from '../theme';
import { LatLng, fetchMultiStopDirectionsRoute } from '../utils/directions';
import { ZyppMapProps, resolveDropoffs } from './mapTypes';

// Lima centro: se usa cuando todavía no hay ubicación ni puntos elegidos
const LIMA_CENTER: LatLng = { latitude: -12.0464, longitude: -77.0428 };

export function ZyppMap({
  height = 240,
  pickupCoordinate,
  dropoffCoordinate,
  dropoffCoordinates,
  driverCoordinate,
  nearbyDrivers,
  badgeText,
  onBackPress,
  topOffset = 16,
  showLocateButton = false,
  onRouteCalculated,
}: ZyppMapProps) {
  const mapRef = useRef<MapView | null>(null);
  const dropoffs = resolveDropoffs({ dropoffCoordinate, dropoffCoordinates });
  const hasRoute = Boolean(pickupCoordinate) && dropoffs.length > 0;

  const [routeCoords, setRouteCoords] = useState<LatLng[]>([]);
  const [locationGranted, setLocationGranted] = useState(false);
  const [userCoord, setUserCoord] = useState<LatLng | null>(null);
  const [locating, setLocating] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapLoadError, setMapLoadError] = useState<string | null>(null);
  const [routeNotice, setRouteNotice] = useState<string | null>(null);

  const hasApiKey = Boolean(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY);
  const hasUserCoord = userCoord !== null;

  // Llave que cambia cuando cambia cualquier punto de la ruta
  const pointsKey = [pickupCoordinate, ...dropoffs]
    .map((p) => (p ? `${p.latitude.toFixed(5)},${p.longitude.toFixed(5)}` : 'x'))
    .join('|');

  // Permiso de ubicación (una vez)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!active) return;
        if (status !== 'granted') {
          setLocationGranted(false);
          setRouteNotice('Permiso de ubicación denegado. Mostrando mapa en Lima.');
          return;
        }
        setLocationGranted(true);
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (active) {
          setUserCoord({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        }
      } catch {
        if (active) setLocationGranted(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Ruta (recojo -> entregas en orden)
  useEffect(() => {
    let active = true;

    async function loadRoute() {
      if (!pickupCoordinate || dropoffs.length === 0) {
        setRouteCoords([]);
        return;
      }
      const stops = [pickupCoordinate, ...dropoffs];
      const result = await fetchMultiStopDirectionsRoute(stops);
      if (!active) return;

      setRouteCoords(result.coordinates);
      setRouteNotice(result.errorMessage ?? null);
      onRouteCalculated?.({
        distanceKm: result.distanceKm,
        durationText: result.durationText,
        durationMinutes: result.durationMinutes,
        usedFallback: result.usedFallback,
        errorMessage: result.errorMessage,
      });
    }

    loadRoute();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointsKey]);

  useEffect(() => {
    if (!hasApiKey) {
      setMapLoadError(
        'Falta configurar EXPO_PUBLIC_GOOGLE_MAPS_API_KEY en tu archivo .env.'
      );
      return;
    }
    const timeout = setTimeout(() => {
      if (!mapReady) {
        setMapLoadError(
          'No se pudo cargar Google Maps. Si ves el mapa gris, usa un build de desarrollo o APK y habilita Maps SDK en Google Cloud.'
        );
      }
    }, 6500);
    return () => clearTimeout(timeout);
  }, [hasApiKey, mapReady]);

  const collectPoints = (): LatLng[] => {
    const points: LatLng[] = [];
    if (pickupCoordinate) points.push(pickupCoordinate);
    points.push(...dropoffs);
    if (driverCoordinate) points.push(driverCoordinate);
    nearbyDrivers?.forEach((d) => points.push(d.coordinate));
    return points;
  };

  const fitMapToPoints = () => {
    const points = collectPoints();
    if (points.length >= 2) {
      mapRef.current?.fitToCoordinates(points, {
        edgePadding: { top: 90, right: 56, bottom: 90, left: 56 },
        animated: true,
      });
    } else if (points.length === 1) {
      mapRef.current?.animateToRegion(
        { ...points[0], latitudeDelta: 0.012, longitudeDelta: 0.012 },
        400
      );
    } else if (userCoord) {
      mapRef.current?.animateToRegion(
        { ...userCoord, latitudeDelta: 0.012, longitudeDelta: 0.012 },
        400
      );
    }
  };

  useEffect(() => {
    if (!mapReady) return;
    // Pequeña espera: en Android el mapa a veces no tiene tamaño al instante
    const t = setTimeout(fitMapToPoints, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mapReady,
    pointsKey,
    driverCoordinate?.latitude,
    driverCoordinate?.longitude,
    height,
    hasUserCoord,
  ]);

  const handleLocateMe = async () => {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationGranted(false);
        setRouteNotice('Activa el permiso de ubicación para usar "Localízame".');
        return;
      }
      setLocationGranted(true);
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const here = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      setUserCoord(here);
      setRouteNotice(null);
      mapRef.current?.animateToRegion(
        { ...here, latitudeDelta: 0.008, longitudeDelta: 0.008 },
        600
      );
    } catch {
      setRouteNotice('No pudimos obtener tu ubicación. Revisa que el GPS esté activo.');
    } finally {
      setLocating(false);
    }
  };

  const base = pickupCoordinate ?? dropoffs[0] ?? userCoord ?? LIMA_CENTER;
  const initialRegion = {
    latitude: base.latitude,
    longitude: base.longitude,
    latitudeDelta: 0.035,
    longitudeDelta: 0.035,
  };

  const bannerMessage = mapLoadError ?? routeNotice;
  const multi = dropoffs.length > 1;

  return (
    <View style={[styles.container, { height }]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        showsUserLocation={locationGranted}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        onMapReady={() => {
          setMapReady(true);
          setMapLoadError(null);
        }}
      >
        {hasRoute && routeCoords.length > 1 ? (
          <>
            <Polyline
              coordinates={routeCoords}
              strokeColor={colors.white}
              strokeWidth={9}
            />
            <Polyline
              coordinates={routeCoords}
              strokeColor={colors.navy}
              strokeWidth={5}
            />
          </>
        ) : null}

        {pickupCoordinate ? (
          <Marker
            coordinate={pickupCoordinate}
            title="Punto A · Recojo"
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={3}
          >
            <View style={styles.pickupMarker}>
              <Text style={styles.pickupMarkerText}>A</Text>
            </View>
          </Marker>
        ) : null}

        {dropoffs.map((coord, index) => (
          <Marker
            key={`drop-${index}`}
            coordinate={coord}
            title={multi ? `Entrega ${index + 1}` : 'Punto B · Entrega'}
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={2}
          >
            <View style={styles.dropoffMarker}>
              <Text style={styles.dropoffMarkerText}>
                {multi ? `B${index + 1}` : 'B'}
              </Text>
            </View>
          </Marker>
        ))}

        {driverCoordinate ? (
          <Marker
            coordinate={driverCoordinate}
            title="Repartidor"
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={4}
          >
            <View style={styles.driverMarker}>
              <Ionicons name="bicycle" size={14} color={colors.white} />
            </View>
          </Marker>
        ) : null}

        {nearbyDrivers?.map((drv) => (
          <Marker
            key={drv.id}
            coordinate={drv.coordinate}
            title={drv.name}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.nearbyDriverMarker} />
          </Marker>
        ))}
      </MapView>

      {onBackPress ? (
        <Pressable
          onPress={onBackPress}
          style={[styles.backCircle, { top: topOffset }]}
          accessibilityRole="button"
          accessibilityLabel="Volver"
        >
          <Ionicons name="arrow-back" size={20} color={colors.navy} />
        </Pressable>
      ) : null}

      {badgeText ? (
        <View style={[styles.badgePill, { top: topOffset }]}>
          <Ionicons name="radio-outline" size={15} color={colors.navy} />
          <Text style={styles.badgeText}>{badgeText}</Text>
        </View>
      ) : null}

      {showLocateButton ? (
        <Pressable
          onPress={handleLocateMe}
          style={styles.locateButton}
          accessibilityRole="button"
          accessibilityLabel="Localízame"
        >
          {locating ? (
            <ActivityIndicator size="small" color={colors.navy} />
          ) : (
            <Ionicons name="locate" size={18} color={colors.navy} />
          )}
          <Text style={styles.locateText}>Localízame</Text>
        </Pressable>
      ) : null}

      {bannerMessage ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.navy} />
          <Text style={styles.errorText}>{bannerMessage}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: colors.mapBackground,
    overflow: 'hidden',
    position: 'relative',
  },
  pickupMarker: {
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    borderWidth: 3,
    borderColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickupMarkerText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 13,
    color: colors.navy,
  },
  dropoffMarker: {
    minWidth: 30,
    height: 30,
    paddingHorizontal: 4,
    borderRadius: 8,
    backgroundColor: colors.navy,
    borderWidth: 2.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropoffMarkerText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 12,
    color: colors.white,
  },
  driverMarker: {
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    backgroundColor: '#2563EB',
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbyDriverMarker: {
    width: 15,
    height: 15,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    borderWidth: 2,
    borderColor: colors.white,
  },
  backCircle: {
    position: 'absolute',
    left: spacing.lg,
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  badgePill: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: radii.pill,
    ...shadows.card,
  },
  badgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    color: colors.navy,
  },
  locateButton: {
    position: 'absolute',
    right: spacing.lg,
    bottom: 40,
    height: 42,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    ...shadows.card,
  },
  locateText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    color: colors.navy,
  },
  errorBanner: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 90,
    backgroundColor: colors.warningBackground,
    borderRadius: radii.input,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadows.card,
  },
  errorText: {
    flex: 1,
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    color: colors.navy,
  },
});

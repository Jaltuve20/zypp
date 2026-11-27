import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, radii, shadows, spacing } from '../theme';
import { LatLng, fetchDirectionsRoute } from '../utils/directions';
import { ZyppMapProps } from './mapTypes';

export function ZyppMap({
  height = 240,
  pickupCoordinate,
  dropoffCoordinate,
  driverCoordinate,
  nearbyDrivers,
  badgeText,
  onBackPress,
  topOffset = 16,
  onRouteCalculated,
}: ZyppMapProps) {
  const mapRef = useRef<MapView | null>(null);
  const [routeCoords, setRouteCoords] = useState<LatLng[]>([
    pickupCoordinate,
    dropoffCoordinate,
  ]);
  const [locationGranted, setLocationGranted] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapLoadError, setMapLoadError] = useState<string | null>(null);
  const [routeNotice, setRouteNotice] = useState<string | null>(null);

  const hasApiKey = Boolean(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY);

  useEffect(() => {
    let active = true;

    async function requestLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!active) return;

        if (status !== 'granted') {
          setLocationGranted(false);
          setRouteNotice(
            'Permiso de ubicación denegado. Mostrando mapa en Lima.'
          );
          return;
        }

        setLocationGranted(true);
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
      } catch {
        if (active) {
          setLocationGranted(false);
        }
      }
    }

    requestLocation();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadRoute() {
      const result = await fetchDirectionsRoute(
        pickupCoordinate,
        dropoffCoordinate
      );
      if (!active) return;

      setRouteCoords(result.coordinates);
      if (result.errorMessage) {
        setRouteNotice(result.errorMessage);
      } else {
        setRouteNotice(null);
      }
      onRouteCalculated?.({
        distanceKm: result.distanceKm,
        durationText: result.durationText,
        usedFallback: result.usedFallback,
        errorMessage: result.errorMessage,
      });
    }

    loadRoute();
    return () => {
      active = false;
    };
  }, [
    pickupCoordinate.latitude,
    pickupCoordinate.longitude,
    dropoffCoordinate.latitude,
    dropoffCoordinate.longitude,
  ]);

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

  const fitMapToPoints = () => {
    const points: LatLng[] = [pickupCoordinate, dropoffCoordinate];
    if (driverCoordinate) {
      points.push(driverCoordinate);
    }
    nearbyDrivers?.forEach((d) => points.push(d.coordinate));

    mapRef.current?.fitToCoordinates(points, {
      edgePadding: { top: 56, right: 44, bottom: 44, left: 44 },
      animated: true,
    });
  };

  useEffect(() => {
    if (mapReady) {
      fitMapToPoints();
    }
  }, [
    mapReady,
    pickupCoordinate.latitude,
    pickupCoordinate.longitude,
    dropoffCoordinate.latitude,
    dropoffCoordinate.longitude,
    driverCoordinate?.latitude,
    driverCoordinate?.longitude,
  ]);

  const initialRegion = {
    latitude: (pickupCoordinate.latitude + dropoffCoordinate.latitude) / 2,
    longitude: (pickupCoordinate.longitude + dropoffCoordinate.longitude) / 2,
    latitudeDelta:
      Math.max(
        Math.abs(pickupCoordinate.latitude - dropoffCoordinate.latitude) * 1.8,
        0.035
      ),
    longitudeDelta:
      Math.max(
        Math.abs(pickupCoordinate.longitude - dropoffCoordinate.longitude) * 1.8,
        0.035
      ),
  };

  const bannerMessage = mapLoadError ?? routeNotice;

  return (
    <View style={[styles.container, { height }]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        showsUserLocation={locationGranted}
        showsMyLocationButton={false}
        onMapReady={() => {
          setMapReady(true);
          setMapLoadError(null);
          fitMapToPoints();
        }}
      >
        <Polyline
          coordinates={routeCoords}
          strokeColor={colors.navy}
          strokeWidth={4}
        />

        {/* Punto amarillo: Recojo */}
        <Marker
          coordinate={pickupCoordinate}
          title="Recojo"
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={styles.pickupMarker} />
        </Marker>

        {/* Cuadrado azul oscuro: Entrega */}
        <Marker
          coordinate={dropoffCoordinate}
          title="Entrega"
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={styles.dropoffMarker} />
        </Marker>

        {/* Punto azul: Repartidor */}
        {driverCoordinate ? (
          <Marker
            coordinate={driverCoordinate}
            title="Repartidor"
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.driverMarker} />
          </Marker>
        ) : null}

        {/* Puntos amarillos de repartidores cercanos */}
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
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    borderWidth: 3,
    borderColor: colors.navy,
  },
  dropoffMarker: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: colors.navy,
    borderWidth: 2.5,
    borderColor: colors.white,
  },
  driverMarker: {
    width: 20,
    height: 20,
    borderRadius: radii.pill,
    backgroundColor: '#2563EB',
    borderWidth: 3,
    borderColor: colors.white,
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
  errorBanner: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 28,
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

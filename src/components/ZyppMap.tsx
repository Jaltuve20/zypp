import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, radii, shadows, spacing } from '../theme';
import { fetchMultiStopDirectionsRoute } from '../utils/directions';
import { ZyppMapProps, resolveDropoffs } from './mapTypes';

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
  const [userLocationLabel, setUserLocationLabel] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const dropoffs = resolveDropoffs({ dropoffCoordinate, dropoffCoordinates });
  const pointsKey = [pickupCoordinate, ...dropoffs]
    .map((p) => (p ? `${p.latitude},${p.longitude}` : 'x'))
    .join('|');

  const handleLocateMe = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setNotice('Permiso de ubicación denegado.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      setNotice(null);
      setUserLocationLabel(
        `Tu ubicación: ${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`
      );
    } catch {
      setNotice('No pudimos obtener tu ubicación.');
    }
  };

  useEffect(() => {
    let active = true;

    async function checkWebLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!active) return;
        if (status !== 'granted') {
          setNotice('Permiso de ubicación denegado. Mostrando zona de Lima.');
          return;
        }
        const pos = await Location.getCurrentPositionAsync({});
        if (active) {
          setUserLocationLabel(
            `Tu ubicación: ${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`
          );
        }
      } catch {
        // Ignorar en navegadores sin geolocalización activa
      }
    }

    checkWebLocation();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadRoute() {
      if (!pickupCoordinate || dropoffs.length === 0) return;
      const result = await fetchMultiStopDirectionsRoute([
        pickupCoordinate,
        ...dropoffs,
      ]);
      if (!active) return;

      if (result.errorMessage) {
        setNotice(result.errorMessage);
      } else {
        setNotice(null);
      }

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

  return (
    <View style={[styles.container, { height }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 240"
        preserveAspectRatio="xMidYMid slice"
      >
        <Rect x={0} y={0} width={390} height={240} fill={colors.mapBackground} />
        <Rect x={24} y={32} width={118} height={82} rx={16} fill={colors.mapPark} />
        <Circle cx={295} cy={178} r={42} fill={colors.mapPark} />

        <Path
          d="M 0 54 L 390 54 M 0 116 L 390 116 M 0 176 L 390 176"
          stroke={colors.white}
          strokeWidth={10}
        />
        <Path
          d="M 76 0 L 76 240 M 176 0 L 176 240 M 288 0 L 288 240"
          stroke={colors.white}
          strokeWidth={10}
        />

        <Path
          d="M 102 152 C 138 118, 182 124, 212 96 C 242 68, 268 74, 294 64"
          stroke={colors.navy}
          strokeWidth={4.5}
          strokeLinecap="round"
          fill="none"
        />

        {nearbyDrivers && nearbyDrivers.length > 0 ? (
          <>
            <Circle cx={148} cy={76} r={9} fill={colors.yellow} stroke={colors.white} strokeWidth={2.5} />
            <Circle cx={225} cy={148} r={9} fill={colors.yellow} stroke={colors.white} strokeWidth={2.5} />
            <Circle cx={334} cy={112} r={9} fill={colors.yellow} stroke={colors.white} strokeWidth={2.5} />
          </>
        ) : null}

        {/* Punto amarillo: Recojo */}
        {pickupCoordinate ? (
          <>
            <Circle cx={102} cy={152} r={13} fill={colors.yellow} stroke={colors.navy} strokeWidth={3} />
            <SvgText x={102} y={157} fontSize={13} fontWeight="bold" fill={colors.navy} textAnchor="middle">A</SvgText>
          </>
        ) : null}

        {dropoffs.length > 0 ? (
          <>
            <Rect x={282} y={50} width={24} height={24} rx={6} fill={colors.navy} stroke={colors.white} strokeWidth={2.5} />
            <SvgText x={294} y={67} fontSize={12} fontWeight="bold" fill={colors.white} textAnchor="middle">
              {dropoffs.length > 1 ? `B${dropoffs.length}` : 'B'}
            </SvgText>
          </>
        ) : null}

        {/* Punto azul: Repartidor */}
        {driverCoordinate ? (
          <Circle cx={196} cy={112} r={10} fill="#2563EB" stroke={colors.white} strokeWidth={3} />
        ) : null}
      </Svg>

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
          <Ionicons name="locate" size={18} color={colors.navy} />
          <Text style={styles.badgeText}>Localízame</Text>
        </Pressable>
      ) : null}

      <View style={styles.bottomChips}>
        {userLocationLabel ? (
          <View style={styles.infoChip}>
            <Ionicons name="locate" size={14} color="#2563EB" />
            <Text style={styles.infoChipText}>{userLocationLabel}</Text>
          </View>
        ) : null}
        {notice ? (
          <View style={styles.warningChip}>
            <Ionicons name="alert-circle-outline" size={14} color={colors.navy} />
            <Text style={styles.infoChipText}>{notice}</Text>
          </View>
        ) : null}
      </View>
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
  bottomChips: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: 90,
    gap: 6,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
    ...shadows.card,
  },
  warningChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.warningBackground,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.input,
    ...shadows.card,
  },
  infoChipText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    color: colors.navy,
  },
});

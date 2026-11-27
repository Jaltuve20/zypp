import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, radii, shadows, spacing } from '../theme';

interface StaticRouteMapProps {
  height?: number;
  badgeText?: string;
  showNearbyDrivers?: boolean;
  onBackPress?: () => void;
  topOffset?: number;
}

export function StaticRouteMap({
  height = 240,
  badgeText,
  showNearbyDrivers = false,
  onBackPress,
  topOffset = 16,
}: StaticRouteMapProps) {
  return (
    <View style={[styles.container, { height }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 240"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Fondo del mapa */}
        <Rect x={0} y={0} width={390} height={240} fill={colors.mapBackground} />

        {/* Parque verde */}
        <Rect x={24} y={32} width={118} height={82} rx={16} fill={colors.mapPark} />
        <Circle cx={295} cy={178} r={42} fill={colors.mapPark} />

        {/* Calles blancas horizontales y verticales */}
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
          d="M -20 220 L 210 10 M 190 250 L 395 65"
          stroke={colors.white}
          strokeWidth={6}
        />

        {/* Ruta azul oscuro desde recojo hasta entrega */}
        <Path
          d="M 102 152 C 138 118, 182 124, 212 96 C 242 68, 268 74, 294 64"
          stroke={colors.navy}
          strokeWidth={4.5}
          strokeLinecap="round"
          fill="none"
        />

        {/* Puntos amarillos de repartidores cercanos (pantalla Ofertas) */}
        {showNearbyDrivers ? (
          <>
            <Circle cx={148} cy={76} r={9} fill={colors.yellow} stroke={colors.white} strokeWidth={2.5} />
            <Circle cx={225} cy={148} r={9} fill={colors.yellow} stroke={colors.white} strokeWidth={2.5} />
            <Circle cx={334} cy={112} r={9} fill={colors.yellow} stroke={colors.white} strokeWidth={2.5} />
          </>
        ) : null}

        {/* Punto amarillo: Recojo */}
        <Circle cx={102} cy={152} r={11} fill={colors.yellow} stroke={colors.navy} strokeWidth={3} />

        {/* Cuadrado azul oscuro: Entrega */}
        <Rect
          x={285}
          y={54}
          width={18}
          height={18}
          rx={4}
          fill={colors.navy}
          stroke={colors.white}
          strokeWidth={2.5}
        />
      </Svg>

      {/* Botón volver flotante opcional */}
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

      {/* Cápsula blanca flotante opcional */}
      {badgeText ? (
        <View style={[styles.badgePill, { top: topOffset }]}>
          <Ionicons name="radio-outline" size={15} color={colors.navy} />
          <Text style={styles.badgeText}>{badgeText}</Text>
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
});

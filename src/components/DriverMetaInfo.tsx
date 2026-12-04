import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DriverProfileData } from '../data/mockData';
import { colors, fontFamilies, fontSizes, spacing } from '../theme';

interface DriverMetaInfoProps {
  driver: DriverProfileData;
}

// Calificación + modelo de moto + placa, y debajo distancia y tiempo de llegada.
export function DriverMetaInfo({ driver }: DriverMetaInfoProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Ionicons name="star" size={14} color={colors.yellow} />
        <Text style={styles.text} numberOfLines={2}>
          {driver.rating.toFixed(1)} · {driver.vehicleModel} · Placa {driver.plate}
        </Text>
      </View>
      <View style={styles.row}>
        <Ionicons name="navigate-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.text}>A {driver.distanceKm.toFixed(1)} km</Text>
        <Ionicons
          name="time-outline"
          size={14}
          color={colors.textSecondary}
          style={styles.gap}
        />
        <Text style={styles.text}>Llega en ~{driver.etaMinutes} min</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginTop: 3, gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  gap: { marginLeft: spacing.sm },
  text: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
});

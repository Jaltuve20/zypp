import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, radii, spacing } from '../theme';

interface DeliveryCountdownProps {
  // Momento (ms) en que termina el tiempo estimado
  endsAt: number;
  totalMinutes: number;
  title?: string;
}

function format(msLeft: number) {
  const total = Math.max(0, Math.ceil(msLeft / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function DeliveryCountdown({
  endsAt,
  totalMinutes,
  title = 'Tiempo estimado de entrega',
}: DeliveryCountdownProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const msLeft = endsAt - now;
  const expired = msLeft <= 0;

  return (
    <View style={[styles.box, expired && styles.boxExpired]}>
      <Ionicons name="timer-outline" size={26} color={colors.navy} />
      <View style={styles.textCol}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>
          {expired
            ? 'Se cumplió el tiempo estimado'
            : `Ruta aprox. + 5 min · total ${totalMinutes} min`}
        </Text>
      </View>
      <Text style={styles.time}>{format(msLeft)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.warningBackground,
    borderRadius: radii.input,
    padding: spacing.lg,
  },
  boxExpired: { backgroundColor: colors.errorBackground },
  textCol: { flex: 1 },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  sub: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 1,
  },
  time: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.brand,
    color: colors.navy,
  },
});

import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useZypp } from '../context/ZyppContext';
import { colors, fontFamilies, fontSizes, radii, shadows, spacing } from '../theme';

// Notificación dentro de la app (arriba de la pantalla) dirigida al rol activo.
export function NoticeBanner() {
  const insets = useSafeAreaInsets();
  const { activeNotice, dismissNotice } = useZypp();

  useEffect(() => {
    if (!activeNotice) return;
    const t = setTimeout(() => dismissNotice(activeNotice.id), 9000);
    return () => clearTimeout(t);
  }, [activeNotice, dismissNotice]);

  if (!activeNotice) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { top: Math.max(insets.top + 6, 14) }]}
    >
      <Pressable
        onPress={() => dismissNotice(activeNotice.id)}
        style={styles.card}
        accessibilityRole="alert"
      >
        <View style={styles.iconCircle}>
          <Ionicons name="notifications" size={20} color={colors.navy} />
        </View>
        <View style={styles.textCol}>
          <Text style={styles.title}>{activeNotice.title}</Text>
          <Text style={styles.message}>{activeNotice.message}</Text>
        </View>
        <Ionicons name="close" size={18} color={colors.textOnDark} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    alignItems: 'center',
    zIndex: 999,
    elevation: 20,
  },
  card: {
    width: '100%',
    maxWidth: 410,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.navy,
    borderRadius: radii.cardSurface,
    padding: spacing.md,
    ...shadows.card,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: { flex: 1 },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.textOnDark,
  },
  message: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 1,
  },
});

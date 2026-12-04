import React from 'react';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, radii, spacing } from '../theme';
import { LatLng } from '../utils/directions';
import { NavigationApp, openInNavigationApp } from '../utils/navigationApps';

interface OpenInMapsModalProps {
  visible: boolean;
  label: string; // ej. "Punto A" o "Punto B1"
  address?: string;
  coordinate: LatLng | null;
  onClose: () => void;
}

export function OpenInMapsModal({
  visible,
  label,
  address,
  coordinate,
  onClose,
}: OpenInMapsModalProps) {
  const open = async (app: NavigationApp) => {
    if (coordinate) {
      await openInNavigationApp(app, coordinate);
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>Abrir {label}</Text>
          {address ? (
            <Text style={styles.address} numberOfLines={2}>
              {address}
            </Text>
          ) : null}

          <Pressable
            onPress={() => open('maps')}
            style={styles.option}
            accessibilityRole="button"
          >
            <Ionicons name="map-outline" size={22} color={colors.navy} />
            <Text style={styles.optionText}>Google Maps</Text>
          </Pressable>

          <Pressable
            onPress={() => open('waze')}
            style={styles.option}
            accessibilityRole="button"
          >
            <Ionicons name="navigate-outline" size={22} color={colors.navy} />
            <Text style={styles.optionText}>Waze</Text>
          </Pressable>

          <Pressable onPress={onClose} style={styles.cancel} accessibilityRole="button">
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.cardPadding,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: spacing.cardPadding,
    gap: spacing.md,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.textPrimary,
  },
  address: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    height: 54,
    borderRadius: radii.button,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.navy,
  },
  cancel: { alignItems: 'center', paddingVertical: spacing.sm },
  cancelText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
  },
});

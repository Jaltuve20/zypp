import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, lineHeights, radii, sizes, spacing } from '../theme';

interface DocumentUploadButtonProps {
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
  uploaded: boolean;
  onPress: () => void;
}

export function DocumentUploadButton({
  label,
  iconName,
  uploaded,
  onPress,
}: DocumentUploadButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ checked: uploaded }}
      style={({ pressed }) => [
        styles.container,
        uploaded && styles.containerUploaded,
        pressed && styles.containerPressed,
      ]}
    >
      <View style={styles.leftRow}>
        <View style={[styles.iconBox, uploaded && styles.iconBoxUploaded]}>
          <Ionicons
            name={iconName}
            size={20}
            color={uploaded ? colors.success : colors.navy}
          />
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>

      {uploaded ? (
        <View style={styles.uploadedBadge}>
          <Ionicons name="checkmark-circle" size={18} color={colors.success} />
          <Text style={styles.uploadedText}>Subido</Text>
        </View>
      ) : (
        <View style={styles.pendingBadge}>
          <Ionicons name="cloud-upload-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.pendingText}>Subir</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: sizes.inputHeight,
    borderRadius: radii.input,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  containerUploaded: {
    borderColor: colors.success,
  },
  containerPressed: {
    opacity: 0.88,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxUploaded: {
    backgroundColor: colors.successBackground,
  },
  label: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.base,
    lineHeight: lineHeights.base,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  uploadedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.successBackground,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  uploadedText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    color: colors.success,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pendingText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
  },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontFamilies, fontSizes, lineHeights, radii, spacing } from '../theme';

interface TagChipProps {
  label: string;
  tone?: 'neutral' | 'urgent' | 'success' | 'warning';
}

const TONE_MAP = {
  neutral: {
    bg: colors.background,
    text: colors.textPrimary,
  },
  urgent: {
    bg: colors.urgentBackground,
    text: colors.urgentText,
  },
  success: {
    bg: colors.successBackground,
    text: colors.success,
  },
  warning: {
    bg: colors.warningBackground,
    text: colors.navy,
  },
} as const;

export function TagChip({ label, tone }: TagChipProps) {
  const resolvedTone =
    tone ?? (label.toLowerCase() === 'urgente' ? 'urgent' : 'neutral');
  const palette = TONE_MAP[resolvedTone];

  return (
    <View style={[styles.chip, { backgroundColor: palette.bg }]}>
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  label: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
  },
});

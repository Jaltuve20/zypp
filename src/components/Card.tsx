import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radii, shadows, spacing } from '../theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'white' | 'navy' | 'muted';
}

export function Card({ children, style, variant = 'white' }: CardProps) {
  return (
    <View
      style={[
        styles.base,
        variant === 'white' && styles.white,
        variant === 'navy' && styles.navy,
        variant === 'muted' && styles.muted,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.cardSurface,
    padding: spacing.lg,
  },
  white: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  navy: {
    backgroundColor: colors.navy,
    ...shadows.card,
  },
  muted: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

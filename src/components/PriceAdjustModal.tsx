import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  radii,
  spacing,
} from '../theme';
import { formatSoles, roundCurrency } from '../utils/pricing';
import { PrimaryButton } from './PrimaryButton';

interface PriceAdjustModalProps {
  visible: boolean;
  title: string;
  subtitle: string;
  initialPrice: number;
  minPrice?: number;
  minMessage?: string;
  confirmLabel?: string;
  onConfirm: (price: number) => void;
  onClose: () => void;
}

export function PriceAdjustModal({
  visible,
  title,
  subtitle,
  initialPrice,
  minPrice = 1,
  minMessage,
  confirmLabel = 'Enviar contraoferta',
  onConfirm,
  onClose,
}: PriceAdjustModalProps) {
  const [price, setPrice] = useState(initialPrice);
  const [minWarning, setMinWarning] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setPrice(initialPrice);
      setMinWarning(null);
    }
  }, [visible, initialPrice]);

  const handleDecrease = () => {
    const candidate = roundCurrency(price - 0.5);
    if (candidate < minPrice) {
      setPrice(minPrice);
      setMinWarning(
        minMessage ?? `El precio mínimo permitido es ${formatSoles(minPrice)} (S/ 0.80 por km).`
      );
      return;
    }
    setMinWarning(null);
    setPrice(candidate);
  };

  const handleIncrease = () => {
    setMinWarning(null);
    setPrice((prev) => roundCurrency(prev + 0.5));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button">
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          <Text style={styles.subtitle}>{subtitle}</Text>

          <View style={styles.stepperRow}>
            <Pressable
              onPress={handleDecrease}
              style={styles.stepButton}
              accessibilityRole="button"
              accessibilityLabel="Reducir precio"
            >
              <Ionicons name="remove" size={22} color={colors.navy} />
            </Pressable>

            <Text style={styles.priceText}>{formatSoles(price)}</Text>

            <Pressable
              onPress={handleIncrease}
              style={styles.stepButton}
              accessibilityRole="button"
              accessibilityLabel="Aumentar precio"
            >
              <Ionicons name="add" size={22} color={colors.navy} />
            </Pressable>
          </View>

          {minWarning ? (
            <View style={styles.warningBox}>
              <Text style={styles.warningText}>{minWarning}</Text>
            </View>
          ) : null}

          <PrimaryButton
            title={confirmLabel}
            onPress={() => onConfirm(price)}
            style={styles.confirmBtn}
          />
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
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.title,
    lineHeight: lineHeights.title,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: radii.input,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  stepButton: {
    width: 44,
    height: 44,
    borderRadius: radii.logo,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.brand,
    lineHeight: lineHeights.brand,
    color: colors.navy,
  },
  warningBox: {
    backgroundColor: colors.warningBackground,
    borderRadius: radii.sm,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  warningText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    color: colors.navy,
    textAlign: 'center',
  },
  confirmBtn: {
    width: '100%',
  },
});

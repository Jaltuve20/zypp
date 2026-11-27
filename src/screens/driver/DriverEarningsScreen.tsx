import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card, PrimaryButton } from '../../components';
import { useZypp } from '../../context/ZyppContext';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  radii,
  sizes,
  spacing,
} from '../../theme';
import { formatSoles } from '../../utils/pricing';

const RECHARGE_METHODS = ['Yape', 'Plin', 'Transferencia'] as const;
const RECHARGE_AMOUNTS = [20, 50, 100] as const;

export function DriverEarningsScreen() {
  const insets = useSafeAreaInsets();
  const {
    todayEarnings,
    weeklyEarnings,
    driverBalance,
    driverOnline,
    rechargeDriverBalance,
    simulateZeroBalance,
  } = useZypp();

  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [selectedMethod, setSelectedMethod] =
    useState<(typeof RECHARGE_METHODS)[number]>('Yape');
  const [selectedAmount, setSelectedAmount] =
    useState<(typeof RECHARGE_AMOUNTS)[number]>(20);
  const [feedback, setFeedback] = useState<string | null>(null);

  const maxBar = Math.max(...weeklyEarnings.map((item) => item.amount), 1);

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingTop: Math.max(insets.top + 16, 24) },
          ]}
        >
          <Text style={styles.title}>Ganancias y saldo</Text>

          {/* Ganancias de hoy y gráfico semanal */}
          <Card style={styles.earningsCard}>
            <Text style={styles.cardLabel}>Ganancias de hoy</Text>
            <Text style={styles.bigAmount}>{formatSoles(todayEarnings)}</Text>

            <View style={styles.chartContainer}>
              {weeklyEarnings.map((bar) => {
                const heightPercent = Math.max(
                  14,
                  Math.round((bar.amount / maxBar) * 100)
                );
                const isToday = bar.day === 'Hoy';

                return (
                  <View key={bar.day} style={styles.barColumn}>
                    <Text style={styles.barValue}>S/{bar.amount}</Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { height: `${heightPercent}%` },
                          isToday ? styles.barFillToday : styles.barFillNormal,
                        ]}
                      />
                    </View>
                    <Text
                      style={[
                        styles.barDay,
                        isToday && styles.barDayToday,
                      ]}
                    >
                      {bar.day}
                    </Text>
                  </View>
                );
              })}
            </View>
          </Card>

          {/* Saldo y comisión 10% */}
          <Card variant="navy" style={styles.balanceCard}>
            <View style={styles.balanceHeader}>
              <View>
                <Text style={styles.balanceLabel}>Saldo disponible</Text>
                <Text style={styles.balanceAmount}>
                  {formatSoles(driverBalance)}
                </Text>
              </View>

              <View
                style={[
                  styles.statusChip,
                  driverOnline ? styles.statusOn : styles.statusOff,
                ]}
              >
                <Text style={styles.statusChipText}>
                  {driverOnline ? 'En línea' : 'Fuera de línea'}
                </Text>
              </View>
            </View>

            <Text style={styles.commissionNote}>
              Se descuenta una comisión del 10% por cada pedido entregado. Si tu
              saldo llega a S/ 0.00 pasarás a Fuera de línea.
            </Text>

            <PrimaryButton
              title="Recargar"
              onPress={() => {
                setFeedback(null);
                setRechargeOpen(true);
              }}
            />

            <Pressable
              onPress={() => {
                simulateZeroBalance();
                setFeedback(
                  'Saldo en S/ 0.00. El interruptor pasó automáticamente a Fuera de línea.'
                );
              }}
              style={styles.demoZeroBtn}
              accessibilityRole="button"
            >
              <Text style={styles.demoZeroText}>
                Probar saldo S/ 0.00 (demo)
              </Text>
            </Pressable>
          </Card>

          {feedback ? (
            <View style={styles.feedbackBox}>
              <Text style={styles.feedbackText}>{feedback}</Text>
            </View>
          ) : null}
        </ScrollView>

        <Modal
          visible={rechargeOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setRechargeOpen(false)}
        >
          <Pressable
            style={styles.backdrop}
            onPress={() => setRechargeOpen(false)}
          >
            <Pressable
              style={styles.modalCard}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Recargar saldo</Text>
                <Pressable onPress={() => setRechargeOpen(false)}>
                  <Ionicons name="close" size={22} color={colors.textSecondary} />
                </Pressable>
              </View>

              <Text style={styles.modalLabel}>Método de pago (simulado)</Text>
              <View style={styles.optionsRow}>
                {RECHARGE_METHODS.map((method) => {
                  const active = method === selectedMethod;
                  return (
                    <Pressable
                      key={method}
                      onPress={() => setSelectedMethod(method)}
                      style={[
                        styles.optionChip,
                        active && styles.optionChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          active && styles.optionChipTextActive,
                        ]}
                      >
                        {method}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.modalLabel}>Monto</Text>
              <View style={styles.optionsRow}>
                {RECHARGE_AMOUNTS.map((amount) => {
                  const active = amount === selectedAmount;
                  return (
                    <Pressable
                      key={amount}
                      onPress={() => setSelectedAmount(amount)}
                      style={[
                        styles.optionChip,
                        active && styles.optionChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          active && styles.optionChipTextActive,
                        ]}
                      >
                        S/ {amount}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <PrimaryButton
                title={`Confirmar recarga S/ ${selectedAmount}`}
                onPress={() => {
                  rechargeDriverBalance(selectedAmount, selectedMethod);
                  setRechargeOpen(false);
                  setFeedback(
                    `Recarga de S/ ${selectedAmount}.00 con ${selectedMethod} aplicada correctamente.`
                  );
                }}
              />
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerViewport: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: sizes.maxAppWidth,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.cardPadding,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.registerTitle,
    lineHeight: lineHeights.registerTitle,
    color: colors.textPrimary,
  },
  earningsCard: {
    gap: spacing.md,
  },
  cardLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  bigAmount: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 30,
    color: colors.navy,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 136,
    paddingTop: spacing.md,
    gap: 6,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barValue: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 10,
    color: colors.textSecondary,
  },
  barTrack: {
    width: '100%',
    maxWidth: 26,
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.background,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: radii.sm,
  },
  barFillNormal: {
    backgroundColor: colors.navy,
  },
  barFillToday: {
    backgroundColor: colors.yellow,
  },
  barDay: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.textSecondary,
  },
  barDayToday: {
    fontFamily: fontFamilies.bold,
    color: colors.navy,
  },
  balanceCard: {
    gap: spacing.lg,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  balanceLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: 'rgba(255,255,255,0.75)',
  },
  balanceAmount: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 30,
    color: colors.yellow,
    marginTop: 2,
  },
  statusChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  statusOn: {
    backgroundColor: colors.success,
  },
  statusOff: {
    backgroundColor: '#475569',
  },
  statusChipText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    color: colors.white,
  },
  commissionNote: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  demoZeroBtn: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  demoZeroText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: 'rgba(255,255,255,0.7)',
    textDecorationLine: 'underline',
  },
  feedbackBox: {
    backgroundColor: colors.warningBackground,
    borderRadius: radii.input,
    padding: spacing.md,
  },
  feedbackText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.navy,
    textAlign: 'center',
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.cardPadding,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: spacing.cardPadding,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.title,
    color: colors.textPrimary,
  },
  modalLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  optionChip: {
    flex: 1,
    height: 42,
    borderRadius: radii.input,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionChipActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  optionChipText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    color: colors.textPrimary,
  },
  optionChipTextActive: {
    color: colors.white,
  },
});

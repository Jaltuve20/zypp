import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Card, PrimaryButton, ZyppMap } from '../../components';
import { useZypp } from '../../context/ZyppContext';
import {
  DEFAULT_ROUTE,
  DRIVER_DEFAULT_COORDINATE,
  ORDER_STATUS_STEPS,
} from '../../data/mockData';
import { RootStackParamList } from '../../navigation/types';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  radii,
  sizes,
  spacing,
} from '../../theme';
import { DRIVER_COMMISSION_RATE, formatSoles, roundCurrency } from '../../utils/pricing';

type Props = NativeStackScreenProps<RootStackParamList, 'EntregaRepartidor'>;

export function DriverDeliveryScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { activeDriverDelivery, advanceDriverDeliveryStatus } = useZypp();
  const [wentOfflineNotice, setWentOfflineNotice] = useState(false);

  const delivery = activeDriverDelivery;
  const statusIndex = delivery?.statusIndex ?? 0;
  const isDelivered = statusIndex === ORDER_STATUS_STEPS.length - 1;
  const agreedPrice = delivery?.agreedPrice ?? 20;
  const commission = roundCurrency(agreedPrice * DRIVER_COMMISSION_RATE);

  const handleAdvance = () => {
    const result = advanceDriverDeliveryStatus();
    if (result.wentOfflineDueToBalance) {
      setWentOfflineNotice(true);
    }
  };

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <ZyppMap
          height={195}
          pickupCoordinate={
            delivery?.order.pickupCoordinate ?? DEFAULT_ROUTE.pickupCoordinate
          }
          dropoffCoordinate={
            delivery?.order.dropoffCoordinate ?? DEFAULT_ROUTE.dropoffCoordinate
          }
          driverCoordinate={DRIVER_DEFAULT_COORDINATE}
          onBackPress={() => navigation.navigate('DriverTabs')}
          topOffset={Math.max(insets.top + 8, 14)}
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom + 16, 24) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <Text style={styles.title}>Entrega en curso</Text>
            <Text style={styles.priceBadge}>{formatSoles(agreedPrice)}</Text>
          </View>

          {delivery ? (
            <Card style={styles.infoCard}>
              <Text style={styles.routeTitle}>
                {delivery.order.pickupDistrict} →{' '}
                {delivery.order.dropoffDistrict}
              </Text>
              <Text style={styles.infoLine}>
                Recojo: {delivery.order.pickupAddress} (+51{' '}
                {delivery.order.senderPhone})
              </Text>
              <Text style={styles.infoLine}>
                Entrega: {delivery.order.dropoffAddress} (+51{' '}
                {delivery.order.receiverPhone})
              </Text>
            </Card>
          ) : null}

          <Card style={styles.stepsCard}>
            <Text style={styles.sectionTitle}>Progreso de entrega</Text>
            {ORDER_STATUS_STEPS.map((step, index) => {
              const reached = index <= statusIndex;
              return (
                <View key={step} style={styles.stepRow}>
                  <View
                    style={[
                      styles.stepDot,
                      reached ? styles.stepDotDone : styles.stepDotPending,
                    ]}
                  >
                    {reached ? (
                      <Ionicons name="checkmark" size={13} color={colors.white} />
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      reached ? styles.stepLabelActive : styles.stepLabelPending,
                    ]}
                  >
                    {step}
                  </Text>
                </View>
              );
            })}

            {!isDelivered ? (
              <PrimaryButton
                title="Avanzar estado"
                onPress={handleAdvance}
                style={styles.advanceBtn}
              />
            ) : null}
          </Card>

          {isDelivered ? (
            <Card style={styles.completedCard}>
              <Ionicons name="checkmark-circle" size={38} color={colors.success} />
              <Text style={styles.completedTitle}>¡Pedido entregado!</Text>
              <Text style={styles.completedSub}>
                Ganaste {formatSoles(agreedPrice)} y se descontó{' '}
                {formatSoles(commission)} (10% de comisión) de tu saldo.
              </Text>

              {wentOfflineNotice ? (
                <View style={styles.offlineAlert}>
                  <Text style={styles.offlineAlertText}>
                    Tu saldo llegó a S/ 0.00 y pasaste a Fuera de línea.
                  </Text>
                </View>
              ) : null}

              <PrimaryButton
                title="Volver a pedidos"
                onPress={() => navigation.navigate('DriverTabs')}
                style={styles.backBtn}
              />
            </Card>
          ) : null}
        </ScrollView>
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
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.cardPadding,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    lineHeight: lineHeights.title,
    color: colors.textPrimary,
  },
  priceBadge: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.lg,
    color: colors.navy,
    backgroundColor: colors.yellow,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  infoCard: {
    gap: 6,
  },
  routeTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
  },
  infoLine: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    color: colors.textSecondary,
  },
  stepsCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: {
    backgroundColor: colors.success,
  },
  stepDotPending: {
    backgroundColor: colors.border,
  },
  stepLabel: {
    fontSize: fontSizes.md,
  },
  stepLabelActive: {
    fontFamily: fontFamilies.bold,
    color: colors.textPrimary,
  },
  stepLabelPending: {
    fontFamily: fontFamilies.medium,
    color: colors.textSecondary,
  },
  advanceBtn: {
    marginTop: spacing.sm,
  },
  completedCard: {
    alignItems: 'center',
    gap: spacing.md,
  },
  completedTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.textPrimary,
  },
  completedSub: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  offlineAlert: {
    backgroundColor: colors.warningBackground,
    borderRadius: radii.sm,
    padding: spacing.md,
    width: '100%',
  },
  offlineAlertText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.navy,
    textAlign: 'center',
  },
  backBtn: {
    width: '100%',
    marginTop: spacing.xs,
  },
});

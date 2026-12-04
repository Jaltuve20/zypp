import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  Card,
  ConfirmDialog,
  DeliveryCountdown,
  OpenInMapsModal,
  PrimaryButton,
  ZyppMap,
} from '../../components';
import { useZypp } from '../../context/ZyppContext';
import {
  DEFAULT_ROUTE,
  DRIVER_DEFAULT_COORDINATE,
  ORDER_STATUS_STEPS,
  getOrderStops,
} from '../../data/mockData';
import { ARRIVAL_RADIUS_METERS, DEMO_MODE } from '../../config/appConfig';
import { useUserLocation } from '../../hooks/useUserLocation';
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
import { LatLng, estimateMinutesFromKm, haversineMeters } from '../../utils/directions';
import { DRIVER_COMMISSION_RATE, formatSoles, roundCurrency } from '../../utils/pricing';

type Props = NativeStackScreenProps<RootStackParamList, 'EntregaRepartidor'>;

interface NavTarget {
  label: string;
  address: string;
  coordinate: LatLng;
}

function formatDistance(meters: number) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

export function DriverDeliveryScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const {
    activeDriverDelivery,
    confirmClientAcceptedDriver,
    driverArrivedAtPickup,
    driverStartDelivery,
    driverCompleteStop,
  } = useZypp();
  const { coordinate: realCoordinate } = useUserLocation();

  const [wentOfflineNotice, setWentOfflineNotice] = useState(false);
  const [routeMinutes, setRouteMinutes] = useState<number | null>(null);
  const [navTarget, setNavTarget] = useState<NavTarget | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const delivery = activeDriverDelivery;
  const order = delivery?.order;
  const stops = order ? getOrderStops(order) : [];
  const statusIndex = delivery?.statusIndex ?? 0;
  const isDelivered = statusIndex === ORDER_STATUS_STEPS.length - 1;
  const clientAccepted = delivery?.clientAccepted ?? false;
  const agreedPrice = delivery?.agreedPrice ?? 20;
  const commission = roundCurrency(agreedPrice * DRIVER_COMMISSION_RATE);
  const completedStops = delivery?.completedStops ?? 0;
  const isLastStop = completedStops >= stops.length - 1;

  const pickupCoordinate = order?.pickupCoordinate ?? DEFAULT_ROUTE.pickupCoordinate;
  const driverCoordinate = realCoordinate ?? DRIVER_DEFAULT_COORDINATE;
  const distanceToPickup = haversineMeters(driverCoordinate, pickupCoordinate);
  const atPickup = distanceToPickup <= ARRIVAL_RADIUS_METERS;

  const minutesForRoute =
    routeMinutes ?? estimateMinutesFromKm(order?.deliveryDistanceKm ?? 3);

  const handleConfirmStop = () => {
    setConfirmOpen(false);
    const result = driverCompleteStop();
    if (result.wentOfflineDueToBalance) {
      setWentOfflineNotice(true);
    }
  };

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <ZyppMap
          height={Math.round(Math.min(Math.max(windowHeight * 0.4, 260), 460))}
          pickupCoordinate={pickupCoordinate}
          dropoffCoordinates={
            stops.length > 0
              ? stops.map((st) => st.coordinate)
              : [DEFAULT_ROUTE.dropoffCoordinate]
          }
          driverCoordinate={driverCoordinate}
          showLocateButton
          onBackPress={() => navigation.navigate('DriverTabs')}
          topOffset={Math.max(insets.top + 8, 14)}
          onRouteCalculated={({ durationMinutes }) => setRouteMinutes(durationMinutes)}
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

          {/* Esperando confirmación del cliente */}
          {delivery && !clientAccepted ? (
            <Card style={styles.waitingCard}>
              <Ionicons name="hourglass-outline" size={30} color={colors.navy} />
              <Text style={styles.waitingTitle}>Esperando al cliente</Text>
              <Text style={styles.waitingSub}>
                Cuando el cliente te acepte verás los números de teléfono y podrás
                abrir los puntos A y B en Maps o Waze.
              </Text>
              {DEMO_MODE ? (
                <PrimaryButton
                  title="Simular que el cliente me aceptó (demo)"
                  onPress={confirmClientAcceptedDriver}
                  style={styles.demoBtn}
                />
              ) : null}
            </Card>
          ) : null}

          {/* Datos del envío */}
          {delivery && order ? (
            <Card style={styles.infoCard}>
              <Text style={styles.routeTitle}>
                {order.pickupDistrict} → {order.dropoffDistrict}
              </Text>

              <Text style={styles.infoLine}>
                <Text style={styles.infoBold}>Punto A · Recojo: </Text>
                {order.pickupAddress}
              </Text>
              {clientAccepted ? (
                <Text style={styles.infoLine}>
                  <Text style={styles.infoBold}>Quien entrega: </Text>+51{' '}
                  {order.senderPhone}
                </Text>
              ) : null}

              {stops.map((stop, index) => (
                <View key={stop.id} style={styles.stopBlock}>
                  <Text style={styles.infoLine}>
                    <Text style={styles.infoBold}>
                      {stops.length > 1
                        ? `Entrega ${index + 1} (B${index + 1}): `
                        : 'Punto B · Entrega: '}
                    </Text>
                    {stop.address}
                    {index < completedStops ? '  ✓' : ''}
                  </Text>
                  {clientAccepted ? (
                    <Text style={styles.infoLine}>
                      <Text style={styles.infoBold}>Quien recibe: </Text>+51{' '}
                      {stop.phone}
                    </Text>
                  ) : null}
                </View>
              ))}

              {!clientAccepted ? (
                <View style={styles.lockedBox}>
                  <Ionicons name="lock-closed-outline" size={16} color={colors.navy} />
                  <Text style={styles.lockedText}>
                    Los teléfonos se muestran cuando el cliente te acepte.
                  </Text>
                </View>
              ) : null}

              <Pressable
                onPress={() =>
                  navigation.navigate('ChatPedido', {
                    orderId: order.id,
                    counterpartName: order.clientName,
                    counterpartInitials: order.clientInitials,
                  })
                }
                style={styles.chatButton}
                accessibilityRole="button"
              >
                <Ionicons name="chatbubble-outline" size={18} color={colors.navy} />
                <Text style={styles.chatButtonText}>Chat con el cliente</Text>
              </Pressable>
            </Card>
          ) : null}

          {/* Abrir en Maps / Waze */}
          {delivery && order && clientAccepted && !isDelivered ? (
            <Card style={styles.navCard}>
              <Text style={styles.sectionTitle}>Navegar con Maps o Waze</Text>
              <View style={styles.navRow}>
                <Pressable
                  onPress={() =>
                    setNavTarget({
                      label: 'punto A',
                      address: order.pickupAddress,
                      coordinate: order.pickupCoordinate,
                    })
                  }
                  style={styles.navBtn}
                  accessibilityRole="button"
                >
                  <Ionicons name="navigate" size={18} color={colors.navy} />
                  <Text style={styles.navBtnText}>Abrir punto A</Text>
                </Pressable>

                {stops.length === 1 ? (
                  <Pressable
                    onPress={() =>
                      setNavTarget({
                        label: 'punto B',
                        address: stops[0].address,
                        coordinate: stops[0].coordinate,
                      })
                    }
                    style={styles.navBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="navigate" size={18} color={colors.navy} />
                    <Text style={styles.navBtnText}>Abrir punto B</Text>
                  </Pressable>
                ) : null}
              </View>

              {stops.length > 1 ? (
                <View style={styles.navRowWrap}>
                  {stops.map((stop, index) => (
                    <Pressable
                      key={stop.id}
                      onPress={() =>
                        setNavTarget({
                          label: `punto B${index + 1}`,
                          address: stop.address,
                          coordinate: stop.coordinate,
                        })
                      }
                      style={styles.navBtnSmall}
                      accessibilityRole="button"
                    >
                      <Ionicons name="navigate" size={16} color={colors.navy} />
                      <Text style={styles.navBtnText}>Abrir punto B{index + 1}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </Card>
          ) : null}

          {/* Acciones del estado del envío (las controla el repartidor) */}
          {delivery && clientAccepted && !isDelivered ? (
            <Card style={styles.actionCard}>
              {statusIndex === 0 ? (
                <>
                  <Text style={styles.sectionTitle}>Ve al punto de recojo</Text>
                  <Text style={styles.actionHint}>
                    Estás a {formatDistance(distanceToPickup)} del punto A.
                    {atPickup
                      ? ' ¡Ya llegaste!'
                      : ` Acércate a menos de ${ARRIVAL_RADIUS_METERS} m para habilitar el botón.`}
                  </Text>
                  <PrimaryButton
                    title="Ya me encuentro aquí"
                    disabled={!atPickup}
                    onPress={driverArrivedAtPickup}
                  />
                  {DEMO_MODE && !atPickup ? (
                    <Pressable
                      onPress={driverArrivedAtPickup}
                      style={styles.demoLink}
                      accessibilityRole="button"
                    >
                      <Text style={styles.demoLinkText}>Simular llegada (demo)</Text>
                    </Pressable>
                  ) : null}
                </>
              ) : null}

              {statusIndex === 1 ? (
                <>
                  <Text style={styles.sectionTitle}>Llegaste al recojo</Text>
                  <Text style={styles.actionHint}>
                    Ya avisamos al cliente. Cuando tengas el pedido, inicia la entrega:
                    se activa el cronómetro con el tiempo de la ruta + 5 minutos.
                  </Text>
                  <PrimaryButton
                    title="Iniciar entrega"
                    onPress={() => driverStartDelivery(minutesForRoute)}
                  />
                </>
              ) : null}

              {statusIndex === 2 ? (
                <>
                  {delivery.deliveryEndsAt && delivery.deliveryTotalMinutes ? (
                    <DeliveryCountdown
                      endsAt={delivery.deliveryEndsAt}
                      totalMinutes={delivery.deliveryTotalMinutes}
                    />
                  ) : null}
                  <Text style={styles.actionHint}>
                    {stops.length > 1
                      ? `Entregas realizadas: ${completedStops} de ${stops.length}.`
                      : 'Cuando entregues el pedido, finaliza la orden.'}
                  </Text>
                  <PrimaryButton
                    title={
                      isLastStop
                        ? 'Entregado'
                        : `Entregado (punto ${completedStops + 1} de ${stops.length})`
                    }
                    onPress={() => setConfirmOpen(true)}
                  />
                </>
              ) : null}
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

        <OpenInMapsModal
          visible={navTarget !== null}
          label={navTarget?.label ?? ''}
          address={navTarget?.address}
          coordinate={navTarget?.coordinate ?? null}
          onClose={() => setNavTarget(null)}
        />

        <ConfirmDialog
          visible={confirmOpen}
          title={
            isLastStop
              ? '¿Seguro que deseas finalizar la orden?'
              : `¿Confirmas la entrega del punto ${completedStops + 1}?`
          }
          message={
            isLastStop
              ? 'Al finalizar, el pedido se marca como entregado y se descuenta la comisión.'
              : undefined
          }
          confirmLabel={isLastStop ? 'Sí, finalizar' : 'Sí, entregado'}
          onConfirm={handleConfirmStop}
          onCancel={() => setConfirmOpen(false)}
        />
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
  chatButton: {
    height: sizes.buttonCompactHeight,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  chatButtonText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  infoBold: {
    fontFamily: fontFamilies.bold,
    color: colors.navy,
  },
  stopBlock: {
    gap: 2,
  },
  waitingCard: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningBackground,
  },
  waitingTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.lg,
    color: colors.navy,
  },
  waitingSub: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.navy,
    textAlign: 'center',
  },
  demoBtn: {
    width: '100%',
    marginTop: spacing.sm,
  },
  lockedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningBackground,
    borderRadius: radii.sm,
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  lockedText: {
    flex: 1,
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    color: colors.navy,
  },
  navCard: {
    gap: spacing.md,
  },
  navRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  navRowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  navBtn: {
    flex: 1,
    height: sizes.buttonCompactHeight,
    borderRadius: radii.button,
    backgroundColor: colors.yellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  navBtnSmall: {
    height: 42,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.button,
    backgroundColor: colors.yellow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  navBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  actionCard: {
    gap: spacing.md,
  },
  actionHint: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
  },
  demoLink: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  demoLinkText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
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

import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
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
import { AvatarBadge, PriceAdjustModal, TagChip, ZyppMap } from '../../components';
import { PROPOSAL_SECONDS, useZypp } from '../../context/ZyppContext';
import { DEMO_MODE } from '../../config/appConfig';
import {
  DRIVER_DEFAULT_COORDINATE,
  INITIAL_DRIVER_ORDERS,
  getOrderStops,
} from '../../data/mockData';
import { RootStackParamList } from '../../navigation/types';
import { colors, fontFamilies, fontSizes, radii, sizes, spacing } from '../../theme';
import { formatKm, formatSoles, roundCurrency } from '../../utils/pricing';

type Props = NativeStackScreenProps<RootStackParamList, 'DetallePedidoRepartidor'>;

// Tarifas rápidas: +10%, +20%, +30%, +40% sobre el precio del cliente
const QUICK_RAISES = [0.1, 0.2, 0.3, 0.4];

export function DriverOrderDetailScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const {
    availableDriverOrders,
    driverProposal,
    sendDriverProposal,
    cancelDriverProposal,
    clientAcceptDriverProposal,
    consumeDriverProposal,
  } = useZypp();

  const order =
    availableDriverOrders.find((o) => o.id === route.params.orderId) ??
    INITIAL_DRIVER_ORDERS[0];

  const [proposedPrice, setProposedPrice] = useState(order.price);
  const [deliveryDistanceKm, setDeliveryDistanceKm] = useState(order.deliveryDistanceKm);
  const [counterOpen, setCounterOpen] = useState(false);

  const stops = getOrderStops(order);
  const totalKm = order.pickupDistanceKm + deliveryDistanceKm;
  const ratePerKm = roundCurrency(proposedPrice / Math.max(totalKm, 0.1));
  const mapHeight = Math.round(Math.min(Math.max(windowHeight * 0.46, 280), 520));

  const waiting =
    driverProposal?.status === 'waiting' && driverProposal.order.id === order.id;
  const [progress] = useState(() => new Animated.Value(1));

  // Al entrar: si quedó una solicitud vieja (vencida/aceptada), se limpia
  useEffect(() => {
    if (driverProposal && driverProposal.status !== 'waiting') {
      consumeDriverProposal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Barra de 10 segundos
  useEffect(() => {
    if (!waiting || !driverProposal) return;
    const remaining = Math.max(0, driverProposal.expiresAt - Date.now());
    progress.setValue(remaining / (PROPOSAL_SECONDS * 1000));
    Animated.timing(progress, {
      toValue: 0,
      duration: remaining,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
    return () => progress.stopAnimation();
  }, [waiting, driverProposal, progress]);

  // Resultado: el cliente aceptó -> entrega. No respondió -> vuelve atrás.
  useEffect(() => {
    if (!driverProposal || driverProposal.order.id !== order.id) return;
    if (driverProposal.status === 'accepted') {
      consumeDriverProposal();
      navigation.replace('EntregaRepartidor');
    } else if (driverProposal.status === 'expired') {
      consumeDriverProposal();
      navigation.goBack();
    }
  }, [driverProposal, order.id, consumeDriverProposal, navigation]);

  const handleAccept = () => {
    sendDriverProposal(order, proposedPrice);
  };

  // Ignorar solo regresa a la lista (no borra la solicitud)
  const handleIgnore = () => {
    if (waiting) cancelDriverProposal();
    navigation.goBack();
  };

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="light" />
      <View style={styles.appFrame}>
        <ZyppMap
          height={mapHeight}
          pickupCoordinate={order.pickupCoordinate}
          dropoffCoordinates={stops.map((st) => st.coordinate)}
          driverCoordinate={DRIVER_DEFAULT_COORDINATE}
          onRouteCalculated={({ distanceKm }) => setDeliveryDistanceKm(distanceKm)}
        />

        {waiting ? (
          <View
            pointerEvents="none"
            style={[styles.waitOverlay, { height: mapHeight }]}
          >
            <Text style={styles.waitText}>
              Ofreciendo tu tarifa {formatSoles(driverProposal?.price ?? proposedPrice)}.
              {'\n'}Espera la respuesta
            </Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleIgnore}
          style={[styles.ignorePill, { top: Math.max(insets.top + 8, 14) }]}
          accessibilityRole="button"
        >
          <Ionicons name="close" size={20} color={colors.white} />
          <Text style={styles.ignoreText}>Ignorar oferta</Text>
        </Pressable>

        <Pressable
          onPress={handleIgnore}
          style={[styles.backCircle, { top: Math.max(insets.top + 8, 14) }]}
          accessibilityRole="button"
          accessibilityLabel="Volver"
        >
          <Ionicons name="arrow-back" size={20} color={colors.navy} />
        </Pressable>

        {/* Panel oscuro inferior */}
        <View style={styles.panel}>
          <ScrollView
            style={styles.panelScroll}
            contentContainerStyle={styles.panelContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topRow}>
              <View style={styles.clientCol}>
                <AvatarBadge
                  initials={order.clientInitials}
                  backgroundColor={order.clientAvatarColor}
                  size={50}
                />
                <Text style={styles.clientName} numberOfLines={1}>
                  {order.clientName}
                </Text>
                <Text style={styles.clientMeta}>
                  ★ {order.clientRating.toFixed(1)} ({order.clientOrders})
                </Text>
              </View>

              <View style={styles.routeCol}>
                <View style={styles.addrRow}>
                  <View style={[styles.dot, { backgroundColor: colors.yellow }]} />
                  <Text style={styles.addrMain} numberOfLines={2}>
                    {order.pickupAddress}
                  </Text>
                </View>
                {stops.map((stop, i) => (
                  <View key={stop.id} style={styles.addrRow}>
                    <View style={[styles.dot, styles.dotSquare]} />
                    <Text style={styles.addrSub} numberOfLines={2}>
                      {stops.length > 1 ? `${i + 1}. ` : ''}
                      {stop.address}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.price}>{formatSoles(order.price)}</Text>
              <Text style={styles.rate}>
                {formatSoles(ratePerKm)}/km · ~{formatKm(totalKm)}
              </Text>
            </View>

            <View style={styles.kmRow}>
              <Text style={styles.kmText}>A {formatKm(order.pickupDistanceKm)} hasta el recojo</Text>
              <Text style={styles.kmText}>Ruta {formatKm(deliveryDistanceKm)}</Text>
            </View>

            <View style={styles.tagsRow}>
              {order.tags.map((tag) => (
                <TagChip key={tag} label={tag} tone={tag === 'Urgente' ? 'urgent' : 'warning'} />
              ))}
            </View>
            <Text style={styles.desc}>{order.description}</Text>

            <View style={styles.lockedBox}>
              <Ionicons name="lock-closed-outline" size={15} color={colors.textOnDark} />
              <Text style={styles.lockedText}>
                Los teléfonos se mostrarán cuando el cliente te acepte.
              </Text>
            </View>
          </ScrollView>

          {waiting ? (
            <View
              style={[styles.footer, { paddingBottom: Math.max(insets.bottom + 8, 16) }]}
            >
              <View style={styles.progressTrack}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      }),
                    },
                  ]}
                />
              </View>
              <Text style={styles.offerLabel}>Esperando la confirmación del cliente…</Text>
              <Pressable onPress={cancelDriverProposal} accessibilityRole="button">
                <Text style={styles.cancelLink}>Cancelar oferta</Text>
              </Pressable>
              {DEMO_MODE ? (
                <Pressable onPress={clientAcceptDriverProposal} accessibilityRole="button">
                  <Text style={styles.cancelLink}>Simular que el cliente aceptó (demo)</Text>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom + 8, 16) }]}>
              <Pressable
                onPress={handleAccept}
                style={styles.acceptBtn}
                accessibilityRole="button"
              >
                <Text style={styles.acceptText}>Aceptar por {formatSoles(proposedPrice)}</Text>
              </Pressable>

              <Text style={styles.offerLabel}>
                Ofrece tu tarifa (mínimo {formatSoles(order.price)})
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                {QUICK_RAISES.map((r) => {
                  const value = roundCurrency(order.price * (1 + r));
                  const selected = proposedPrice === value;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => setProposedPrice(selected ? order.price : value)}
                      style={[styles.chip, selected && styles.chipSelected]}
                      accessibilityRole="button"
                    >
                      <Text style={styles.chipText}>{formatSoles(value)}</Text>
                    </Pressable>
                  );
                })}
                <Pressable
                  onPress={() => setCounterOpen(true)}
                  style={styles.chipOutline}
                  accessibilityRole="button"
                >
                  <Text style={styles.chipOutlineText}>Otra tarifa</Text>
                </Pressable>
              </ScrollView>
            </View>
          )}
        </View>

        <PriceAdjustModal
          visible={counterOpen}
          title="Contraofertar pedido"
          subtitle="Propón un nuevo monto para este envío."
          initialPrice={proposedPrice}
          minPrice={order.price}
          minMessage={`No puedes ofrecer menos de lo que pidió el cliente (${formatSoles(order.price)}).`}
          confirmLabel="Aplicar monto"
          onClose={() => setCounterOpen(false)}
          onConfirm={(newPrice) => {
            setProposedPrice(newPrice);
            setCounterOpen(false);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  waitOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(11,18,32,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  waitText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 24,
    lineHeight: 32,
    color: colors.white,
    textAlign: 'center',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.15)',
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: colors.yellow,
  },
  cancelLink: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.sm,
    color: colors.textOnDark,
    textAlign: 'center',
    textDecorationLine: 'underline',
    paddingVertical: 4,
  },
  outerViewport: { flex: 1, backgroundColor: colors.navy, alignItems: 'center' },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: sizes.maxAppWidth,
    backgroundColor: colors.navy,
  },
  ignorePill: {
    position: 'absolute',
    left: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(11,18,32,0.85)',
  },
  ignoreText: { fontFamily: fontFamilies.bold, fontSize: fontSizes.md, color: colors.white },
  backCircle: {
    position: 'absolute',
    left: spacing.lg,
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    flex: 1,
    marginTop: -22,
    backgroundColor: colors.navy,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    overflow: 'hidden',
  },
  panelScroll: { flex: 1 },
  panelContent: { padding: spacing.cardPadding, gap: spacing.md },
  topRow: { flexDirection: 'row', gap: spacing.md },
  clientCol: { width: 78, alignItems: 'center', gap: 2 },
  clientName: { fontFamily: fontFamilies.bold, fontSize: fontSizes.xs, color: colors.textOnDark },
  clientMeta: { fontFamily: fontFamilies.medium, fontSize: 11, color: 'rgba(255,255,255,0.8)' },
  routeCol: { flex: 1, gap: spacing.sm },
  addrRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 3 },
  dotSquare: { borderRadius: 3, backgroundColor: colors.white },
  addrMain: {
    flex: 1,
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.base,
    color: colors.textOnDark,
  },
  addrSub: {
    flex: 1,
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.md,
    color: 'rgba(255,255,255,0.85)',
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  price: { fontFamily: fontFamilies.extraBold, fontSize: 26, color: colors.textOnDark },
  rate: { fontFamily: fontFamilies.semiBold, fontSize: fontSizes.sm, color: 'rgba(255,255,255,0.85)' },
  kmRow: { flexDirection: 'row', justifyContent: 'space-between' },
  kmText: { fontFamily: fontFamilies.medium, fontSize: fontSizes.xs, color: 'rgba(255,255,255,0.7)' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  desc: { fontFamily: fontFamilies.bold, fontSize: fontSizes.base, color: colors.textOnDark },
  lockedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: radii.sm,
    padding: spacing.md,
  },
  lockedText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.textOnDark,
  },
  footer: {
    paddingHorizontal: spacing.cardPadding,
    paddingTop: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.navy,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  acceptBtn: {
    height: 56,
    borderRadius: radii.button,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptText: { fontFamily: fontFamilies.extraBold, fontSize: fontSizes.lg, color: colors.navy },
  offerLabel: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.sm,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  chipsRow: { gap: spacing.sm, paddingRight: spacing.lg },
  chip: {
    height: 46,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.button,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.85,
  },
  chipSelected: { opacity: 1, borderWidth: 3, borderColor: colors.white },
  chipText: { fontFamily: fontFamilies.bold, fontSize: fontSizes.base, color: colors.navy },
  chipOutline: {
    height: 46,
    paddingHorizontal: spacing.xl,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOutlineText: { fontFamily: fontFamilies.bold, fontSize: fontSizes.base, color: colors.yellow },
});

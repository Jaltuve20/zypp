import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  AvatarBadge,
  Card,
  DriverMetaInfo,
  PriceAdjustModal,
  ZyppMap,
} from '../../components';
import { useZypp } from '../../context/ZyppContext';
import { DEFAULT_ROUTE, DriverProfileData } from '../../data/mockData';
import { OFFER_COUNTDOWN_SECONDS } from '../../config/appConfig';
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
import { calculateMinimumPrice, formatSoles, roundCurrency } from '../../utils/pricing';

type Props = NativeStackScreenProps<RootStackParamList, 'Ofertas'>;

export function OffersScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const {
    activeClientOrder,
    nearbyOfferDrivers,
    acceptDriverOffer,
    updateClientOfferInOffers,
    driverProposal,
    clientAcceptDriverProposal,
  } = useZypp();

  // Oferta real de un repartidor para este pedido (llega cuando él ofrece su tarifa)
  const liveProposal =
    driverProposal?.status === 'waiting' &&
    driverProposal.order.id === activeClientOrder?.id
      ? driverProposal
      : null;

  const distanceKm = activeClientOrder?.distanceKm ?? DEFAULT_ROUTE.distanceKm;
  const minPrice = calculateMinimumPrice(distanceKm);
  const currentOffer = activeClientOrder?.offerPrice ?? DEFAULT_ROUTE.initialOffer;

  const [secondsLeft, setSecondsLeft] = useState(OFFER_COUNTDOWN_SECONDS);
  const [counterDriver, setCounterDriver] = useState<DriverProfileData | null>(null);
  const [raiseOpen, setRaiseOpen] = useState(false);
  const timeIsUp = secondsLeft === 0;

  // El contador baja hasta 0 y se detiene (ya no vuelve a empezar solo)
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedCountdown = `0:${secondsLeft.toString().padStart(2, '0')}`;

  const getDriverOfferPrice = (index: number) => {
    const delta = index === 1 ? 1.0 : index === 2 ? 0.5 : 0;
    return Math.max(minPrice, roundCurrency(currentOffer + delta));
  };

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <ZyppMap
          height={Math.round(Math.min(Math.max(windowHeight * 0.34, 240), 400))}
          pickupCoordinate={
            activeClientOrder?.pickupCoordinate ?? DEFAULT_ROUTE.pickupCoordinate
          }
          dropoffCoordinates={
            activeClientOrder?.stops.map((st) => st.coordinate) ?? [
              DEFAULT_ROUTE.dropoffCoordinate,
            ]
          }
          nearbyDrivers={nearbyOfferDrivers.map((d) => ({
            id: d.id,
            name: d.name,
            coordinate: d.coordinate,
          }))}
          onBackPress={() => navigation.goBack()}
          topOffset={Math.max(insets.top + 8, 14)}
        />

        <ScrollView
          style={styles.body}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom + 16, 24) },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>
                {nearbyOfferDrivers.length} ofertas para ti
              </Text>
              <Text style={styles.subtitle}>
                Tu oferta: {formatSoles(currentOffer)} · radio 7 km
              </Text>
            </View>

            <View style={[styles.timerPill, timeIsUp && styles.timerPillUp]}>
              <Ionicons name="time-outline" size={16} color={colors.navy} />
              <Text style={styles.timerText}>{formattedCountdown}</Text>
            </View>
          </View>

          {timeIsUp ? (
            <View style={styles.raiseBox}>
              <Ionicons name="trending-up" size={22} color={colors.navy} />
              <View style={styles.raiseTextCol}>
                <Text style={styles.raiseText}>
                  Intenta aumentar tu tarifa para que los conductores la tomen más
                  rápido
                </Text>
                <Pressable
                  onPress={() => setRaiseOpen(true)}
                  style={styles.raiseBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.raiseBtnText}>Aumentar tarifa</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {liveProposal ? (
            <Card style={styles.liveCard}>
              <Text style={styles.liveBadge}>Nueva oferta de repartidor</Text>
              <View style={styles.driverRow}>
                <AvatarBadge
                  initials={liveProposal.driver.initials}
                  backgroundColor={liveProposal.driver.avatarColor}
                  size={46}
                />
                <View style={styles.driverInfo}>
                  <Text style={styles.driverName}>{liveProposal.driver.name}</Text>
                  <DriverMetaInfo driver={liveProposal.driver} />
                </View>
                <Text style={styles.offerPrice}>{formatSoles(liveProposal.price)}</Text>
              </View>
              <Pressable
                onPress={() => {
                  clientAcceptDriverProposal();
                  navigation.navigate('SeguimientoPedido');
                }}
                style={styles.acceptBtn}
                accessibilityRole="button"
              >
                <Text style={styles.acceptBtnText}>
                  Aceptar por {formatSoles(liveProposal.price)}
                </Text>
              </Pressable>
            </Card>
          ) : null}

          <View style={styles.list}>
            {nearbyOfferDrivers.map((driver, index) => {
              const offerPrice = getDriverOfferPrice(index);

              return (
                <Card key={driver.id} style={styles.offerCard}>
                  <View style={styles.driverRow}>
                    <AvatarBadge
                      initials={driver.initials}
                      backgroundColor={driver.avatarColor}
                      size={46}
                    />

                    <View style={styles.driverInfo}>
                      <View style={styles.nameRow}>
                        <Text style={styles.driverName}>{driver.name}</Text>
                        <Ionicons
                          name="shield-checkmark"
                          size={16}
                          color={colors.success}
                        />
                      </View>

                      <DriverMetaInfo driver={driver} />
                    </View>

                    <Text style={styles.offerPrice}>
                      {formatSoles(offerPrice)}
                    </Text>
                  </View>

                  <View style={styles.actionsRow}>
                    <Pressable
                      onPress={() => setCounterDriver(driver)}
                      style={styles.counterBtn}
                      accessibilityRole="button"
                    >
                      <Text style={styles.counterBtnText}>Contraofertar</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        acceptDriverOffer(driver, offerPrice);
                        navigation.navigate('SeguimientoPedido');
                      }}
                      style={styles.acceptBtn}
                      accessibilityRole="button"
                    >
                      <Text style={styles.acceptBtnText}>Aceptar</Text>
                    </Pressable>
                  </View>
                </Card>
              );
            })}
          </View>
        </ScrollView>

        <PriceAdjustModal
          visible={raiseOpen}
          title="Aumentar tarifa"
          subtitle="Una tarifa más alta hace que los conductores tomen tu pedido más rápido."
          initialPrice={roundCurrency(currentOffer + 1)}
          minPrice={minPrice}
          confirmLabel="Aumentar y buscar de nuevo"
          onClose={() => setRaiseOpen(false)}
          onConfirm={(newPrice) => {
            updateClientOfferInOffers(newPrice);
            setSecondsLeft(OFFER_COUNTDOWN_SECONDS);
            setRaiseOpen(false);
          }}
        />

        <PriceAdjustModal
          visible={counterDriver !== null}
          title="Contraofertar"
          subtitle={`Ajusta tu oferta para ${counterDriver?.name ?? 'el repartidor'}.`}
          initialPrice={currentOffer}
          minPrice={minPrice}
          confirmLabel="Actualizar oferta"
          onClose={() => setCounterDriver(null)}
          onConfirm={(newPrice) => {
            updateClientOfferInOffers(newPrice);
            setSecondsLeft(OFFER_COUNTDOWN_SECONDS);
            setCounterDriver(null);
          }}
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
  body: {
    flex: 1,
  },
  content: {
    padding: spacing.cardPadding,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    lineHeight: lineHeights.title,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.warningBackground,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  timerText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  timerPillUp: {
    backgroundColor: colors.errorBackground,
  },
  raiseBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.warningBackground,
    borderRadius: radii.input,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  raiseTextCol: {
    flex: 1,
    gap: spacing.md,
  },
  raiseText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.navy,
  },
  raiseBtn: {
    alignSelf: 'flex-start',
    height: 38,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.button,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  raiseBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    color: colors.navy,
  },
  liveCard: {
    gap: spacing.md,
    borderWidth: 2,
    borderColor: colors.yellow,
    marginBottom: spacing.lg,
  },
  liveBadge: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.sm,
    color: colors.navy,
  },
  list: {
    gap: spacing.lg,
  },
  offerCard: {
    gap: spacing.lg,
  },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  driverInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  driverName: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.lg,
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  metaText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  offerPrice: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.navy,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  counterBtn: {
    flex: 1,
    height: sizes.buttonCompactHeight,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.navy,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  acceptBtn: {
    flex: 1,
    height: sizes.buttonCompactHeight,
    borderRadius: radii.button,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
});

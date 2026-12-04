import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  AvatarBadge,
  Card,
  ComingSoonModal,
  DeliveryCountdown,
  DriverMetaInfo,
  PrimaryButton,
  ZyppMap,
} from '../../components';
import { useZypp } from '../../context/ZyppContext';
import {
  DEFAULT_ROUTE,
  INITIAL_DRIVERS,
  ORDER_STATUS_STEPS,
} from '../../data/mockData';
import { DEMO_MODE } from '../../config/appConfig';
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
import { formatSoles } from '../../utils/pricing';

type Props = NativeStackScreenProps<RootStackParamList, 'SeguimientoPedido'>;

export function OrderTrackingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const {
    activeClientOrder,
    drivers,
    advanceClientOrderStatus,
    rateClientOrder,
    saveDriverToFavorites,
  } = useZypp();

  const [comingSoonText, setComingSoonText] = useState<string | null>(null);

  const driverFromOrder = activeClientOrder?.driver ?? INITIAL_DRIVERS[0];
  const liveDriver =
    drivers.find((d) => d.id === driverFromOrder.id) ?? driverFromOrder;

  const statusIndex = activeClientOrder?.statusIndex ?? 0;
  const isDelivered = statusIndex === ORDER_STATUS_STEPS.length - 1;
  const currentRating = activeClientOrder?.rating ?? 0;
  const isAlreadyFavoriteOrPending = liveDriver.isFavorite;

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <ZyppMap
          height={Math.round(Math.min(Math.max(windowHeight * 0.4, 260), 460))}
          pickupCoordinate={
            activeClientOrder?.pickupCoordinate ?? DEFAULT_ROUTE.pickupCoordinate
          }
          dropoffCoordinates={
            activeClientOrder?.stops.map((st) => st.coordinate) ?? [
              DEFAULT_ROUTE.dropoffCoordinate,
            ]
          }
          driverCoordinate={liveDriver.coordinate}
          onBackPress={() => navigation.navigate('ClientTabs')}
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
            <Text style={styles.title}>Pedido confirmado</Text>
            <Text style={styles.priceBadge}>
              {formatSoles(activeClientOrder?.offerPrice ?? 10)}
            </Text>
          </View>

          {/* Tarjeta del repartidor */}
          <Card style={styles.driverCard}>
            <View style={styles.driverRow}>
              <AvatarBadge
                initials={liveDriver.initials}
                backgroundColor={liveDriver.avatarColor}
                size={48}
                status="online"
              />
              <View style={styles.driverInfo}>
                <View style={styles.nameRow}>
                  <Text style={styles.driverName}>{liveDriver.name}</Text>
                  <Ionicons
                    name="shield-checkmark"
                    size={16}
                    color={colors.success}
                  />
                </View>
                <DriverMetaInfo driver={liveDriver} />
              </View>
            </View>

            <View style={styles.contactActions}>
              <Pressable
                onPress={() =>
                  setComingSoonText('Las llamadas desde la app estarán disponibles próximamente.')
                }
                style={styles.contactButton}
                accessibilityRole="button"
              >
                <Ionicons name="call-outline" size={18} color={colors.navy} />
                <Text style={styles.contactText}>Llamar</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  if (activeClientOrder?.id) {
                    navigation.navigate('ChatPedido', {
                      orderId: activeClientOrder.id,
                      counterpartName: liveDriver.name,
                      counterpartInitials: liveDriver.initials,
                    });
                  }
                }}
                style={styles.contactButton}
                accessibilityRole="button"
              >
                <Ionicons name="chatbubble-outline" size={18} color={colors.navy} />
                <Text style={styles.contactText}>Chat</Text>
              </Pressable>
            </View>
          </Card>

          {/* Cronómetro: arranca cuando el repartidor pulsa "Iniciar entrega" */}
          {statusIndex === 2 &&
          activeClientOrder?.deliveryEndsAt &&
          activeClientOrder.deliveryTotalMinutes ? (
            <DeliveryCountdown
              endsAt={activeClientOrder.deliveryEndsAt}
              totalMinutes={activeClientOrder.deliveryTotalMinutes}
              title="Tu pedido llega en"
            />
          ) : null}

          {/* Estados del pedido */}
          <Card style={styles.stepsCard}>
            <Text style={styles.sectionTitle}>Estado del envío</Text>

            {ORDER_STATUS_STEPS.map((step, index) => {
              const reached = index <= statusIndex;
              const isCurrent = index === statusIndex;

              return (
                <View key={step} style={styles.stepRow}>
                  <View
                    style={[
                      styles.stepDot,
                      reached ? styles.stepDotDone : styles.stepDotPending,
                      isCurrent && styles.stepDotCurrent,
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
              <Text style={styles.waitingText}>
                El repartidor actualiza el estado de tu envío.
              </Text>
            ) : null}

            {!isDelivered && DEMO_MODE ? (
              <PrimaryButton
                title="Avanzar estado (solo demo)"
                onPress={advanceClientOrderStatus}
                style={styles.advanceBtn}
              />
            ) : null}
          </Card>

          {/* Calificación y Guardar en favoritos al entregar */}
          {isDelivered ? (
            <Card style={styles.ratingCard}>
              <Text style={styles.ratingTitle}>
                ¡Tu pedido fue entregado! Califica a {liveDriver.name}
              </Text>

              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Pressable
                    key={star}
                    onPress={() => rateClientOrder(star)}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Calificar con ${star} estrellas`}
                  >
                    <Ionicons
                      name={star <= currentRating ? 'star' : 'star-outline'}
                      size={32}
                      color={star <= currentRating ? colors.yellow : colors.border}
                    />
                  </Pressable>
                ))}
              </View>

              {currentRating > 0 ? (
                <Text style={styles.ratedNotice}>
                  Gracias por calificar con {currentRating}{' '}
                  {currentRating === 1 ? 'estrella' : 'estrellas'}.
                </Text>
              ) : null}

              <Pressable
                onPress={() => saveDriverToFavorites(liveDriver)}
                disabled={isAlreadyFavoriteOrPending}
                style={[
                  styles.favoriteBtn,
                  isAlreadyFavoriteOrPending && styles.favoriteBtnSaved,
                ]}
                accessibilityRole="button"
              >
                <Ionicons
                  name={isAlreadyFavoriteOrPending ? 'heart' : 'heart-outline'}
                  size={18}
                  color={
                    isAlreadyFavoriteOrPending ? colors.success : colors.navy
                  }
                />
                <Text
                  style={[
                    styles.favoriteBtnText,
                    isAlreadyFavoriteOrPending && styles.favoriteBtnTextSaved,
                  ]}
                >
                  {liveDriver.favoriteStatus === 'pending'
                    ? 'Solicitud enviada'
                    : liveDriver.isFavorite
                      ? 'Ya está en tus favoritos'
                      : 'Guardar en favoritos'}
                </Text>
              </Pressable>

              <PrimaryButton
                title="Volver al inicio"
                onPress={() => navigation.navigate('ClientTabs')}
                style={styles.homeBtn}
              />
            </Card>
          ) : null}
        </ScrollView>

        <ComingSoonModal
          visible={comingSoonText !== null}
          message={comingSoonText ?? undefined}
          onClose={() => setComingSoonText(null)}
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
  driverCard: {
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
  driverMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  contactActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  contactButton: {
    flex: 1,
    height: sizes.buttonCompactHeight,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  contactText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  stepsCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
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
  stepDotCurrent: {
    borderWidth: 2,
    borderColor: colors.navy,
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
  waitingText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  ratingCard: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  ratingTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    lineHeight: lineHeights.base,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  ratedNotice: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.success,
  },
  favoriteBtn: {
    width: '100%',
    height: sizes.buttonCompactHeight,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.navy,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  favoriteBtnSaved: {
    borderColor: colors.success,
    backgroundColor: colors.successBackground,
  },
  favoriteBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  favoriteBtnTextSaved: {
    color: colors.success,
  },
  homeBtn: {
    width: '100%',
  },
});

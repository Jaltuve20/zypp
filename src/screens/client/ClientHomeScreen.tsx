import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  Card,
  PrimaryButton,
  SegmentedSelector,
  SelectorOption,
  ZyppMap,
} from '../../components';
import { useZypp } from '../../context/ZyppContext';
import { DEFAULT_ROUTE, ServiceType } from '../../data/mockData';
import { ClientTabParamList, RootStackParamList } from '../../navigation/types';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  radii,
  sizes,
  spacing,
} from '../../theme';
import {
  calculateMinimumPrice,
  calculateRealRatePerKm,
  calculateRecommendedPrice,
  formatSoles,
  roundCurrency,
} from '../../utils/pricing';
import { OrderDetailsModal } from './OrderDetailsModal';

type Props = CompositeScreenProps<
  BottomTabScreenProps<ClientTabParamList, 'Inicio'>,
  NativeStackScreenProps<RootStackParamList>
>;

const SERVICE_OPTIONS: readonly SelectorOption<ServiceType>[] = [
  { value: 'Moto', label: 'Moto', iconName: 'bicycle' },
  { value: 'Paquete', label: 'Paquete', iconName: 'cube-outline' },
  { value: 'Compras', label: 'Compras', iconName: 'bag-handle-outline' },
];

export function ClientHomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    user,
    draftService,
    setDraftService,
    draftRouteDistanceKm,
    setDraftRouteDistanceKm,
    draftOfferPrice,
    setDraftOfferPrice,
    startClientSearch,
  } = useZypp();

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [minNotice, setMinNotice] = useState<string | null>(null);

  const recommendedPrice = calculateRecommendedPrice(draftRouteDistanceKm);
  const minimumPrice = calculateMinimumPrice(draftRouteDistanceKm);
  const realRatePerKm = calculateRealRatePerKm(
    draftOfferPrice,
    draftRouteDistanceKm
  );

  const handleDecreaseOffer = () => {
    const candidate = roundCurrency(draftOfferPrice - 0.5);
    if (candidate < minimumPrice) {
      setDraftOfferPrice(minimumPrice);
      setMinNotice(
        `No puedes bajar de ${formatSoles(minimumPrice)} (mínimo S/ 0.80 por km).`
      );
      return;
    }
    setMinNotice(null);
    setDraftOfferPrice(candidate);
  };

  const handleIncreaseOffer = () => {
    setMinNotice(null);
    setDraftOfferPrice(roundCurrency(draftOfferPrice + 0.5));
  };

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <ZyppMap
            height={245}
            pickupCoordinate={DEFAULT_ROUTE.pickupCoordinate}
            dropoffCoordinate={DEFAULT_ROUTE.dropoffCoordinate}
            badgeText="Radio de búsqueda: 7 km"
            topOffset={Math.max(insets.top + 8, 16)}
            onRouteCalculated={({ distanceKm }) => {
              setDraftRouteDistanceKm(distanceKm);
              const minForRoute = calculateMinimumPrice(distanceKm);
              if (draftOfferPrice < minForRoute) {
                setDraftOfferPrice(minForRoute);
              }
            }}
          />

          <View style={styles.sheet}>
            <View style={styles.selectorWrapper}>
              <SegmentedSelector
                options={SERVICE_OPTIONS}
                selectedValue={draftService}
                onSelect={setDraftService}
              />
            </View>

            {/* Tarjeta gris con ruta */}
            <Card variant="muted" style={styles.routeCard}>
              <View style={styles.routeRow}>
                <View style={styles.pickupDot} />
                <View style={styles.routeTextCol}>
                  <Text style={styles.routeLabel}>Recojo</Text>
                  <Text style={styles.routeAddress}>{DEFAULT_ROUTE.pickup}</Text>
                </View>
              </View>

              <View style={styles.routeConnector} />

              <View style={styles.routeRow}>
                <View style={styles.dropoffSquare} />
                <View style={styles.routeTextCol}>
                  <Text style={styles.routeLabel}>Entrega</Text>
                  <Text style={styles.routeAddress}>{DEFAULT_ROUTE.dropoff}</Text>
                </View>
              </View>

              <View style={styles.distanceRow}>
                <Ionicons name="navigate-outline" size={15} color={colors.textSecondary} />
                <Text style={styles.distanceText}>
                  Distancia de recojo a entrega: {draftRouteDistanceKm.toFixed(1)} km
                </Text>
              </View>
            </Card>

            {/* Caja de oferta */}
            <Card style={styles.offerCard}>
              <View style={styles.offerHeader}>
                <Text style={styles.offerTitle}>Tu oferta</Text>
                <Text style={styles.offerHints}>
                  Rec. {formatSoles(recommendedPrice)} · mín.{' '}
                  {formatSoles(minimumPrice)}
                </Text>
              </View>

              <View style={styles.stepperRow}>
                <Pressable
                  onPress={handleDecreaseOffer}
                  style={styles.stepButton}
                  accessibilityRole="button"
                  accessibilityLabel="Disminuir oferta"
                >
                  <Ionicons name="remove" size={22} color={colors.navy} />
                </Pressable>

                <Text style={styles.priceBig}>{formatSoles(draftOfferPrice)}</Text>

                <Pressable
                  onPress={handleIncreaseOffer}
                  style={styles.stepButton}
                  accessibilityRole="button"
                  accessibilityLabel="Aumentar oferta"
                >
                  <Ionicons name="add" size={22} color={colors.navy} />
                </Pressable>
              </View>

              {minNotice ? (
                <View style={styles.minNoticeBox}>
                  <Ionicons name="alert-circle-outline" size={16} color={colors.navy} />
                  <Text style={styles.minNoticeText}>{minNotice}</Text>
                </View>
              ) : null}

              <View style={styles.paymentRow}>
                <Ionicons name="cash-outline" size={18} color={colors.success} />
                <Text style={styles.paymentLabel}>Efectivo ·</Text>
                <Text style={styles.paymentValue}>
                  {formatSoles(realRatePerKm)} por km real
                </Text>
              </View>
            </Card>

            <PrimaryButton
              title="Buscar repartidor"
              onPress={() => setDetailsOpen(true)}
            />
          </View>
        </ScrollView>

        <OrderDetailsModal
          visible={detailsOpen}
          baseOffer={draftOfferPrice}
          defaultSenderPhone={user.phone}
          onClose={() => setDetailsOpen(false)}
          onConfirm={(details) => {
            setDetailsOpen(false);
            startClientSearch(details);
            navigation.navigate('Ofertas');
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
    backgroundColor: colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.white,
  },
  sheet: {
    flex: 1,
    marginTop: -24,
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    padding: spacing.cardPadding,
    gap: spacing.lg,
  },
  selectorWrapper: {
    marginBottom: 2,
  },
  routeCard: {
    padding: spacing.lg,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    borderWidth: 2.5,
    borderColor: colors.navy,
  },
  dropoffSquare: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: colors.navy,
  },
  routeConnector: {
    width: 2,
    height: 14,
    backgroundColor: colors.border,
    marginLeft: 5,
    marginVertical: 2,
  },
  routeTextCol: {
    flex: 1,
  },
  routeLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  routeAddress: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.textPrimary,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  distanceText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  offerCard: {
    gap: spacing.md,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  offerTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
  },
  offerHints: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: radii.input,
    padding: spacing.sm,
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
  priceBig: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.brand,
    lineHeight: lineHeights.brand,
    color: colors.navy,
  },
  minNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningBackground,
    borderRadius: radii.sm,
    padding: spacing.md,
  },
  minNoticeText: {
    flex: 1,
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    color: colors.navy,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  paymentLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  paymentValue: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    color: colors.textPrimary,
  },
});

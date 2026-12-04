import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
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
  FormInput,
  LocationPickerModal,
  PickedPlace,
  PrimaryButton,
  SegmentedSelector,
  SelectorOption,
  SwitchRow,
  ZyppMap,
} from '../../components';
import { useZypp } from '../../context/ZyppContext';
import { ServiceType } from '../../data/mockData';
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
import { estimateMinutesFromKm } from '../../utils/directions';
import {
  calculateMinimumPrice,
  calculateRealRatePerKm,
  calculateRecommendedPrice,
  formatSoles,
  roundCurrency,
} from '../../utils/pricing';
import { validatePhone } from '../../utils/validation';
import { OrderDetailsModal } from './OrderDetailsModal';

type Props = NativeStackScreenProps<RootStackParamList, 'NuevoPedido'>;

const SERVICE_OPTIONS: readonly SelectorOption<ServiceType>[] = [
  { value: 'Moto', label: 'Moto', iconName: 'bicycle' },
  { value: 'Paquete', label: 'Paquete', iconName: 'cube-outline' },
  { value: 'Compras', label: 'Compras', iconName: 'bag-handle-outline' },
];

const MAX_STOPS = 8;

interface DraftStop {
  id: string;
  place: PickedPlace | null;
  phone: string;
}

interface StopErrors {
  address?: string;
  phone?: string;
}

type PickerTarget = { kind: 'pickup' } | { kind: 'stop'; index: number } | null;

let stopCounter = 0;
const newStop = (): DraftStop => {
  stopCounter += 1;
  return { id: `stop-${Date.now()}-${stopCounter}`, place: null, phone: '' };
};

export function ClientHomeScreen({ navigation, route }: Props) {
  const mode = route.params?.mode ?? 'delivery';
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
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

  const [pickup, setPickup] = useState<PickedPlace | null>(null);
  const [stops, setStops] = useState<DraftStop[]>(() =>
    mode === 'multi' ? [newStop(), newStop()] : [newStop()]
  );
  const [multi, setMulti] = useState(mode === 'multi');
  const [picker, setPicker] = useState<PickerTarget>(null);
  const [routeMinutes, setRouteMinutes] = useState(0);
  const [pickupError, setPickupError] = useState<string | undefined>();
  const [stopErrors, setStopErrors] = useState<Record<string, StopErrors>>({});
  const [formNotice, setFormNotice] = useState<string | null>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const a = Keyboard.addListener(showEvt, () => setKeyboardOpen(true));
    const b = Keyboard.addListener(hideEvt, () => setKeyboardOpen(false));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);

  // Mapa grande: ~44% de la pantalla (se achica solo mientras escribes el teléfono)
  const mapHeight = keyboardOpen
    ? 150
    : Math.round(Math.min(Math.max(windowHeight * 0.44, 290), 520));

  const selectedStopCoords = useMemo(
    () =>
      stops
        .filter((s) => s.place !== null)
        .map((s) => (s.place as PickedPlace).coordinate),
    [stops]
  );
  const routeReady = pickup !== null && stops.every((s) => s.place !== null);

  const recommendedPrice = calculateRecommendedPrice(draftRouteDistanceKm);
  const minimumPrice = calculateMinimumPrice(draftRouteDistanceKm);
  const realRatePerKm = calculateRealRatePerKm(
    draftOfferPrice,
    draftRouteDistanceKm
  );

  const updateStop = (index: number, patch: Partial<DraftStop>) => {
    setStops((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  };

  const handleToggleMulti = (value: boolean) => {
    setMulti(value);
    setStopErrors({});
    setStops((prev) => {
      if (value) {
        return prev.length >= 2 ? prev : [...prev, newStop()];
      }
      return prev.slice(0, 1);
    });
  };

  const handleStopCount = (delta: number) => {
    setStops((prev) => {
      const next = prev.length + delta;
      if (next < 2 || next > MAX_STOPS) return prev;
      return delta > 0 ? [...prev, newStop()] : prev.slice(0, -1);
    });
  };

  const handlePlacePicked = (place: PickedPlace) => {
    if (picker?.kind === 'pickup') {
      setPickup(place);
      setPickupError(undefined);
    } else if (picker?.kind === 'stop') {
      const stop = stops[picker.index];
      updateStop(picker.index, { place });
      if (stop) {
        setStopErrors((prev) => ({
          ...prev,
          [stop.id]: { ...prev[stop.id], address: undefined },
        }));
      }
    }
    setPicker(null);
  };

  const pickerInitial =
    picker?.kind === 'pickup'
      ? pickup?.coordinate
      : picker?.kind === 'stop'
        ? stops[picker.index]?.place?.coordinate
        : undefined;

  const pickerTitle =
    picker?.kind === 'pickup'
      ? 'Seleccionar punto de recojo'
      : multi && picker?.kind === 'stop'
        ? `Seleccionar entrega ${picker.index + 1}`
        : 'Seleccionar punto de entrega';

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

  // Valida recojo, entregas y teléfonos (obligatorios en cada entrega)
  const validateRoute = (): boolean => {
    const nextPickupError = pickup ? undefined : 'Selecciona el punto de recojo.';
    const nextStopErrors: Record<string, StopErrors> = {};
    let hasStopError = false;

    stops.forEach((s) => {
      const err: StopErrors = {
        address: s.place ? undefined : 'Selecciona el punto de entrega.',
        phone: validatePhone(s.phone),
      };
      if (err.address || err.phone) hasStopError = true;
      nextStopErrors[s.id] = err;
    });

    setPickupError(nextPickupError);
    setStopErrors(nextStopErrors);

    if (nextPickupError || hasStopError) {
      setFormNotice(
        'Completa el recojo y cada entrega con su ubicación y celular de quien recibe.'
      );
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return false;
    }
    setFormNotice(null);
    return true;
  };

  const handleSearchDriver = () => {
    if (validateRoute()) {
      setDetailsOpen(true);
    }
  };

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.appFrame}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ZyppMap
          height={mapHeight}
          pickupCoordinate={pickup?.coordinate ?? null}
          dropoffCoordinates={selectedStopCoords}
          badgeText="Radio de búsqueda: 7 km"
          topOffset={Math.max(insets.top + 8, 16)}
          showLocateButton
          onBackPress={() => navigation.goBack()}
          onRouteCalculated={({ distanceKm, durationMinutes }) => {
            setDraftRouteDistanceKm(distanceKm);
            setRouteMinutes(durationMinutes);
            const minForRoute = calculateMinimumPrice(distanceKm);
            if (draftOfferPrice < minForRoute) {
              setDraftOfferPrice(minForRoute);
            }
          }}
        />

        <ScrollView
          ref={scrollRef}
          style={styles.sheetScroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom + 16, 24) },
          ]}
        >
          <View style={styles.selectorWrapper}>
            <SegmentedSelector
              options={SERVICE_OPTIONS}
              selectedValue={draftService}
              onSelect={setDraftService}
            />
          </View>

          {formNotice ? (
            <View style={styles.minNoticeBox}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.navy} />
              <Text style={styles.minNoticeText}>{formNotice}</Text>
            </View>
          ) : null}

          {/* Recojo */}
          <Card variant="muted" style={styles.routeCard}>
            <Pressable
              onPress={() => setPicker({ kind: 'pickup' })}
              style={styles.routeRow}
              accessibilityRole="button"
              accessibilityLabel="Seleccionar punto de recojo"
            >
              <View style={styles.pickupDot} />
              <View style={styles.routeTextCol}>
                <Text style={styles.routeLabel}>Punto A · Recojo</Text>
                <Text
                  style={[styles.routeAddress, !pickup && styles.routePlaceholder]}
                  numberOfLines={2}
                >
                  {pickup?.address ?? 'Seleccionar punto de recojo'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </Pressable>
            {pickupError ? <Text style={styles.fieldError}>{pickupError}</Text> : null}
          </Card>

          {/* Varios puntos */}
          <View style={styles.multiCard}>
            <SwitchRow
              label="Varios puntos de entrega"
              subtitle="Una sola moto, varias entregas"
              value={multi}
              onValueChange={handleToggleMulti}
            />
            {multi ? (
              <View style={styles.countRow}>
                <Text style={styles.countLabel}>¿Cuántas entregas?</Text>
                <View style={styles.countStepper}>
                  <Pressable
                    onPress={() => handleStopCount(-1)}
                    style={[styles.countBtn, stops.length <= 2 && styles.countBtnOff]}
                    accessibilityRole="button"
                    accessibilityLabel="Menos entregas"
                  >
                    <Ionicons name="remove" size={18} color={colors.navy} />
                  </Pressable>
                  <Text style={styles.countValue}>{stops.length}</Text>
                  <Pressable
                    onPress={() => handleStopCount(1)}
                    style={[
                      styles.countBtn,
                      stops.length >= MAX_STOPS && styles.countBtnOff,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Más entregas"
                  >
                    <Ionicons name="add" size={18} color={colors.navy} />
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>

          {/* Entregas */}
          {stops.map((stop, index) => {
            const err = stopErrors[stop.id] ?? {};
            return (
              <Card key={stop.id} variant="muted" style={styles.routeCard}>
                <Pressable
                  onPress={() => setPicker({ kind: 'stop', index })}
                  style={styles.routeRow}
                  accessibilityRole="button"
                  accessibilityLabel={`Seleccionar punto de entrega ${index + 1}`}
                >
                  <View style={styles.dropoffSquare}>
                    {multi ? (
                      <Text style={styles.stopNumber}>{index + 1}</Text>
                    ) : null}
                  </View>
                  <View style={styles.routeTextCol}>
                    <Text style={styles.routeLabel}>
                      {multi ? `Entrega ${index + 1}` : 'Punto B · Entrega'}
                    </Text>
                    <Text
                      style={[
                        styles.routeAddress,
                        !stop.place && styles.routePlaceholder,
                      ]}
                      numberOfLines={2}
                    >
                      {stop.place?.address ?? 'Seleccionar punto de entrega'}
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={colors.textSecondary}
                  />
                </Pressable>
                {err.address ? <Text style={styles.fieldError}>{err.address}</Text> : null}

                <View style={styles.phoneWrap}>
                  <FormInput
                    iconName="call-outline"
                    prefixText="+51"
                    placeholder={
                      multi
                        ? `Celular de quien recibe (entrega ${index + 1})`
                        : 'Celular de quien recibe'
                    }
                    keyboardType="phone-pad"
                    maxLength={9}
                    value={stop.phone}
                    onChangeText={(text) => {
                      updateStop(index, { phone: text.replace(/\D/g, '').slice(0, 9) });
                      if (err.phone) {
                        setStopErrors((prev) => ({
                          ...prev,
                          [stop.id]: { ...prev[stop.id], phone: undefined },
                        }));
                      }
                    }}
                    error={err.phone}
                  />
                </View>
              </Card>
            );
          })}

          {routeReady ? (
            <View style={styles.distanceRow}>
              <Ionicons name="navigate-outline" size={15} color={colors.textSecondary} />
              <Text style={styles.distanceText}>
                Ruta total: {draftRouteDistanceKm.toFixed(1)} km · aprox.{' '}
                {routeMinutes || estimateMinutesFromKm(draftRouteDistanceKm)} min
              </Text>
            </View>
          ) : (
            <View style={styles.distanceRow}>
              <Ionicons name="information-circle-outline" size={15} color={colors.textSecondary} />
              <Text style={styles.distanceText}>
                Elige el recojo y {multi ? 'todas las entregas' : 'la entrega'} para ver tu oferta.
              </Text>
            </View>
          )}

          {/* Caja de oferta */}
          {routeReady ? (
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
          ) : null}

          <PrimaryButton title="Buscar repartidor" onPress={handleSearchDriver} />
          <View style={{ height: spacing.lg }} />
        </ScrollView>

        <LocationPickerModal
          visible={picker !== null}
          title={pickerTitle}
          initialCoordinate={pickerInitial}
          onClose={() => setPicker(null)}
          onConfirm={handlePlacePicked}
        />

        <OrderDetailsModal
          visible={detailsOpen}
          baseOffer={draftOfferPrice}
          defaultUrgent={mode === 'urgent'}
          defaultSenderPhone={user.phone}
          onClose={() => setDetailsOpen(false)}
          onConfirm={(details) => {
            if (!pickup) return;
            setDetailsOpen(false);
            startClientSearch({
              pickup,
              stops: stops.map((s) => ({
                id: s.id,
                address: (s.place as PickedPlace).address,
                coordinate: (s.place as PickedPlace).coordinate,
                phone: s.phone,
              })),
              routeMinutes: routeMinutes || estimateMinutesFromKm(draftRouteDistanceKm),
              ...details,
            });
            navigation.navigate('Ofertas');
          }}
        />
      </KeyboardAvoidingView>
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
  sheetScroll: {
    flex: 1,
    marginTop: -24,
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
  },
  sheet: {
    padding: spacing.cardPadding,
    gap: spacing.lg,
  },
  routePlaceholder: {
    color: colors.textPlaceholder,
  },
  fieldError: {
    marginTop: 6,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.error,
  },
  stopNumber: {
    fontFamily: fontFamilies.extraBold,
    fontSize: 9,
    color: colors.white,
  },
  phoneWrap: {
    marginTop: spacing.md,
  },
  multiCard: {
    backgroundColor: colors.background,
    borderRadius: radii.cardSurface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  countLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
  },
  countStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  countBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.logo,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBtnOff: {
    opacity: 0.35,
  },
  countValue: {
    minWidth: 24,
    textAlign: 'center',
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.navy,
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
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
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

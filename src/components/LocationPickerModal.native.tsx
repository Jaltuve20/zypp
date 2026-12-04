import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontFamilies, fontSizes, radii, shadows, spacing } from '../theme';
import { LatLng } from '../utils/directions';
import {
  PlaceSuggestion,
  fetchPlaceDetails,
  reverseGeocodeCoordinate,
  searchPeruPlaces,
} from '../utils/googlePlaces';
import { PrimaryButton } from './PrimaryButton';
import { LocationPickerModalProps } from './mapTypes';

const LIMA_CENTER: LatLng = { latitude: -12.0464, longitude: -77.0428 };

export function LocationPickerModal({
  visible,
  title,
  initialCoordinate,
  onClose,
  onConfirm,
}: LocationPickerModalProps) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView | null>(null);
  const skipGeocodeRef = useRef(false);
  const geocodeTokenRef = useRef(0);

  const [center, setCenter] = useState<LatLng>(initialCoordinate ?? LIMA_CENTER);
  const [address, setAddress] = useState('');
  const [resolving, setResolving] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const moveTo = (coord: LatLng) => {
    mapRef.current?.animateToRegion(
      { ...coord, latitudeDelta: 0.004, longitudeDelta: 0.004 },
      500
    );
    setCenter(coord);
  };

  // Al abrir: reiniciar y centrar en la ubicación del usuario (si no hay punto previo)
  useEffect(() => {
    if (!visible) return;
    setQuery('');
    setSuggestions([]);
    setSearchError(null);
    setAddress('');
    setCenter(initialCoordinate ?? LIMA_CENTER);

    if (initialCoordinate) return;
    let active = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted' || !active) return;
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!active) return;
        moveTo({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
      } catch {
        // Si falla, se queda en Lima y la persona puede buscar o mover el pin
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Autocompletado con espera (debounce)
  useEffect(() => {
    if (!visible) return;
    if (query.trim().length < 3) {
      setSuggestions([]);
      setSearchError(null);
      return;
    }
    setSearching(true);
    const t = setTimeout(async () => {
      const result = await searchPeruPlaces(query);
      setSuggestions(result.suggestions);
      setSearchError(result.errorMessage ?? null);
      setSearching(false);
    }, 350);
    return () => clearTimeout(t);
  }, [query, visible]);

  const resolveAddress = async (coord: LatLng) => {
    const token = ++geocodeTokenRef.current;
    setResolving(true);
    const result = await reverseGeocodeCoordinate(coord);
    if (token !== geocodeTokenRef.current) return;
    setAddress(result.address);
    setResolving(false);
  };

  const handleRegionChangeComplete = (region: Region) => {
    const coord = { latitude: region.latitude, longitude: region.longitude };
    setCenter(coord);
    if (skipGeocodeRef.current) {
      skipGeocodeRef.current = false;
      return;
    }
    resolveAddress(coord);
  };

  const handlePickSuggestion = async (item: PlaceSuggestion) => {
    Keyboard.dismiss();
    setSuggestions([]);
    setQuery(item.primaryText);
    setResolving(true);
    const details = await fetchPlaceDetails(item.placeId, item.description);
    if (!details) {
      setResolving(false);
      setSearchError('No pudimos ubicar ese lugar. Muévete en el mapa y coloca el pin.');
      return;
    }
    skipGeocodeRef.current = true;
    setAddress(details.address);
    setResolving(false);
    moveTo(details.coordinate);
  };

  const handleUseMyLocation = async () => {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setSearchError('Activa el permiso de ubicación para usar tu ubicación actual.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setSearchError(null);
      moveTo({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    } catch {
      setSearchError('No pudimos obtener tu ubicación. Revisa que el GPS esté activo.');
    } finally {
      setLocating(false);
    }
  };

  const canConfirm = address.trim().length > 0 && !resolving;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={StyleSheet.absoluteFill}
          initialRegion={{
            ...(initialCoordinate ?? LIMA_CENTER),
            latitudeDelta: initialCoordinate ? 0.006 : 0.03,
            longitudeDelta: initialCoordinate ? 0.006 : 0.03,
          }}
          showsUserLocation
          showsMyLocationButton={false}
          toolbarEnabled={false}
          onRegionChangeComplete={handleRegionChangeComplete}
          onPanDrag={() => {
            Keyboard.dismiss();
            setSuggestions([]);
          }}
        />

        {/* Pin fijo al centro: la persona mueve el mapa por debajo */}
        <View pointerEvents="none" style={styles.pinWrap}>
          <Ionicons name="location-sharp" size={46} color={colors.navy} />
          <View style={styles.pinShadow} />
        </View>

        {/* Cabecera con buscador */}
        <View style={[styles.topArea, { paddingTop: Math.max(insets.top + 8, 20) }]}>
          <View style={styles.titleRow}>
            <Pressable
              onPress={onClose}
              style={styles.roundBtn}
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
            >
              <Ionicons name="arrow-back" size={20} color={colors.navy} />
            </Pressable>
            <Text style={styles.title}>{title}</Text>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={colors.textSecondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Busca una dirección o lugar"
              placeholderTextColor={colors.textPlaceholder}
              style={styles.searchInput}
              returnKeyType="search"
              autoCorrect={false}
            />
            {searching ? (
              <ActivityIndicator size="small" color={colors.navy} />
            ) : query.length > 0 ? (
              <Pressable
                onPress={() => {
                  setQuery('');
                  setSuggestions([]);
                }}
                hitSlop={10}
              >
                <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
              </Pressable>
            ) : null}
          </View>

          {suggestions.length > 0 ? (
            <ScrollView
              style={styles.suggestions}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {suggestions.map((item) => (
                <Pressable
                  key={item.placeId}
                  onPress={() => handlePickSuggestion(item)}
                  style={styles.suggestionRow}
                  accessibilityRole="button"
                >
                  <Ionicons name="location-outline" size={18} color={colors.navy} />
                  <View style={styles.suggestionText}>
                    <Text style={styles.suggestionMain} numberOfLines={1}>
                      {item.primaryText}
                    </Text>
                    <Text style={styles.suggestionSub} numberOfLines={1}>
                      {item.secondaryText}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          {searchError ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.navy} />
              <Text style={styles.errorText}>{searchError}</Text>
            </View>
          ) : null}
        </View>

        {/* Botón mi ubicación */}
        <Pressable
          onPress={handleUseMyLocation}
          style={[styles.myLocation, { bottom: 190 + Math.max(insets.bottom, 12) }]}
          accessibilityRole="button"
          accessibilityLabel="Usar mi ubicación"
        >
          {locating ? (
            <ActivityIndicator size="small" color={colors.navy} />
          ) : (
            <Ionicons name="locate" size={22} color={colors.navy} />
          )}
        </Pressable>

        {/* Panel inferior */}
        <View
          style={[
            styles.bottomPanel,
            { paddingBottom: Math.max(insets.bottom + 12, spacing.cardPadding) },
          ]}
        >
          <Text style={styles.hint}>Mueve el mapa para colocar el pin</Text>
          <View style={styles.addressRow}>
            <Ionicons name="pin-outline" size={20} color={colors.navy} />
            {resolving ? (
              <ActivityIndicator size="small" color={colors.navy} />
            ) : (
              <Text style={styles.addressText} numberOfLines={2}>
                {address || 'Buscando dirección…'}
              </Text>
            )}
          </View>
          <PrimaryButton
            title="Confirmar ubicación"
            disabled={!canConfirm}
            onPress={() => onConfirm({ address: address.trim(), coordinate: center })}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBackground },
  pinWrap: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -23,
    marginTop: -46,
    alignItems: 'center',
  },
  pinShadow: {
    width: 10,
    height: 4,
    borderRadius: 5,
    backgroundColor: 'rgba(11,18,32,0.25)',
    marginTop: -4,
  },
  topArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  title: {
    flex: 1,
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.lg,
    color: colors.navy,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: 9,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 50,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.input,
    backgroundColor: colors.white,
    ...shadows.card,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  suggestions: {
    maxHeight: 240,
    backgroundColor: colors.white,
    borderRadius: radii.input,
    ...shadows.card,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  suggestionText: { flex: 1 },
  suggestionMain: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
  },
  suggestionSub: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningBackground,
    borderRadius: radii.input,
    padding: spacing.md,
  },
  errorText: {
    flex: 1,
    fontFamily: fontFamilies.semiBold,
    fontSize: 11,
    color: colors.navy,
  },
  myLocation: {
    position: 'absolute',
    right: spacing.lg,
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  bottomPanel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    paddingHorizontal: spacing.cardPadding,
    paddingTop: spacing.lg,
    gap: spacing.md,
    ...shadows.card,
  },
  hint: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    backgroundColor: colors.background,
    borderRadius: radii.input,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  addressText: {
    flex: 1,
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    lineHeight: 20,
    color: colors.textPrimary,
  },
});

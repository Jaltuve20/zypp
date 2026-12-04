// Versión web: sin mapa interactivo. Se busca la dirección o se usa la ubicación actual.
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, radii, shadows, spacing } from '../theme';
import {
  PlaceSuggestion,
  fetchPlaceDetails,
  reverseGeocodeCoordinate,
  searchPeruPlaces,
} from '../utils/googlePlaces';
import { PrimaryButton } from './PrimaryButton';
import { LocationPickerModalProps, PickedPlace } from './mapTypes';

export function LocationPickerModal({
  visible,
  title,
  onClose,
  onConfirm,
}: LocationPickerModalProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [selected, setSelected] = useState<PickedPlace | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setQuery('');
      setSuggestions([]);
      setSelected(null);
      setNotice(null);
    }
  }, [visible]);

  useEffect(() => {
    if (!visible || query.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(async () => {
      const result = await searchPeruPlaces(query);
      setSuggestions(result.suggestions);
      setNotice(result.errorMessage ?? null);
    }, 350);
    return () => clearTimeout(t);
  }, [query, visible]);

  const pickSuggestion = async (item: PlaceSuggestion) => {
    setLoading(true);
    const details = await fetchPlaceDetails(item.placeId, item.description);
    setLoading(false);
    if (!details) {
      setNotice('No pudimos ubicar ese lugar.');
      return;
    }
    setSelected({ address: details.address, coordinate: details.coordinate });
    setQuery(details.address);
    setSuggestions([]);
  };

  const useMyLocation = async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setNotice('Permiso de ubicación denegado.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const coordinate = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      const { address } = await reverseGeocodeCoordinate(coordinate);
      setSelected({ address, coordinate });
      setQuery(address);
      setNotice(null);
    } catch {
      setNotice('No pudimos obtener tu ubicación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Pressable onPress={onClose} accessibilityRole="button">
            <Ionicons name="arrow-back" size={22} color={colors.navy} />
          </Pressable>
          <Text style={styles.title}>{title}</Text>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={(t) => {
              setQuery(t);
              setSelected(null);
            }}
            placeholder="Busca una dirección o lugar"
            placeholderTextColor={colors.textPlaceholder}
            style={styles.searchInput}
          />
          {loading ? <ActivityIndicator size="small" color={colors.navy} /> : null}
        </View>

        <Pressable onPress={useMyLocation} style={styles.myLocationBtn}>
          <Ionicons name="locate" size={18} color={colors.navy} />
          <Text style={styles.myLocationText}>Usar mi ubicación</Text>
        </Pressable>

        {notice ? <Text style={styles.notice}>{notice}</Text> : null}

        <ScrollView keyboardShouldPersistTaps="handled" style={styles.list}>
          {suggestions.map((item) => (
            <Pressable
              key={item.placeId}
              onPress={() => pickSuggestion(item)}
              style={styles.row}
            >
              <Ionicons name="location-outline" size={18} color={colors.navy} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowMain}>{item.primaryText}</Text>
                <Text style={styles.rowSub}>{item.secondaryText}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        <PrimaryButton
          title="Confirmar ubicación"
          disabled={!selected}
          onPress={() => selected && onConfirm(selected)}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
    padding: spacing.cardPadding,
    gap: spacing.md,
    maxWidth: 430,
    width: '100%',
    alignSelf: 'center',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.navy,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 50,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.input,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
  },
  myLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.input,
    backgroundColor: colors.background,
  },
  myLocationText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  notice: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.navy,
    backgroundColor: colors.warningBackground,
    padding: spacing.md,
    borderRadius: radii.input,
  },
  list: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    ...shadows.card,
    shadowOpacity: 0,
    elevation: 0,
  },
  rowMain: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
  },
  rowSub: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
});

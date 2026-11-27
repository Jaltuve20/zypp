import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  DocumentUploadButton,
  PrimaryButton,
  SegmentedSelector,
  SelectorOption,
} from '../components';
import { useZypp } from '../context/ZyppContext';
import { RootStackParamList, VehicleType } from '../navigation/types';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  sizes,
  spacing,
} from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'VerificacionRepartidor'>;

type DocumentKey = 'dni' | 'license' | 'vehicle' | 'selfie';

const DOCUMENT_ITEMS: readonly {
  key: DocumentKey;
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'dni', label: 'Foto de tu DNI', iconName: 'id-card-outline' },
  { key: 'license', label: 'Foto de tu brevete', iconName: 'card-outline' },
  { key: 'vehicle', label: 'Foto de tu vehículo', iconName: 'car-sport-outline' },
  { key: 'selfie', label: 'Foto de tu rostro', iconName: 'person-circle-outline' },
];

const VEHICLE_OPTIONS: readonly SelectorOption<VehicleType>[] = [
  { value: 'Moto lineal', label: 'Moto lineal', iconName: 'bicycle' },
  { value: 'Carro', label: 'Carro', iconName: 'car-outline' },
];

export function DriverVerificationScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { setUser } = useZypp();

  const [uploadedDocs, setUploadedDocs] = useState<Record<DocumentKey, boolean>>({
    dni: false,
    license: false,
    vehicle: false,
    selfie: false,
  });
  const [vehicleType, setVehicleType] = useState<VehicleType | null>(null);

  const toggleDocument = (key: DocumentKey) => {
    setUploadedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allDocsUploaded = Object.values(uploadedDocs).every(Boolean);
  const canSubmit = allDocsUploaded && vehicleType !== null;

  const topPadding = Math.max(insets.top + 12, 24);
  const bottomPadding = Math.max(insets.bottom + 12, spacing.lg);

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={10}
            style={styles.backButton}
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
            <Text style={styles.backText}>Volver</Text>
          </Pressable>

          <Text style={styles.title}>Verifica tu cuenta</Text>
          <Text style={styles.subtitle}>
            Necesitamos estos datos para que puedas recibir pedidos.
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Documentos requeridos</Text>
            <View style={styles.docsList}>
              {DOCUMENT_ITEMS.map((doc) => (
                <DocumentUploadButton
                  key={doc.key}
                  label={doc.label}
                  iconName={doc.iconName}
                  uploaded={uploadedDocs[doc.key]}
                  onPress={() => toggleDocument(doc.key)}
                />
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Tipo de vehículo</Text>
            <SegmentedSelector
              options={VEHICLE_OPTIONS}
              selectedValue={vehicleType}
              onSelect={setVehicleType}
            />
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: bottomPadding }]}>
          <PrimaryButton
            title="Enviar para revisión"
            onPress={() => {
              if (vehicleType) {
                setUser((prev) => ({
                  ...prev,
                  role: 'Repartidor',
                  vehicle: vehicleType,
                }));
              }
              navigation.navigate('RevisionPendiente');
            }}
            disabled={!canSubmit}
          />
        </View>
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
  scrollContent: {
    paddingHorizontal: spacing.cardPadding,
    paddingBottom: spacing.xl,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    marginBottom: spacing.xl,
    paddingVertical: spacing.xs,
  },
  backText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.textPrimary,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.registerTitle,
    lineHeight: lineHeights.registerTitle,
    color: colors.textPrimary,
    letterSpacing: -0.4,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.base,
    lineHeight: lineHeights.base,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  docsList: {
    gap: spacing.md,
  },
  footer: {
    paddingHorizontal: spacing.cardPadding,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
});

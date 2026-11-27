import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton } from '../components';
import { useZypp } from '../context/ZyppContext';
import { RootStackParamList } from '../navigation/types';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  radii,
  sizes,
  spacing,
} from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'RevisionPendiente'>;

export function VerificationPendingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { switchUserRole } = useZypp();

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + spacing.xl,
            paddingBottom: insets.bottom + spacing.xl,
          },
        ]}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="time-outline" size={34} color={colors.navy} />
        </View>

        <Text style={styles.message}>
          Estamos revisando tus datos. Te avisaremos pronto.
        </Text>

        <PrimaryButton
          title="Entrar como repartidor (demo)"
          onPress={() => {
            switchUserRole('Repartidor');
            navigation.reset({
              index: 0,
              routes: [{ name: 'DriverTabs' }],
            });
          }}
          style={styles.button}
        />

        <Pressable
          onPress={() =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          }
          style={styles.backLink}
          accessibilityRole="button"
        >
          <Text style={styles.backLinkText}>Volver al inicio de sesión</Text>
        </Pressable>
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
  container: {
    flex: 1,
    width: '100%',
    maxWidth: sizes.maxAppWidth,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.cardPadding,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  message: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.title,
    lineHeight: lineHeights.title,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  button: {
    width: '100%',
    maxWidth: 280,
  },
  backLink: {
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  backLinkText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
  },
});

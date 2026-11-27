import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components';
import { RootStackParamList } from '../navigation/types';
import { colors, fontFamilies, fontSizes, lineHeights, sizes, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Registro'>;

export function RegisterScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        <Text style={styles.title}>Registro</Text>
        <Text style={styles.subtitle}>
          Esta pantalla se construirá en el siguiente paso.
        </Text>
        <PrimaryButton
          title="Volver"
          onPress={() => navigation.goBack()}
          style={styles.button}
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
  container: {
    flex: 1,
    width: '100%',
    maxWidth: sizes.maxAppWidth,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.cardPadding,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.title,
    lineHeight: lineHeights.title,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  button: {
    width: '100%',
    maxWidth: 220,
  },
});

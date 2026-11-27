import React, { useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  ComingSoonModal,
  FormInput,
  GoogleButton,
  HeroBackground,
  PrimaryButton,
  ZyppLogo,
} from '../components';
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

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const BENEFIT_TAGS = [
  'Negocia tu tarifa',
  'Repartidores verificados',
  'Tus favoritos',
] as const;

export function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const passwordInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [phoneError, setPhoneError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [comingSoonMessage, setComingSoonMessage] = useState<string | null>(null);

  const handlePhoneChange = (text: string) => {
    const digitsOnly = text.replace(/\D/g, '').slice(0, 9);
    setPhone(digitsOnly);
    if (phoneError) {
      setPhoneError(undefined);
    }
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (passwordError) {
      setPasswordError(undefined);
    }
  };

  const validateForm = (): boolean => {
    let isValid = true;

    if (!phone.trim()) {
      setPhoneError('Ingresa tu número de celular.');
      isValid = false;
    } else if (!/^9\d{8}$/.test(phone)) {
      setPhoneError('El celular debe tener 9 dígitos y empezar con 9.');
      isValid = false;
    } else {
      setPhoneError(undefined);
    }

    if (!password) {
      setPasswordError('Ingresa tu contraseña.');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('La contraseña debe tener al menos 6 caracteres.');
      isValid = false;
    } else {
      setPasswordError(undefined);
    }

    return isValid;
  };

  const handleLogin = () => {
    if (!validateForm()) {
      return;
    }
    Keyboard.dismiss();
    navigation.navigate('Inicio');
  };

  const heroTopPadding = Math.max(insets.top + 16, 44);

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.appFrame}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Parte superior oscura */}
          <View style={[styles.heroSection, { paddingTop: heroTopPadding }]}>
            <HeroBackground />

            <View style={styles.heroContent}>
              <ZyppLogo />

              <Text style={styles.heroHeadline}>
                Envía lo que quieras, al precio que tú decides.
              </Text>

              <View style={styles.tagsContainer}>
                {BENEFIT_TAGS.map((tag) => (
                  <View key={tag} style={styles.tagPill}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Tarjeta blanca inferior */}
          <View
            style={[
              styles.card,
              { paddingBottom: Math.max(insets.bottom + 16, spacing.cardPadding) },
            ]}
          >
            <Text style={styles.cardTitle}>Bienvenido de nuevo</Text>

            <View style={styles.formFields}>
              <FormInput
                iconName="call-outline"
                prefixText="+51"
                placeholder="987654321"
                keyboardType="phone-pad"
                maxLength={9}
                value={phone}
                onChangeText={handlePhoneChange}
                error={phoneError}
                returnKeyType="next"
                onSubmitEditing={() => passwordInputRef.current?.focus()}
                accessibilityLabel="Número de celular"
              />

              <FormInput
                inputRef={passwordInputRef}
                iconName="lock-closed-outline"
                placeholder="Tu contraseña"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                value={password}
                onChangeText={handlePasswordChange}
                error={passwordError}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                accessibilityLabel="Contraseña"
                rightAccessory={
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={22}
                      color={colors.textSecondary}
                    />
                  </Pressable>
                }
              />
            </View>

            <Pressable
              onPress={() =>
                setComingSoonMessage(
                  'Próximamente podrás recuperar tu contraseña directamente desde la app.'
                )
              }
              hitSlop={8}
              style={styles.forgotWrapper}
              accessibilityRole="button"
            >
              <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
            </Pressable>

            <PrimaryButton title="Ingresar" onPress={handleLogin} />

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>o continúa con</Text>
              <View style={styles.dividerLine} />
            </View>

            <GoogleButton
              onPress={() =>
                setComingSoonMessage(
                  'Próximamente podrás iniciar sesión con tu cuenta de Google.'
                )
              }
            />

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>¿Primera vez? </Text>
              <Pressable
                onPress={() => navigation.navigate('Registro')}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Text style={styles.footerLink}>Crea tu cuenta</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ComingSoonModal
        visible={comingSoonMessage !== null}
        message={comingSoonMessage ?? undefined}
        onClose={() => setComingSoonMessage(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  outerViewport: {
    flex: 1,
    backgroundColor: colors.navy,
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
  heroSection: {
    backgroundColor: colors.navy,
    minHeight: sizes.heroMinHeight,
    paddingHorizontal: spacing.cardPadding,
    paddingBottom: sizes.cardOverlap + spacing.cardPadding,
    justifyContent: 'space-between',
  },
  heroContent: {
    gap: spacing.xl,
  },
  heroHeadline: {
    color: colors.textOnDark,
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.hero,
    lineHeight: lineHeights.hero,
    letterSpacing: -0.6,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tagPill: {
    backgroundColor: colors.pillBackground,
    borderWidth: 1,
    borderColor: colors.pillBorder,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  tagText: {
    color: colors.textOnDark,
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
  },
  card: {
    flexGrow: 1,
    marginTop: -sizes.cardOverlap,
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    padding: spacing.cardPadding,
  },
  cardTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.title,
    lineHeight: lineHeights.title,
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },
  formFields: {
    gap: spacing.lg,
  },
  forgotWrapper: {
    alignSelf: 'flex-end',
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  forgotText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.xl,
    gap: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  dividerText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.textSecondary,
  },
  footerLink: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.textPrimary,
  },
});

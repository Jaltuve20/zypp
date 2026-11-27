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
  FormInput,
  PrimaryButton,
  SegmentedSelector,
  SelectorOption,
  ZyppLogo,
} from '../components';
import { useZypp } from '../context/ZyppContext';
import { RootStackParamList, UserRole } from '../navigation/types';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  radii,
  sizes,
  spacing,
} from '../theme';
import {
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from '../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'Registro'>;

const ROLE_OPTIONS: readonly SelectorOption<UserRole>[] = [
  { value: 'Cliente', label: 'Cliente', iconName: 'person' },
  { value: 'Repartidor', label: 'Repartidor', iconName: 'flash' },
];

export function RegisterScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { setUser } = useZypp();
  const phoneInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const emailInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const passwordInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const [role, setRole] = useState<UserRole>('Cliente');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    phone?: string;
    email?: string;
    password?: string;
  }>({});

  const clearFieldError = (field: keyof typeof errors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handlePhoneChange = (text: string) => {
    const digitsOnly = text.replace(/\D/g, '').slice(0, 9);
    setPhone(digitsOnly);
    clearFieldError('phone');
  };

  const handleCreateAccount = () => {
    const nextErrors = {
      fullName: validateFullName(fullName),
      phone: validatePhone(phone),
      email: validateEmail(email),
      password: validatePassword(password),
    };

    setErrors(nextErrors);

    const hasError = Object.values(nextErrors).some(Boolean);
    if (hasError) {
      return;
    }

    Keyboard.dismiss();

    setUser((prev) => ({
      ...prev,
      name: fullName.trim(),
      phone,
      role,
    }));

    if (role === 'Cliente') {
      navigation.reset({
        index: 0,
        routes: [{ name: 'ClientTabs' }],
      });
      return;
    }

    navigation.navigate('VerificacionRepartidor', {
      fullName: fullName.trim(),
      phone,
      email: email.trim(),
    });
  };

  const topPadding = Math.max(insets.top + 16, 28);
  const bottomPadding = Math.max(insets.bottom + 12, spacing.lg);

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.appFrame}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoWrapper}>
            <ZyppLogo variant="onLight" />
          </View>

          <Text style={styles.title}>Crea tu cuenta</Text>

          <View style={styles.selectorWrapper}>
            <SegmentedSelector
              options={ROLE_OPTIONS}
              selectedValue={role}
              onSelect={setRole}
            />
          </View>

          <View style={styles.formFields}>
            <FormInput
              iconName="person-outline"
              placeholder="Nombre completo"
              autoCapitalize="words"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                clearFieldError('fullName');
              }}
              error={errors.fullName}
              returnKeyType="next"
              onSubmitEditing={() => phoneInputRef.current?.focus()}
              accessibilityLabel="Nombre completo"
            />

            <FormInput
              inputRef={phoneInputRef}
              iconName="call-outline"
              prefixText="+51"
              placeholder="987654321"
              keyboardType="phone-pad"
              maxLength={9}
              value={phone}
              onChangeText={handlePhoneChange}
              error={errors.phone}
              returnKeyType="next"
              onSubmitEditing={() => emailInputRef.current?.focus()}
              accessibilityLabel="Número de celular"
            />

            <FormInput
              inputRef={emailInputRef}
              iconName="mail-outline"
              placeholder="Correo electrónico"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearFieldError('email');
              }}
              error={errors.email}
              returnKeyType="next"
              onSubmitEditing={() => passwordInputRef.current?.focus()}
              accessibilityLabel="Correo electrónico"
            />

            <FormInput
              inputRef={passwordInputRef}
              iconName="lock-closed-outline"
              placeholder="Contraseña"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearFieldError('password');
              }}
              error={errors.password}
              returnKeyType="done"
              onSubmitEditing={handleCreateAccount}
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

          <View style={styles.securityCard}>
            <Ionicons
              name="shield-checkmark-outline"
              size={22}
              color={colors.navy}
              style={styles.securityIcon}
            />
            <Text style={styles.securityText}>
              Tu seguridad primero. Todos los repartidores validan DNI, brevete y
              vehículo antes de trabajar.
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: bottomPadding }]}>
          <PrimaryButton title="Crear cuenta" onPress={handleCreateAccount} />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>¿Ya tienes cuenta? </Text>
            <Pressable
              onPress={() => navigation.navigate('Login')}
              hitSlop={8}
              accessibilityRole="button"
            >
              <Text style={styles.loginLink}>Ingresa</Text>
            </Pressable>
          </View>
        </View>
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
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.cardPadding,
    paddingBottom: spacing.xl,
  },
  logoWrapper: {
    marginBottom: spacing.xl,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.registerTitle,
    lineHeight: lineHeights.registerTitle,
    color: colors.textPrimary,
    letterSpacing: -0.4,
    marginBottom: spacing.xl,
  },
  selectorWrapper: {
    marginBottom: spacing.xl,
  },
  formFields: {
    gap: spacing.md,
  },
  securityCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.warningBackground,
    borderRadius: radii.input,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  securityIcon: {
    marginTop: 2,
  },
  securityText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textPrimary,
  },
  footer: {
    paddingHorizontal: spacing.cardPadding,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  loginText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.textSecondary,
  },
  loginLink: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.textPrimary,
  },
});

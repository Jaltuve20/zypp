import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AvatarBadge, Card, PrimaryButton } from '../../components';
import { useZypp } from '../../context/ZyppContext';
import { DriverTabParamList, RootStackParamList } from '../../navigation/types';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  radii,
  sizes,
  spacing,
} from '../../theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<DriverTabParamList, 'Perfil'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function DriverProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user, switchUserRole } = useZypp();

  const initials = user.name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingTop: Math.max(insets.top + 16, 24) },
          ]}
        >
          <Text style={styles.title}>Perfil repartidor</Text>

          <Card style={styles.profileCard}>
            <AvatarBadge
              initials={initials || 'CM'}
              backgroundColor={colors.navy}
              size={58}
            />
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userPhone}>+51 {user.phone}</Text>
              <Text style={styles.roleTag}>
                Modo Repartidor · {user.vehicle}
              </Text>
            </View>
          </Card>

          <PrimaryButton
            title="Cambiar a modo cliente"
            onPress={() => {
              switchUserRole('Cliente');
              navigation
                .getParent<NativeStackNavigationProp<RootStackParamList>>()
                ?.reset({
                  index: 0,
                  routes: [{ name: 'ClientTabs' }],
                });
            }}
            style={styles.switchBtn}
          />

          <Pressable
            onPress={() =>
              navigation
                .getParent<NativeStackNavigationProp<RootStackParamList>>()
                ?.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                })
            }
            style={styles.logoutBtn}
            accessibilityRole="button"
          >
            <Ionicons name="log-out-outline" size={20} color={colors.error} />
            <Text style={styles.logoutText}>Cerrar sesión</Text>
          </Pressable>
        </ScrollView>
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
  content: {
    paddingHorizontal: spacing.cardPadding,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.registerTitle,
    lineHeight: lineHeights.registerTitle,
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.lg,
    color: colors.textPrimary,
  },
  userPhone: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    marginTop: 2,
  },
  roleTag: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    color: colors.navy,
    marginTop: 4,
  },
  switchBtn: {
    marginBottom: spacing.md,
  },
  logoutBtn: {
    height: sizes.buttonHeight,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  logoutText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.error,
  },
});

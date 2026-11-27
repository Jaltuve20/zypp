import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AvatarBadge, Card } from '../../components';
import { useZypp } from '../../context/ZyppContext';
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

type Props = CompositeScreenProps<
  BottomTabScreenProps<ClientTabParamList, 'Favoritos'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function FavoritesScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { drivers, toggleDriverNotify, acceptDriverOffer } = useZypp();
  const [notice, setNotice] = useState<string | null>(null);

  const favoriteDrivers = drivers.filter((d) => d.isFavorite);
  const activeCount = favoriteDrivers.filter(
    (d) => d.isOnline && d.favoriteStatus === 'saved'
  ).length;
  const totalOrders = favoriteDrivers.reduce(
    (sum, d) => sum + d.ordersWithYou,
    0
  );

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
          <Text style={styles.title}>Mis repartidores</Text>
          <Text style={styles.subtitle}>
            Pide directo a quien ya te cumplió
          </Text>

          <Card variant="navy" style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{favoriteDrivers.length}</Text>
              <Text style={styles.statLabel}>Guardados</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{activeCount}</Text>
              <Text style={styles.statLabel}>Activos</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalOrders}</Text>
              <Text style={styles.statLabel}>Pedidos</Text>
            </View>
          </Card>

          {notice ? (
            <View style={styles.noticeBox}>
              <Text style={styles.noticeText}>{notice}</Text>
            </View>
          ) : null}

          <View style={styles.list}>
            {favoriteDrivers.map((driver) => {
              const isPending = driver.favoriteStatus === 'pending';

              return (
                <Card key={driver.id} style={styles.driverCard}>
                  <View style={styles.driverRow}>
                    <AvatarBadge
                      initials={driver.initials}
                      backgroundColor={driver.avatarColor}
                      size={46}
                      status={driver.isOnline ? 'online' : 'offline'}
                    />

                    <View style={styles.driverInfo}>
                      <Text style={styles.driverName}>{driver.name}</Text>
                      <Text
                        style={[
                          styles.statusText,
                          driver.isOnline
                            ? styles.statusOnline
                            : styles.statusOffline,
                        ]}
                      >
                        {driver.isOnline ? 'Activo ahora' : 'Fuera de línea'}
                      </Text>
                      <Text style={styles.ordersCount}>
                        {driver.ordersWithYou} pedidos contigo · ★{' '}
                        {driver.rating.toFixed(1)}
                      </Text>
                    </View>

                    {isPending ? (
                      <View style={styles.pendingPill}>
                        <Text style={styles.pendingText}>Pendiente</Text>
                      </View>
                    ) : driver.isOnline ? (
                      <Pressable
                        onPress={() => {
                          acceptDriverOffer(driver, 10.0);
                          navigation.navigate('SeguimientoPedido');
                        }}
                        style={styles.requestBtn}
                        accessibilityRole="button"
                      >
                        <Text style={styles.requestBtnText}>Pedir</Text>
                      </Pressable>
                    ) : (
                      <Pressable
                        onPress={() => {
                          toggleDriverNotify(driver.id);
                          setNotice(
                            driver.notifyWhenOnline
                              ? `Quitaste el aviso para ${driver.name}.`
                              : `Te avisaremos cuando ${driver.name} esté en línea.`
                          );
                        }}
                        style={styles.notifyBtn}
                        accessibilityRole="button"
                      >
                        <Text style={styles.notifyBtnText}>
                          {driver.notifyWhenOnline ? 'Avisando' : 'Avisarme'}
                        </Text>
                      </Pressable>
                    )}
                  </View>

                  {isPending ? (
                    <Text style={styles.pendingHint}>Solicitud enviada</Text>
                  ) : null}
                </Card>
              );
            })}
          </View>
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
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: spacing.xl,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xl,
    marginBottom: spacing.xl,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.yellow,
  },
  statLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textOnDark,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  noticeBox: {
    backgroundColor: colors.warningBackground,
    borderRadius: radii.input,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  noticeText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.navy,
  },
  list: {
    gap: spacing.md,
  },
  driverCard: {
    gap: spacing.sm,
  },
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
  },
  statusText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    marginTop: 2,
  },
  statusOnline: {
    color: colors.success,
  },
  statusOffline: {
    color: colors.textSecondary,
  },
  ordersCount: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  requestBtn: {
    backgroundColor: colors.yellow,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radii.button,
  },
  requestBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    color: colors.navy,
  },
  notifyBtn: {
    borderWidth: 1.5,
    borderColor: colors.navy,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radii.button,
  },
  notifyBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    color: colors.navy,
  },
  pendingPill: {
    backgroundColor: colors.capsuleBg,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radii.button,
  },
  pendingText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  pendingHint: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
});

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AvatarBadge, ZyppMap } from '../../components';
import { useZypp } from '../../context/ZyppContext';
import {
  ClientTabParamList,
  NewOrderMode,
  RootStackParamList,
} from '../../navigation/types';
import {
  colors,
  fontFamilies,
  fontSizes,
  radii,
  shadows,
  sizes,
  spacing,
} from '../../theme';
import { formatSoles } from '../../utils/pricing';

type Props = CompositeScreenProps<
  BottomTabScreenProps<ClientTabParamList, 'Inicio'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ClientLandingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { user, clientHistory } = useZypp();

  const firstName = user.name.split(' ')[0] || 'amigo';
  const initials = user.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const startOrder = (mode: NewOrderMode) =>
    navigation.navigate('NuevoPedido', { mode });

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.content,
            { paddingTop: Math.max(insets.top + 12, 24) },
          ]}
        >
          {/* Saludo */}
          <View style={styles.headerRow}>
            <AvatarBadge initials={initials || 'Z'} size={50} />
            <View style={styles.headerText}>
              <Text style={styles.hello}>Hola, {firstName} 👋</Text>
              <Text style={styles.helloSub}>¿Qué necesitas hoy?</Text>
            </View>
            <View style={styles.bell}>
              <Ionicons name="notifications-outline" size={22} color={colors.navy} />
            </View>
          </View>

          {/* Mapa con "Localízame" */}
          <View style={styles.mapCard}>
            <ZyppMap height={210} showLocateButton />
          </View>

          {/* Buscador */}
          <Pressable
            onPress={() => startOrder('delivery')}
            style={styles.searchBar}
            accessibilityRole="button"
            accessibilityLabel="¿Qué quieres enviar?"
          >
            <View style={styles.searchIcon}>
              <Ionicons name="search" size={20} color={colors.navy} />
            </View>
            <Text style={styles.searchText}>¿Qué quieres enviar?</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.navy} />
          </Pressable>

          {/* Servicios */}
          <View style={styles.cardsRow}>
            <Pressable
              onPress={() => startOrder('delivery')}
              style={styles.serviceCard}
              accessibilityRole="button"
            >
              <Text style={styles.serviceTitle}>Delivery</Text>
              <Text style={styles.serviceSub}>Envía lo que sea</Text>
              <View style={styles.serviceIconWrap}>
                <Ionicons name="bicycle" size={54} color={colors.navy} />
              </View>
              <View style={styles.pricePill}>
                <Text style={styles.pricePillText}>Tú pones el precio</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => startOrder('multi')}
              style={styles.serviceCard}
              accessibilityRole="button"
            >
              <Text style={styles.serviceTitle}>Multipuntos</Text>
              <Text style={styles.serviceSub}>Varias entregas en un solo viaje</Text>
              <View style={styles.serviceIconWrap}>
                <Ionicons name="git-network-outline" size={50} color={colors.navy} />
              </View>
              <View style={styles.goCircle}>
                <Ionicons name="chevron-forward" size={20} color={colors.navy} />
              </View>
            </Pressable>
          </View>

          {/* Urgente */}
          <Pressable
            onPress={() => startOrder('urgent')}
            style={styles.urgentCard}
            accessibilityRole="button"
          >
            <View style={styles.urgentIcon}>
              <Ionicons name="flash" size={26} color={colors.navy} />
            </View>
            <View style={styles.urgentText}>
              <Text style={styles.urgentTitle}>Pedido urgente</Text>
              <Text style={styles.urgentSub}>
                Prioridad para que un repartidor lo tome primero
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.navy} />
          </Pressable>

          {/* Banner */}
          <View style={styles.banner}>
            <View style={styles.bannerText}>
              <Text style={styles.bannerTitle}>Tú eliges a tu repartidor</Text>
              <Text style={styles.bannerSub}>Recibe varias ofertas y elige</Text>
              <Pressable
                onPress={() => startOrder('delivery')}
                style={styles.bannerBtn}
                accessibilityRole="button"
              >
                <Text style={styles.bannerBtnText}>Ver más ›</Text>
              </Pressable>
            </View>
            <Ionicons name="people" size={64} color={colors.yellow} />
          </View>

          {/* Recientes */}
          <View style={styles.recentHeader}>
            <View style={styles.recentTitleRow}>
              <Ionicons name="time-outline" size={22} color={colors.navy} />
              <Text style={styles.recentTitle}>Recientes</Text>
            </View>
            <Pressable onPress={() => navigation.navigate('Pedidos')} accessibilityRole="button">
              <Text style={styles.seeAll}>Ver todos ›</Text>
            </Pressable>
          </View>

          {clientHistory.length === 0 ? (
            <Text style={styles.emptyText}>Aún no tienes pedidos. ¡Haz el primero!</Text>
          ) : (
            clientHistory.slice(0, 3).map((item) => (
              <View key={item.id} style={styles.recentRow}>
                <View style={styles.recentIcon}>
                  <Ionicons name="cube-outline" size={20} color={colors.navy} />
                </View>
                <View style={styles.recentInfo}>
                  <Text style={styles.recentAddr} numberOfLines={1}>
                    {item.dropoff}
                  </Text>
                  <Text style={styles.recentMeta} numberOfLines={1}>
                    {item.date} · {item.driverName}
                  </Text>
                </View>
                <Text style={styles.recentPrice}>{formatSoles(item.price)}</Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerViewport: { flex: 1, backgroundColor: colors.background, alignItems: 'center' },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: sizes.maxAppWidth,
    backgroundColor: colors.white,
  },
  content: {
    paddingHorizontal: spacing.cardPadding,
    paddingBottom: 130,
    gap: spacing.lg,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerText: { flex: 1 },
  hello: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.navy,
  },
  helloSub: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  bell: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapCard: {
    borderRadius: radii.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    height: 60,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  searchIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.warningBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchText: {
    flex: 1,
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.lg,
    color: colors.navy,
  },
  cardsRow: { flexDirection: 'row', gap: spacing.md },
  serviceCard: {
    flex: 1,
    minHeight: 200,
    borderRadius: radii.card,
    backgroundColor: colors.warningBackground,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  serviceTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.navy,
  },
  serviceSub: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  serviceIconWrap: { flex: 1, alignItems: 'flex-end', justifyContent: 'center' },
  pricePill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.navy,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
  },
  pricePillText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    color: colors.white,
  },
  goCircle: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.card,
    backgroundColor: colors.yellow,
    padding: spacing.lg,
  },
  urgentIcon: {
    width: 46,
    height: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgentText: { flex: 1 },
  urgentTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.lg,
    color: colors.navy,
  },
  urgentSub: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.navy,
    marginTop: 1,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.card,
    backgroundColor: colors.navy,
    padding: spacing.cardPadding,
  },
  bannerText: { flex: 1, gap: 4 },
  bannerTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.white,
  },
  bannerSub: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  bannerBtn: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xl,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  bannerBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  recentTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  recentTitle: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.lg,
    color: colors.navy,
  },
  seeAll: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  emptyText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radii.input,
    padding: spacing.md,
  },
  recentIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentInfo: { flex: 1 },
  recentAddr: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
  },
  recentMeta: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  recentPrice: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
});

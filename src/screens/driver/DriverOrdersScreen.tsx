import React, { useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AvatarBadge, Card, TagChip, ZyppLogo } from '../../components';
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
import { formatKm, formatSoles, formatTimeAgo } from '../../utils/pricing';

type Props = CompositeScreenProps<
  BottomTabScreenProps<DriverTabParamList, 'Pedidos'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function DriverOrdersScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    driverOnline,
    toggleDriverOnline,
    availableDriverOrders,
    favoriteRequests,
    respondFavoriteRequest,
    balanceOfflineWarning,
    clearBalanceOfflineWarning,
    refreshDriverOrders,
  } = useZypp();

  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState<string | null>(null);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      const added = refreshDriverOrders();
      setRefreshMsg(
        !driverOnline
          ? 'Estás fuera de línea. Actívate para recibir solicitudes.'
          : added > 0
            ? `Llegó${added > 1 ? 'ron' : ''} ${added} solicitud${added > 1 ? 'es' : ''} nueva${added > 1 ? 's' : ''}.`
            : 'No hay solicitudes nuevas por ahora.'
      );
      setRefreshing(false);
    }, 700);
  };

  const [inlineNotice, setInlineNotice] = useState<string | null>(null);
  const pendingFavRequests = favoriteRequests.filter(
    (req) => req.status === 'pending'
  );

  const handleToggleOnline = () => {
    const errorMsg = toggleDriverOnline();
    if (errorMsg) {
      setInlineNotice(errorMsg);
    } else {
      setInlineNotice(null);
    }
  };

  const activeWarning = balanceOfflineWarning ?? inlineNotice;

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="light" />
      <View style={styles.appFrame}>
        {/* Cabecera azul oscuro */}
        <View
          style={[
            styles.header,
            { paddingTop: Math.max(insets.top + 12, 20) },
          ]}
        >
          <ZyppLogo variant="onDark" />

          <View style={styles.onlinePill}>
            <Text
              style={[
                styles.onlineLabel,
                driverOnline ? styles.onlineLabelOn : styles.onlineLabelOff,
              ]}
            >
              {driverOnline ? 'En línea' : 'Fuera de línea'}
            </Text>
            <Switch
              value={driverOnline}
              onValueChange={handleToggleOnline}
              trackColor={{ false: '#475569', true: colors.success }}
              thumbColor={colors.white}
              ios_backgroundColor="#475569"
            />
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.navy}
              colors={[colors.navy]}
            />
          }
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {activeWarning ? (
            <View style={styles.warningBanner}>
              <Ionicons name="warning-outline" size={20} color={colors.navy} />
              <Text style={styles.warningText}>{activeWarning}</Text>
              <Pressable
                onPress={() => {
                  clearBalanceOfflineWarning();
                  setInlineNotice(null);
                  navigation.navigate('Ganancias');
                }}
              >
                <Text style={styles.warningAction}>Recargar</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Solicitud de favorito */}
          {pendingFavRequests.map((req) => (
            <Card key={req.id} style={styles.favRequestCard}>
              <View style={styles.favHeaderRow}>
                <AvatarBadge
                  initials={req.clientInitials}
                  backgroundColor={colors.navy}
                  size={40}
                />
                <Text style={styles.favMessage}>{req.message}</Text>
              </View>

              <View style={styles.favActionsRow}>
                <Pressable
                  onPress={() => respondFavoriteRequest(req.id, false)}
                  style={styles.rejectBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.rejectBtnText}>Rechazar</Text>
                </Pressable>

                <Pressable
                  onPress={() => respondFavoriteRequest(req.id, true)}
                  style={styles.acceptFavBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.acceptFavBtnText}>Aceptar</Text>
                </Pressable>
              </View>
            </Card>
          ))}

          <View style={styles.sectionHeader}>
            <Text style={styles.title}>Pedidos cerca de ti</Text>
            <Text style={styles.subtitle}>
              Radio máximo 7 km · {availableDriverOrders.length} disponibles
            </Text>
            <View style={styles.refreshRow}>
              <Pressable
                onPress={handleRefresh}
                style={styles.refreshBtn}
                accessibilityRole="button"
                accessibilityLabel="Actualizar solicitudes"
              >
                <Ionicons name="refresh" size={16} color={colors.navy} />
                <Text style={styles.refreshText}>Actualizar</Text>
              </Pressable>
              <Text style={styles.refreshHint}>o desliza hacia abajo</Text>
            </View>
            {refreshMsg ? <Text style={styles.refreshMsg}>{refreshMsg}</Text> : null}
          </View>

          {!driverOnline ? (
            <Card style={styles.offlineCard}>
              <Ionicons
                name="moon-outline"
                size={34}
                color={colors.textSecondary}
              />
              <Text style={styles.offlineTitle}>Estás fuera de línea</Text>
              <Text style={styles.offlineSubtitle}>
                Activa el interruptor &ldquo;En línea&rdquo; arriba para recibir
                pedidos dentro de un radio de 7 km.
              </Text>
            </Card>
          ) : (
            <View style={styles.list}>
              {availableDriverOrders.map((order) => (
                <Pressable
                  key={order.id}
                  onPress={() =>
                    navigation.navigate('DetallePedidoRepartidor', {
                      orderId: order.id,
                    })
                  }
                  accessibilityRole="button"
                >
                  <Card style={styles.orderCard}>
                    <View style={styles.cardRow}>
                      <View style={styles.clientCol}>
                        <AvatarBadge
                          initials={order.clientInitials}
                          backgroundColor={order.clientAvatarColor}
                          size={48}
                        />
                        <Text style={styles.clientName} numberOfLines={1}>
                          {order.clientName}
                        </Text>
                        <Text style={styles.clientMeta}>
                          ★ {order.clientRating.toFixed(1)}
                        </Text>
                        <Text style={styles.clientMeta}>({order.clientOrders})</Text>
                        <Text style={styles.clientMeta}>{formatTimeAgo(order.receivedAt)}</Text>
                      </View>

                      <View style={styles.infoCol}>
                        <Text style={styles.orderPrice}>{formatSoles(order.price)}</Text>

                        <View style={styles.kmRow}>
                          <View style={styles.aBadge}>
                            <Text style={styles.aBadgeText}>A</Text>
                          </View>
                          <Text style={styles.kmText}>
                            ~{formatKm(order.pickupDistanceKm)}
                          </Text>
                          <Ionicons name="trail-sign-outline" size={16} color={colors.textSecondary} />
                          <Text style={styles.kmText}>
                            ~{formatKm(order.deliveryDistanceKm)}
                          </Text>
                        </View>

                        <Text style={styles.pickupAddr} numberOfLines={3}>
                          {order.pickupAddress}
                        </Text>
                        <Text style={styles.dropAddr} numberOfLines={2}>
                          {(order.stops?.length ?? 1) > 1
                            ? `${order.stops?.length} entregas · `
                            : ''}
                          {order.dropoffAddress}
                        </Text>

                        <View style={styles.tagsRow}>
                          {order.tags.map((tag) => (
                            <TagChip
                              key={tag}
                              label={tag}
                              tone={tag === 'Urgente' ? 'urgent' : 'warning'}
                            />
                          ))}
                        </View>
                        <Text style={styles.descText} numberOfLines={2}>
                          {order.description}
                        </Text>
                      </View>
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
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
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: spacing.cardPadding,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  onlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  onlineLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
  },
  onlineLabelOn: {
    color: '#6EE7B7',
  },
  onlineLabelOff: {
    color: '#CBD5E1',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.cardPadding,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  warningBanner: {
    backgroundColor: colors.warningBackground,
    borderRadius: radii.input,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  warningText: {
    flex: 1,
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    color: colors.navy,
  },
  warningAction: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.xs,
    color: colors.navy,
    textDecorationLine: 'underline',
  },
  favRequestCard: {
    borderWidth: 2,
    borderColor: colors.navy,
    gap: spacing.md,
  },
  favHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  favMessage: {
    flex: 1,
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textPrimary,
  },
  favActionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rejectBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  acceptFavBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.button,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptFavBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    color: colors.white,
  },
  sectionHeader: {
    gap: 2,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    lineHeight: lineHeights.title,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  offlineCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  offlineTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.lg,
    color: colors.textPrimary,
    marginTop: spacing.xs,
  },
  offlineSubtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  refreshRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.yellow,
    paddingHorizontal: spacing.lg,
    height: 36,
    borderRadius: radii.pill,
  },
  refreshText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    color: colors.navy,
  },
  refreshHint: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  refreshMsg: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.xs,
    color: colors.success,
    marginTop: spacing.sm,
  },
  cardRow: { flexDirection: 'row', gap: spacing.md },
  clientCol: { width: 64, alignItems: 'center', gap: 2 },
  infoCol: { flex: 1, gap: 4 },
  kmRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  aBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aBadgeText: { fontFamily: fontFamilies.extraBold, fontSize: 11, color: colors.navy },
  kmText: { fontFamily: fontFamilies.bold, fontSize: fontSizes.sm, color: colors.textPrimary },
  pickupAddr: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.base,
    lineHeight: lineHeights.base,
    color: colors.textPrimary,
    marginTop: 2,
  },
  dropAddr: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  descText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textPrimary,
  },
  list: {
    gap: spacing.md,
  },
  orderCard: {
    gap: spacing.md,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  routeTitle: {
    flex: 1,
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.lg,
    color: colors.textPrimary,
  },
  orderPrice: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.navy,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  distanceLine: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    color: colors.textSecondary,
  },
  orderBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  clientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  clientName: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    color: colors.textPrimary,
  },
  clientMeta: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  rateBadge: {
    backgroundColor: colors.successBackground,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  rateText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.sm,
    color: colors.success,
  },
});

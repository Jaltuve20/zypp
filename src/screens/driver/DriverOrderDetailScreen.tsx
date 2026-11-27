import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  AvatarBadge,
  Card,
  PriceAdjustModal,
  StaticRouteMap,
  TagChip,
} from '../../components';
import { useZypp } from '../../context/ZyppContext';
import { INITIAL_DRIVER_ORDERS } from '../../data/mockData';
import { RootStackParamList } from '../../navigation/types';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  radii,
  sizes,
  spacing,
} from '../../theme';
import { calculateRealRatePerKm, formatSoles } from '../../utils/pricing';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'DetallePedidoRepartidor'
>;

export function DriverOrderDetailScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { availableDriverOrders, acceptDriverOrder } = useZypp();

  const order =
    availableDriverOrders.find((o) => o.id === route.params.orderId) ??
    INITIAL_DRIVER_ORDERS[0];

  const [proposedPrice, setProposedPrice] = useState(order.price);
  const [counterOpen, setCounterOpen] = useState(false);

  const totalKm = order.pickupDistanceKm + order.deliveryDistanceKm;
  const realRate = calculateRealRatePerKm(proposedPrice, totalKm);

  return (
    <View style={styles.outerViewport}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <StaticRouteMap
          height={185}
          onBackPress={() => navigation.goBack()}
          topOffset={Math.max(insets.top + 8, 14)}
        />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>
            {order.pickupDistrict} → {order.dropoffDistrict}
          </Text>

          <View style={styles.tagsRow}>
            {order.tags.map((tag) => (
              <TagChip key={tag} label={tag} />
            ))}
          </View>

          {/* Barra amarilla de precio real por km */}
          <View style={styles.rateBanner}>
            <Ionicons name="calculator-outline" size={20} color={colors.navy} />
            <Text style={styles.rateBannerText}>
              {formatSoles(realRate)} por km real (
              {proposedPrice.toFixed(0)} ÷ {totalKm.toFixed(1).replace('.0', '')}{' '}
              km)
            </Text>
          </View>

          {/* Tres cuadros con distancias */}
          <View style={styles.distanceBoxesRow}>
            <Card style={styles.distanceBox}>
              <Text style={styles.distLabel}>Tú → Recojo</Text>
              <Text style={styles.distValue}>
                {order.pickupDistanceKm.toFixed(1)} km
              </Text>
            </Card>
            <Card style={styles.distanceBox}>
              <Text style={styles.distLabel}>Recojo → Entrega</Text>
              <Text style={styles.distValue}>
                {order.deliveryDistanceKm.toFixed(1)} km
              </Text>
            </Card>
            <Card style={styles.distanceBox}>
              <Text style={styles.distLabel}>Total</Text>
              <Text style={styles.distValue}>{totalKm.toFixed(1)} km</Text>
            </Card>
          </View>

          {/* Datos del cliente */}
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Cliente</Text>
            <View style={styles.clientRow}>
              <AvatarBadge
                initials={order.clientInitials}
                backgroundColor={order.clientAvatarColor}
                size={44}
              />
              <View style={styles.clientInfo}>
                <Text style={styles.clientName}>{order.clientName}</Text>
                <Text style={styles.clientMeta}>
                  ★ {order.clientRating.toFixed(1)} · {order.clientOrders}{' '}
                  pedidos realizados
                </Text>
              </View>
            </View>
          </Card>

          {/* Detalles, direcciones y teléfonos */}
          <Card style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Información del envío</Text>
            <Text style={styles.detailLine}>
              <Text style={styles.detailBold}>Recojo: </Text>
              {order.pickupAddress}
            </Text>
            <Text style={styles.detailLine}>
              <Text style={styles.detailBold}>Entrega: </Text>
              {order.dropoffAddress}
            </Text>
            <Text style={styles.detailLine}>
              <Text style={styles.detailBold}>Qué se envía: </Text>
              {order.description}
            </Text>
            <Text style={styles.detailLine}>
              <Text style={styles.detailBold}>Quien entrega: </Text>
              +51 {order.senderPhone}
            </Text>
            <Text style={styles.detailLine}>
              <Text style={styles.detailBold}>Quien recibe: </Text>
              +51 {order.receiverPhone}
            </Text>
          </Card>
        </ScrollView>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom + 12, spacing.lg) },
          ]}
        >
          <Pressable
            onPress={() => setCounterOpen(true)}
            style={styles.counterBtn}
            accessibilityRole="button"
          >
            <Text style={styles.counterBtnText}>Contraofertar</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              acceptDriverOrder(order, proposedPrice);
              navigation.navigate('EntregaRepartidor');
            }}
            style={styles.acceptBtn}
            accessibilityRole="button"
          >
            <Text style={styles.acceptBtnText}>
              Aceptar {formatSoles(proposedPrice)}
            </Text>
          </Pressable>
        </View>

        <PriceAdjustModal
          visible={counterOpen}
          title="Contraofertar pedido"
          subtitle="Propón un nuevo monto para este envío."
          initialPrice={proposedPrice}
          minPrice={4}
          confirmLabel="Aplicar monto"
          onClose={() => setCounterOpen(false)}
          onConfirm={(newPrice) => {
            setProposedPrice(newPrice);
            setCounterOpen(false);
          }}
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
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: sizes.maxAppWidth,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.cardPadding,
    gap: spacing.lg,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    lineHeight: lineHeights.title,
    color: colors.textPrimary,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  rateBanner: {
    backgroundColor: colors.yellow,
    borderRadius: radii.input,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rateBannerText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.md,
    color: colors.navy,
  },
  distanceBoxesRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  distanceBox: {
    flex: 1,
    padding: spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  distLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  distValue: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.base,
    color: colors.navy,
  },
  sectionCard: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  clientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
  },
  clientMeta: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  detailLine: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textPrimary,
  },
  detailBold: {
    fontFamily: fontFamilies.bold,
    color: colors.navy,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.cardPadding,
    paddingTop: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  counterBtn: {
    flex: 1,
    height: sizes.buttonHeight,
    borderRadius: radii.button,
    borderWidth: 1.5,
    borderColor: colors.navy,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.navy,
  },
  acceptBtn: {
    flex: 1.3,
    height: sizes.buttonHeight,
    borderRadius: radii.button,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptBtnText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.navy,
  },
});

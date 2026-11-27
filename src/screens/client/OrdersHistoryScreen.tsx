import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, TagChip } from '../../components';
import { useZypp } from '../../context/ZyppContext';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  sizes,
  spacing,
} from '../../theme';
import { formatSoles } from '../../utils/pricing';

export function OrdersHistoryScreen() {
  const insets = useSafeAreaInsets();
  const { clientHistory } = useZypp();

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
          <Text style={styles.title}>Mis pedidos</Text>
          <Text style={styles.subtitle}>Historial de envíos recientes</Text>

          <View style={styles.list}>
            {clientHistory.map((item) => (
              <Card key={item.id} style={styles.card}>
                <View style={styles.topRow}>
                  <Text style={styles.dateText}>{item.date}</Text>
                  <TagChip label={item.status} tone="success" />
                </View>

                <Text style={styles.routeText}>
                  {item.pickup} → {item.dropoff}
                </Text>

                <View style={styles.bottomRow}>
                  <Text style={styles.driverText}>
                    Repartidor: {item.driverName}
                  </Text>
                  <Text style={styles.priceText}>{formatSoles(item.price)}</Text>
                </View>
              </Card>
            ))}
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
  list: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  routeText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    color: colors.textPrimary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  driverText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  priceText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.lg,
    color: colors.navy,
  },
});

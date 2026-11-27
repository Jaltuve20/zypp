import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, radii, sizes, spacing } from '../theme';

type TabIconMap = Record<string, keyof typeof Ionicons.glyphMap>;

const ICON_MAP: TabIconMap = {
  Inicio: 'home-outline',
  Favoritos: 'heart-outline',
  Pedidos: 'receipt-outline',
  Ganancias: 'wallet-outline',
  Perfil: 'person-outline',
};

const ACTIVE_ICON_MAP: TabIconMap = {
  Inicio: 'home',
  Favoritos: 'heart',
  Pedidos: 'receipt',
  Ganancias: 'wallet',
  Perfil: 'person',
};

export function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.outerWrapper}>
      <View
        style={[
          styles.bar,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const iconName = isFocused
            ? ACTIVE_ICON_MAP[route.name] ?? 'ellipse'
            : ICON_MAP[route.name] ?? 'ellipse-outline';

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tabItem}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
            >
              <View
                style={[
                  styles.iconCapsule,
                  isFocused && styles.iconCapsuleActive,
                ]}
              >
                <Ionicons
                  name={iconName}
                  size={20}
                  color={isFocused ? colors.navy : colors.textSecondary}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  isFocused ? styles.labelActive : styles.labelInactive,
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    backgroundColor: colors.white,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bar: {
    width: '100%',
    maxWidth: sizes.maxAppWidth,
    flexDirection: 'row',
    backgroundColor: colors.white,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  iconCapsule: {
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  iconCapsuleActive: {
    backgroundColor: colors.yellow,
  },
  label: {
    fontSize: fontSizes.xs,
  },
  labelActive: {
    fontFamily: fontFamilies.bold,
    color: colors.navy,
  },
  labelInactive: {
    fontFamily: fontFamilies.medium,
    color: colors.textSecondary,
  },
});

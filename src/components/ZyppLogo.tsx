import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamilies, fontSizes, lineHeights, radii, spacing } from '../theme';

interface ZyppLogoProps {
  variant?: 'onDark' | 'onLight';
}

export function ZyppLogo({ variant = 'onDark' }: ZyppLogoProps) {
  const textColor = variant === 'onLight' ? colors.navy : colors.textOnDark;

  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <Path
            d="M13.5 2.5L5.5 13H11.5L10.5 21.5L18.5 11H12.5L13.5 2.5Z"
            fill={colors.navy}
            stroke={colors.navy}
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      <Text style={[styles.brandText, { color: textColor }]}>ZYPP</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badge: {
    width: 42,
    height: 42,
    borderRadius: radii.logo,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.brand,
    lineHeight: lineHeights.brand,
    letterSpacing: -0.5,
  },
});

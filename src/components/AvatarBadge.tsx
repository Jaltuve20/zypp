import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontFamilies, fontSizes, radii } from '../theme';

interface AvatarBadgeProps {
  initials: string;
  backgroundColor?: string;
  size?: number;
  status?: 'online' | 'offline';
}

export function AvatarBadge({
  initials,
  backgroundColor = colors.navy,
  size = 44,
  status,
}: AvatarBadgeProps) {
  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: radii.pill,
            backgroundColor,
          },
        ]}
      >
        <Text style={styles.initials}>{initials}</Text>
      </View>

      {status ? (
        <View
          style={[
            styles.dot,
            {
              backgroundColor:
                status === 'online' ? colors.success : colors.textPlaceholder,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    color: colors.white,
  },
  dot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 13,
    height: 13,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.white,
  },
});

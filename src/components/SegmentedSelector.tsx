import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, lineHeights, radii, spacing } from '../theme';

export interface SelectorOption<T extends string> {
  value: T;
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
}

interface SegmentedSelectorProps<T extends string> {
  options: readonly SelectorOption<T>[];
  selectedValue: T | null;
  onSelect: (value: T) => void;
}

export function SegmentedSelector<T extends string>({
  options,
  selectedValue,
  onSelect,
}: SegmentedSelectorProps<T>) {
  return (
    <View style={styles.capsule}>
      {options.map((option) => {
        const isSelected = option.value === selectedValue;

        return (
          <Pressable
            key={option.value}
            onPress={() => onSelect(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={[styles.option, isSelected && styles.optionSelected]}
          >
            <Ionicons
              name={option.iconName}
              size={18}
              color={isSelected ? colors.yellow : colors.textSecondary}
            />
            <Text
              style={[
                styles.optionText,
                isSelected ? styles.optionTextSelected : styles.optionTextUnselected,
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  capsule: {
    flexDirection: 'row',
    backgroundColor: colors.capsuleBg,
    borderRadius: radii.input,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 44,
    borderRadius: radii.input - 2,
    paddingHorizontal: spacing.md,
  },
  optionSelected: {
    backgroundColor: colors.navy,
  },
  optionText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
  },
  optionTextSelected: {
    color: colors.textOnDark,
  },
  optionTextUnselected: {
    color: colors.textSecondary,
  },
});

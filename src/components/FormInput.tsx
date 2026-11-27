import React, { useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontFamilies, fontSizes, lineHeights, radii, sizes, spacing } from '../theme';

interface FormInputProps extends TextInputProps {
  iconName: keyof typeof Ionicons.glyphMap;
  prefixText?: string;
  error?: string;
  rightAccessory?: React.ReactNode;
  inputRef?: React.Ref<React.ComponentRef<typeof TextInput>>;
}

export function FormInput({
  iconName,
  prefixText,
  error,
  rightAccessory,
  inputRef,
  onFocus,
  onBlur,
  style,
  ...rest
}: FormInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : isFocused
      ? colors.borderFocus
      : colors.border;

  const iconColor = error
    ? colors.error
    : isFocused
      ? colors.navy
      : colors.textSecondary;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.inputBox,
          { borderColor },
          error ? styles.errorSurface : undefined,
        ]}
      >
        <Ionicons
          name={iconName}
          size={20}
          color={iconColor}
          style={styles.leftIcon}
        />

        {prefixText ? (
          <View style={styles.prefixContainer}>
            <Text style={styles.prefixText}>{prefixText}</Text>
            <View style={styles.prefixDivider} />
          </View>
        ) : null}

        <TextInput
          ref={inputRef}
          placeholderTextColor={colors.textPlaceholder}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, webNoOutline, style]}
          {...rest}
        />

        {rightAccessory ? (
          <View style={styles.rightAccessory}>{rightAccessory}</View>
        ) : null}
      </View>

      {error ? (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const webNoOutline =
  Platform.OS === 'web'
    ? ({ outlineStyle: 'none' } as unknown as object)
    : undefined;

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inputBox: {
    height: sizes.inputHeight,
    borderRadius: radii.input,
    borderWidth: 1.5,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  errorSurface: {
    backgroundColor: colors.errorBackground,
  },
  leftIcon: {
    marginRight: spacing.md,
  },
  prefixContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  prefixText: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
  },
  prefixDivider: {
    width: 1,
    height: 20,
    backgroundColor: colors.border,
    marginLeft: spacing.md,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  rightAccessory: {
    marginLeft: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    marginTop: 6,
    marginLeft: spacing.xs,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    color: colors.error,
  },
});

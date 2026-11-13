import React, { memo } from 'react';
import { View, TextInput, StyleSheet, TextInputProps, ViewStyle } from 'react-native';
import Typography from './Typography';
import { COLORS, SIZES } from '@constants/theme';
import { useTheme } from '@contexts/ThemeContext';

interface Props extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

const ShopInput = ({ label, error, containerStyle, style, ...rest }: Props) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <Typography variant="body2" color={colors.text} style={styles.label}>
          {label}
        </Typography>
      ) : null}

      <TextInput
        placeholderTextColor={colors.textLight}
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: colors.textLight,
            color: colors.text,
          },
          error ? styles.inputError : null,
          style,
        ]}
        {...rest}
      />

      {error ? (
        <Typography variant="small" color={COLORS.error} style={styles.error}>
          {error}
        </Typography>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: SIZES.padding,
  },
  label: {
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: SIZES.radius,
    paddingHorizontal: SIZES.padding,
    fontSize: SIZES.body1,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  error: {
    marginTop: 4,
  },
});

export default memo(ShopInput);

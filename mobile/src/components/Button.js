import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, radius, font } from '../theme';

export default function Button({ title, onPress, loading, variant = 'primary', style }) {
  const bg = variant === 'primary' ? colors.accent
    : variant === 'green' ? colors.accentGreen
    : variant === 'danger' ? colors.accentRed
    : colors.bgCard;

  return (
    <TouchableOpacity
      style={[styles.btn, { backgroundColor: bg }, style]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.8}
    >
      {loading
        ? <ActivityIndicator color="#fff" />
        : <Text style={styles.text}>{title}</Text>
      }
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  text: {
    color: colors.text,
    fontSize: font.md,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

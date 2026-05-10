import React from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { colors, radius, font, spacing } from '../theme';

export default function Input({ label, error, ...props }) {
  return (
    <View style={styles.wrap}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && { borderColor: colors.accentRed }]}
        placeholderTextColor={colors.textMuted}
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: { color: colors.textMuted, fontSize: font.sm, marginBottom: 6 },
  input: {
    backgroundColor: colors.bgInput,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontSize: font.md,
    paddingHorizontal: 16,
    height: 52,
  },
  error: { color: colors.accentRed, fontSize: font.sm, marginTop: 4 },
});

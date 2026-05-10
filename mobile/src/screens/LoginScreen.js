import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, ScrollView, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { colors, spacing, font } from '../theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Заполни все поля');
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      Alert.alert('Ошибка', e.response?.data?.detail || 'Неверный email или пароль');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior="padding">
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>💪 FitApp</Text>
        <Text style={styles.title}>Вход</Text>

        <Input label="Email" value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" placeholder="you@email.com" />
        <Input label="Пароль" value={password} onChangeText={setPassword}
          secureTextEntry placeholder="••••••••" />

        <Button title="Войти" onPress={handleLogin} loading={loading} style={styles.btn} />

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>Нет аккаунта? <Text style={{ color: colors.accent }}>Зарегистрироваться</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  logo: { fontSize: 40, textAlign: 'center', marginBottom: spacing.sm },
  title: { fontSize: font.xxl, fontWeight: '800', color: colors.text, marginBottom: spacing.xl },
  btn: { marginTop: spacing.md, marginBottom: spacing.lg },
  link: { color: colors.textMuted, textAlign: 'center', fontSize: font.md },
});

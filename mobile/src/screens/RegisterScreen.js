import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import { colors, spacing, font } from '../theme';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ email: '', username: '', password: '', fitness_goal: 'tone' });
  const [loading, setLoading] = useState(false);

  const set = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  const goals = [
    { key: 'weight_loss', label: '🔥 Похудение' },
    { key: 'muscle_gain', label: '💪 Масса' },
    { key: 'tone', label: '⚡ Тонус' },
    { key: 'endurance', label: '🏃 Выносливость' },
  ];

  const handleRegister = async () => {
  if (!form.email || !form.username || !form.password)
    return Alert.alert('Заполни обязательные поля');
  setLoading(true);
  try {
    await register(form);
  } catch (e) {
    console.log('FULL ERROR:', JSON.stringify(e));
    console.log('RESPONSE:', JSON.stringify(e.response));
    console.log('MESSAGE:', e.message);
    Alert.alert('Ошибка', e.message + ' | ' + JSON.stringify(e.response?.data));
  } finally {
    setLoading(false);
  }
};

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior="padding">
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Регистрация</Text>

        <Input label="Email *" value={form.email} onChangeText={set('email')}
          keyboardType="email-address" autoCapitalize="none" placeholder="you@email.com" />
        <Input label="Никнейм *" value={form.username} onChangeText={set('username')}
          autoCapitalize="none" placeholder="ox_fit" />
        <Input label="Пароль *" value={form.password} onChangeText={set('password')}
          secureTextEntry placeholder="минимум 6 символов" />

        <Text style={styles.label}>Цель</Text>
        <View style={styles.goals}>
          {goals.map(g => (
            <Button
              key={g.key}
              title={g.label}
              variant={form.fitness_goal === g.key ? 'primary' : 'outline'}
              onPress={() => set('fitness_goal')(g.key)}
              style={styles.goalBtn}
            />
          ))}
        </View>

        <Button title="Создать аккаунт" onPress={handleRegister} loading={loading} style={styles.btn} />
        <Button title="Уже есть аккаунт" variant="outline"
          onPress={() => navigation.goBack()} style={{ marginTop: 8 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingTop: 60 },
  title: { fontSize: font.xxl, fontWeight: '800', color: colors.text, marginBottom: spacing.xl },
  label: { color: colors.textMuted, fontSize: font.sm, marginBottom: spacing.sm },
  goals: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg },
  goalBtn: { flex: 1, minWidth: '45%', height: 44 },
  btn: { marginTop: spacing.md },
});

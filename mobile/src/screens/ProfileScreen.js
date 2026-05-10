import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { getHistory, updateMe } from '../services/api';
import { colors, spacing, font } from '../theme';
import { useEffect } from 'react';

export default function ProfileScreen() {
  const { user, logout, setUser } = useAuth();
  const [history, setHistory] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ height: String(user?.height || ''), weight: String(user?.weight || ''), age: String(user?.age || ''), fitness_goal: user?.fitness_goal || '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getHistory().then(r => setHistory(r.data)).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await updateMe({
        height: form.height ? Number(form.height) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
        age: form.age ? Number(form.age) : undefined,
        fitness_goal: form.fitness_goal || undefined,
      });
      setUser(data);
      setEditing(false);
    } catch {
      Alert.alert('Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const totalWorkouts = history.length;
  const totalMinutes = history.reduce((s, h) => s + (h.duration_minutes || 0), 0);

  const goalLabel = {
    weight_loss: '🔥 Похудение', muscle_gain: '💪 Набор массы',
    tone: '⚡ Тонус', endurance: '🏃 Выносливость',
  };

  return (
    <ScrollView style={styles.root}>
      {/* Шапка */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.username?.[0]?.toUpperCase()}</Text>
        </View>
        <Text style={styles.username}>@{user?.username}</Text>
        <Text style={styles.goal}>{goalLabel[user?.fitness_goal] || '—'}</Text>
        {user?.is_premium && <Text style={styles.premium}>⭐ Premium</Text>}
      </View>

      {/* Статистика */}
      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{totalWorkouts}</Text>
          <Text style={styles.statLabel}>тренировок</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{totalMinutes}</Text>
          <Text style={styles.statLabel}>минут</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{user?.weight || '—'}</Text>
          <Text style={styles.statLabel}>кг</Text>
        </View>
      </View>

      {/* Параметры */}
      {!editing ? (
        <Card>
          <Text style={styles.section}>Параметры</Text>
          <Text style={styles.param}>📏 Рост: {user?.height || '—'} см</Text>
          <Text style={styles.param}>⚖️ Вес: {user?.weight || '—'} кг</Text>
          <Text style={styles.param}>🎂 Возраст: {user?.age || '—'}</Text>
          <Button title="Редактировать" variant="outline" onPress={() => setEditing(true)} style={{ marginTop: spacing.md }} />
        </Card>
      ) : (
        <Card>
          <Text style={styles.section}>Редактирование</Text>
          <Input label="Рост (см)" value={form.height} onChangeText={v => setForm(f => ({ ...f, height: v }))} keyboardType="numeric" />
          <Input label="Вес (кг)" value={form.weight} onChangeText={v => setForm(f => ({ ...f, weight: v }))} keyboardType="numeric" />
          <Input label="Возраст" value={form.age} onChangeText={v => setForm(f => ({ ...f, age: v }))} keyboardType="numeric" />
          <Text style={styles.section}>Цель</Text>
<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
  {[
    { key: 'weight_loss', label: '🔥 Похудение' },
    { key: 'muscle_gain', label: '💪 Масса' },
    { key: 'tone', label: '⚡ Тонус' },
    { key: 'endurance', label: '🏃 Выносливость' },
  ].map(g => (
    <TouchableOpacity
      key={g.key}
      onPress={() => setForm(f => ({ ...f, fitness_goal: g.key }))}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: form.fitness_goal === g.key ? colors.accent : colors.border,
        backgroundColor: form.fitness_goal === g.key ? colors.accent + '33' : colors.bgCard,
      }}
    >
      <Text style={{ color: form.fitness_goal === g.key ? colors.accent : colors.textMuted }}>
        {g.label}
      </Text>
    </TouchableOpacity>
  ))}
</View>
          <Button title="Сохранить" onPress={handleSave} loading={saving} />
          <Button title="Отмена" variant="outline" onPress={() => setEditing(false)} style={{ marginTop: 8 }} />
        </Card>
      )}

      {/* История */}
      <Text style={styles.sectionTitle}>История тренировок</Text>
      {history.length === 0
        ? <Card><Text style={styles.empty}>История пуста</Text></Card>
        : history.map(s => (
          <Card key={s.id}>
            <Text style={styles.histTitle}>{s.program}</Text>
            <Text style={styles.histMeta}>{s.duration_minutes} мин · {new Date(s.start_time).toLocaleDateString('ru')}</Text>
            {s.notes && <Text style={styles.notes}>{s.notes}</Text>}
          </Card>
        ))
      }

      <Button title="Выйти" variant="danger" onPress={logout} style={styles.logout} />
      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { alignItems: 'center', paddingTop: 60, paddingBottom: spacing.lg },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '800' },
  username: { color: colors.text, fontSize: font.xl, fontWeight: '800' },
  goal: { color: colors.textMuted, fontSize: font.md, marginTop: 4 },
  premium: { color: '#FFD700', fontSize: font.sm, marginTop: 4 },
  stats: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: spacing.lg, marginBottom: spacing.lg },
  statItem: { alignItems: 'center' },
  statNum: { color: colors.text, fontSize: font.xl, fontWeight: '800' },
  statLabel: { color: colors.textMuted, fontSize: font.sm },
  section: { color: colors.textMuted, fontSize: font.sm, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: font.lg, fontWeight: '700', marginHorizontal: spacing.lg, marginTop: spacing.lg, marginBottom: spacing.sm },
  param: { color: colors.text, fontSize: font.md, marginBottom: spacing.sm },
  histTitle: { color: colors.text, fontSize: font.md, fontWeight: '600' },
  histMeta: { color: colors.textMuted, fontSize: font.sm, marginTop: 2 },
  notes: { color: colors.textMuted, fontSize: font.sm, marginTop: 4, fontStyle: 'italic' },
  empty: { color: colors.textMuted, textAlign: 'center', padding: spacing.sm },
  logout: { marginHorizontal: spacing.lg, marginTop: spacing.lg },
});

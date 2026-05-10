import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Button from '../components/Button';
import { getHistory, getPrograms } from '../services/api';
import { colors, spacing, font } from '../theme';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [h, p] = await Promise.all([getHistory(), getPrograms()]);
      setHistory(h.data.slice(0, 3));
      setPrograms(p.data.slice(0, 3));
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const goalLabel = {
    weight_loss: '🔥 Похудение', muscle_gain: '💪 Набор массы',
    tone: '⚡ Тонус', endurance: '🏃 Выносливость',
  };

  return (
    <ScrollView style={styles.root} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}>
      {/* Приветствие */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Привет, {user?.username} 👋</Text>
        <Text style={styles.goal}>{goalLabel[user?.fitness_goal] || 'Установи цель'}</Text>
      </View>

      {/* Быстрый старт */}
      <Button
        title="🏋️  Начать тренировку"
        onPress={() => navigation.navigate('Exercises')}
        style={styles.startBtn}
        variant="primary"
      />

      {/* Последние тренировки */}
      <Text style={styles.section}>Последние тренировки</Text>
      {history.length === 0
        ? <Card><Text style={styles.empty}>Пока тренировок нет — давай исправим это 💪</Text></Card>
        : history.map(s => (
          <Card key={s.id}>
            <Text style={styles.cardTitle}>{s.program}</Text>
            <Text style={styles.cardSub}>{s.duration_minutes} мин · {new Date(s.start_time).toLocaleDateString('ru')}</Text>
          </Card>
        ))
      }

      {/* Популярные программы */}
      <Text style={styles.section}>Программы</Text>
      {programs.length === 0
        ? <Card><Text style={styles.empty}>Программ пока нет</Text></Card>
        : programs.map(p => (
          <Card key={p.id}>
            <Text style={styles.cardTitle}>{p.name}</Text>
            <Text style={styles.cardSub}>{p.difficulty} · {p.duration_days} дней</Text>
          </Card>
        ))
      }
      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { padding: spacing.lg, paddingTop: 60 },
  greeting: { fontSize: font.xxl, fontWeight: '800', color: colors.text },
  goal: { color: colors.textMuted, marginTop: 4, fontSize: font.md },
  startBtn: { marginHorizontal: spacing.lg, marginBottom: spacing.lg },
  section: { fontSize: font.lg, fontWeight: '700', color: colors.text, marginHorizontal: spacing.lg, marginBottom: spacing.sm, marginTop: spacing.md },
  cardTitle: { color: colors.text, fontSize: font.md, fontWeight: '600' },
  cardSub: { color: colors.textMuted, fontSize: font.sm, marginTop: 4 },
  empty: { color: colors.textMuted, textAlign: 'center', padding: spacing.sm },
});

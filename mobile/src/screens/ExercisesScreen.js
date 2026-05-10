import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import Card from '../components/Card';
import Button from '../components/Button';
import { getExercises, getLiveCount, startSession } from '../services/api';
import { colors, spacing, font } from '../theme';

const FILTERS = [
  { label: 'Все', type: null },
  { label: '🏠 Дома', type: 'home' },
  { label: '🏋️ Зал', type: 'gym' },
];

export default function ExercisesScreen({ navigation }) {
  const [exercises, setExercises] = useState([]);
  const [filter, setFilter] = useState(null);
  const [liveCounts, setLiveCounts] = useState({});
  const [loadingId, setLoadingId] = useState(null);

  const load = async () => {
    const { data } = await getExercises(filter ? { type: filter } : {});
    setExercises(data);
    data.forEach(async (ex) => {
      try {
        const r = await getLiveCount(ex.id);
        setLiveCounts(prev => ({ ...prev, [ex.id]: r.data.active_users }));
      } catch {}
    });
  };

  useEffect(() => { load(); }, [filter]);

  const handleStart = async (exercise) => {
    if (loadingId) return;
    setLoadingId(exercise.id);
    try {
      const { data } = await startSession({ program_id: null });
      navigation.navigate('Workout', {
        sessionId: data.session_id,
        exercise,
      });
    } catch (e) {
      alert('Не удалось начать тренировку');
    } finally {
      setLoadingId(null);
    }
  };

  const diffColor = {
    beginner: colors.accentGreen,
    intermediate: colors.accent,
    advanced: colors.accentRed,
  };

  return (
    <ScrollView style={styles.root}>
      <Text style={styles.title}>Упражнения</Text>

      <View style={styles.filters}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.label}
            style={[styles.chip, filter === f.type && styles.chipActive]}
            onPress={() => setFilter(f.type)}
          >
            <Text style={[styles.chipText, filter === f.type && styles.chipTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {exercises.map(ex => (
        <Card key={ex.id}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{ex.name}</Text>
              <Text style={styles.muscles}>{ex.target_muscles}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: (diffColor[ex.difficulty] || colors.accent) + '22' }]}>
              <Text style={[styles.badgeText, { color: diffColor[ex.difficulty] || colors.accent }]}>
                {ex.difficulty}
              </Text>
            </View>
          </View>

          {ex.description && <Text style={styles.desc}>{ex.description}</Text>}

          <View style={styles.footer}>
            <Text style={styles.live}>
              🔴 {liveCounts[ex.id] ?? '0'} тренируются
            </Text>
            <Button
              title="Начать"
              onPress={() => handleStart(ex)}
              loading={loadingId === ex.id}
              style={styles.startBtn}
            />
          </View>
        </Card>
      ))}
      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: font.xl, fontWeight: '800', color: colors.text, margin: spacing.lg, marginTop: 60 },
  filters: { flexDirection: 'row', paddingHorizontal: spacing.lg, gap: 8, marginBottom: spacing.md },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgCard },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.textMuted, fontSize: font.sm },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  name: { color: colors.text, fontSize: font.md, fontWeight: '700' },
  muscles: { color: colors.textMuted, fontSize: font.sm, marginTop: 2 },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: font.sm, fontWeight: '600' },
  desc: { color: colors.textMuted, fontSize: font.sm, marginTop: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  live: { color: colors.textMuted, fontSize: font.sm },
  startBtn: { height: 36, paddingHorizontal: 16 },
});

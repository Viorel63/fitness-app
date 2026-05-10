import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Vibration } from 'react-native';
import { finishSession } from '../services/api';
import { colors, spacing, font, radius } from '../theme';

export default function WorkoutScreen({ route, navigation }) {
  const { sessionId, exercise } = route.params;

  const [seconds, setSeconds] = useState(0);
  const [sets, setSets] = useState([]);
  const [currentReps, setCurrentReps] = useState(10);
  const [isResting, setIsResting] = useState(false);
  const [restSeconds, setRestSeconds] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const timerRef = useRef(null);
  const restRef = useRef(null);

  // Основной таймер
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // Таймер отдыха
  useEffect(() => {
    if (isResting) {
      restRef.current = setInterval(() => {
        setRestSeconds(s => {
          if (s <= 1) {
            clearInterval(restRef.current);
            setIsResting(false);
            Vibration.vibrate(500);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(restRef.current);
  }, [isResting]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const handleAddSet = () => {
    const newSet = { reps: currentReps, time: seconds };
    setSets(prev => [...prev, newSet]);
    setIsResting(true);
    setRestSeconds(60);
    Vibration.vibrate(200);
  };

  const handleFinish = async () => {
    Alert.alert(
      'Завершить тренировку?',
      `Время: ${formatTime(seconds)}\nПодходов: ${sets.length}`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Завершить',
          onPress: async () => {
            setFinishing(true);
            clearInterval(timerRef.current);
            try {
              await finishSession(sessionId);
              navigation.replace('Main');
            } catch (e) {
              Alert.alert('Ошибка', 'Не удалось завершить тренировку');
              setFinishing(false);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.root}>
      {/* Шапка */}
      <View style={styles.header}>
        <Text style={styles.exerciseName}>{exercise?.name || 'Тренировка'}</Text>
        <Text style={styles.muscles}>{exercise?.target_muscles}</Text>
      </View>

      {/* Таймер */}
      <View style={styles.timerWrap}>
        <Text style={styles.timer}>{formatTime(seconds)}</Text>
        <Text style={styles.timerLabel}>время тренировки</Text>
      </View>

      {/* Отдых */}
      {isResting && (
        <View style={styles.restBanner}>
          <Text style={styles.restText}>😮‍💨 Отдых — {restSeconds} сек</Text>
          <TouchableOpacity onPress={() => { clearInterval(restRef.current); setIsResting(false); }}>
            <Text style={styles.restSkip}>Пропустить</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Счётчик повторений */}
      <View style={styles.repsWrap}>
        <Text style={styles.repsLabel}>Повторений</Text>
        <View style={styles.repsRow}>
          <TouchableOpacity style={styles.repsBtn} onPress={() => setCurrentReps(r => Math.max(1, r - 1))}>
            <Text style={styles.repsBtnText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.repsNum}>{currentReps}</Text>
          <TouchableOpacity style={styles.repsBtn} onPress={() => setCurrentReps(r => r + 1)}>
            <Text style={styles.repsBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Кнопка подхода */}
      <TouchableOpacity
        style={[styles.setBtn, isResting && { opacity: 0.5 }]}
        onPress={handleAddSet}
        disabled={isResting}
        activeOpacity={0.8}
      >
        <Text style={styles.setBtnText}>✅ Подход выполнен</Text>
      </TouchableOpacity>

      {/* История подходов */}
      <ScrollView style={styles.sets}>
        {sets.length === 0
          ? <Text style={styles.setsEmpty}>Подходы появятся здесь</Text>
          : sets.map((s, i) => (
            <View key={i} style={styles.setRow}>
              <Text style={styles.setNum}>Подход {i + 1}</Text>
              <Text style={styles.setReps}>{s.reps} повт.</Text>
              <Text style={styles.setTime}>{formatTime(s.time)}</Text>
            </View>
          ))
        }
      </ScrollView>

      {/* Завершить */}
      <TouchableOpacity
        style={styles.finishBtn}
        onPress={handleFinish}
        disabled={finishing}
        activeOpacity={0.8}
      >
        <Text style={styles.finishText}>{finishing ? 'Завершаем...' : '🏁 Завершить тренировку'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingTop: 60 },
  header: { paddingHorizontal: spacing.lg, marginBottom: spacing.lg },
  exerciseName: { fontSize: font.xl, fontWeight: '800', color: colors.text },
  muscles: { color: colors.textMuted, fontSize: font.sm, marginTop: 4 },
  timerWrap: { alignItems: 'center', marginBottom: spacing.lg },
  timer: { fontSize: 64, fontWeight: '800', color: colors.accent, letterSpacing: 2 },
  timerLabel: { color: colors.textMuted, fontSize: font.sm, marginTop: 4 },
  restBanner: {
    marginHorizontal: spacing.lg, marginBottom: spacing.md,
    backgroundColor: colors.accentGreen + '22', borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.accentGreen,
    padding: spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'
  },
  restText: { color: colors.accentGreen, fontWeight: '700', fontSize: font.md },
  restSkip: { color: colors.textMuted, fontSize: font.sm },
  repsWrap: { alignItems: 'center', marginBottom: spacing.lg },
  repsLabel: { color: colors.textMuted, fontSize: font.sm, marginBottom: spacing.sm },
  repsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  repsBtn: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center'
  },
  repsBtnText: { color: colors.text, fontSize: 28, fontWeight: '300' },
  repsNum: { fontSize: 52, fontWeight: '800', color: colors.text, minWidth: 80, textAlign: 'center' },
  setBtn: {
    marginHorizontal: spacing.lg, marginBottom: spacing.md,
    backgroundColor: colors.accent, borderRadius: radius.md,
    height: 56, alignItems: 'center', justifyContent: 'center'
  },
  setBtnText: { color: '#fff', fontSize: font.lg, fontWeight: '700' },
  sets: { flex: 1, paddingHorizontal: spacing.lg },
  setsEmpty: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.md },
  setRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border
  },
  setNum: { color: colors.textMuted, fontSize: font.sm, flex: 1 },
  setReps: { color: colors.text, fontSize: font.sm, fontWeight: '700', flex: 1, textAlign: 'center' },
  setTime: { color: colors.textMuted, fontSize: font.sm, flex: 1, textAlign: 'right' },
  finishBtn: {
    margin: spacing.lg, backgroundColor: colors.accentRed,
    borderRadius: radius.md, height: 56, alignItems: 'center', justifyContent: 'center'
  },
  finishText: { color: '#fff', fontSize: font.md, fontWeight: '700' },
});

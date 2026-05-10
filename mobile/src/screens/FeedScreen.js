import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, TextInput, Alert, TouchableOpacity } from 'react-native';
import Card from '../components/Card';
import Button from '../components/Button';
import { getFeed, getFriends, addFriend } from '../services/api';
import api from '../services/api';
import { colors, spacing, font, radius } from '../theme';

export default function FeedScreen() {
  const [feed, setFeed] = useState([]);
  const [friends, setFriends] = useState([]);
  const [username, setUsername] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [f, fr] = await Promise.all([getFeed(), getFriends()]);
      setFeed(f.data);
      setFriends(fr.data);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleSearch = async () => {
    if (!username.trim()) return;
    setSearching(true);
    setSearchResult(null);
    try {
      const { data } = await api.get(`/users/by-username/${username.trim()}`);
      setSearchResult(data);
    } catch {
      Alert.alert('Не найден', `Пользователь @${username} не найден`);
    } finally {
      setSearching(false);
    }
  };

  const handleAddFriend = async (userId) => {
    setAdding(true);
    try {
      const { data } = await addFriend(userId);
      Alert.alert('✅', data.message);
      setSearchResult(null);
      setUsername('');
      load();
    } catch (e) {
      Alert.alert('Ошибка', e.response?.data?.detail || 'Не удалось добавить');
    } finally {
      setAdding(false);
    }
  };

  const alreadyFriend = (id) => friends.some(f => f.id === id);

  return (
    <ScrollView style={styles.root} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}>
      <Text style={styles.title}>Лента</Text>

      {/* Поиск друга */}
      <Card>
        <Text style={styles.sectionLabel}>Найти друга</Text>
        <View style={styles.searchRow}>
          <Text style={styles.at}>@</Text>
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            placeholder="никнейм"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            onSubmitEditing={handleSearch}
          />
          <Button title="Найти" onPress={handleSearch} loading={searching} style={styles.searchBtn} />
        </View>

        {/* Результат поиска */}
        {searchResult && (
          <View style={styles.searchResult}>
            <View>
              <Text style={styles.resultName}>@{searchResult.username}</Text>
              <Text style={styles.resultGoal}>{searchResult.fitness_goal || 'цель не указана'}</Text>
            </View>
            {alreadyFriend(searchResult.id)
              ? <Text style={styles.alreadyFriend}>✅ В друзьях</Text>
              : <Button title="Добавить" onPress={() => handleAddFriend(searchResult.id)} loading={adding} style={styles.addBtn} />
            }
          </View>
        )}
      </Card>

      {/* Список друзей */}
      {friends.length > 0 && (
        <>
          <Text style={styles.section}>Друзья ({friends.length})</Text>
          <View style={styles.friendsRow}>
            {friends.map(f => (
              <View key={f.id} style={styles.friendChip}>
                <Text style={styles.friendName}>@{f.username}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {/* Лента */}
      <Text style={styles.section}>Активность друзей</Text>
      {feed.length === 0
        ? <Card><Text style={styles.empty}>Добавь друзей чтобы видеть их тренировки</Text></Card>
        : feed.map((item, i) => (
          <Card key={i}>
            <Text style={styles.feedUser}>@{item.username}</Text>
            <Text style={styles.feedProgram}>{item.program}</Text>
            <Text style={styles.feedMeta}>
              {item.duration_minutes} мин · {new Date(item.when).toLocaleDateString('ru')}
            </Text>
          </Card>
        ))
      }
      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: font.xl, fontWeight: '800', color: colors.text, margin: spacing.lg, marginTop: 60 },
  sectionLabel: { color: colors.textMuted, fontSize: font.sm, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.sm },
  section: { color: colors.textMuted, fontSize: font.sm, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginHorizontal: spacing.lg, marginTop: spacing.lg, marginBottom: spacing.sm },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  at: { color: colors.textMuted, fontSize: font.lg },
  input: { flex: 1, backgroundColor: colors.bgInput, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, color: colors.text, paddingHorizontal: 12, height: 44 },
  searchBtn: { height: 44, paddingHorizontal: 16 },
  searchResult: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  resultName: { color: colors.text, fontWeight: '700', fontSize: font.md },
  resultGoal: { color: colors.textMuted, fontSize: font.sm, marginTop: 2 },
  addBtn: { height: 36, paddingHorizontal: 16 },
  alreadyFriend: { color: colors.accentGreen, fontSize: font.sm, fontWeight: '700' },
  friendsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  friendChip: { backgroundColor: colors.bgCard, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: colors.border },
  friendName: { color: colors.text, fontSize: font.sm },
  feedUser: { color: colors.accent, fontWeight: '700', fontSize: font.sm },
  feedProgram: { color: colors.text, fontSize: font.md, fontWeight: '600', marginTop: 2 },
  feedMeta: { color: colors.textMuted, fontSize: font.sm, marginTop: 4 },
  empty: { color: colors.textMuted, textAlign: 'center', padding: spacing.sm },
});

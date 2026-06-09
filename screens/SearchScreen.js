import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, FlatList,
  TouchableOpacity, Image, ActivityIndicator,
  StatusBar, Keyboard, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';

const SUGGESTIONS = ['Chicken', 'Pasta', 'Beef', 'Salmon', 'Sushi', 'Pancakes', 'Curry', 'Pizza'];

export default function SearchScreen({ navigation }) {
  const { theme } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const animateIn = () => Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();

  const handleSearch = useCallback(async (text) => {
    const q = (text ?? query).trim();
    if (!q) { setResults([]); setSearched(false); return; }
    setLoading(true); setError(null); setSearched(true);
    fadeAnim.setValue(0);
    Keyboard.dismiss();
    try {
      const res  = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.meals || []);
      animateIn();
    } catch {
      setError('Erreur réseau. Vérifie ta connexion.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const renderMeal = ({ item }) => {
    const fav = isFavorite(item.idMeal);
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
        onPress={() => navigation.navigate('MealDetail', { mealId: item.idMeal })}
        activeOpacity={0.85}
      >
        <Image source={{ uri: item.strMealThumb }} style={styles.thumb} />
        <View style={styles.cardBody}>
          <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={2}>
            {item.strMeal}
          </Text>
          <View style={styles.pills}>
            {item.strArea ? (
              <View style={[styles.pill, { backgroundColor: theme.chip, borderColor: theme.border }]}>
                <Text style={[styles.pillText, { color: theme.subtext }]}>🌍 {item.strArea}</Text>
              </View>
            ) : null}
            {item.strCategory ? (
              <View style={[styles.pill, { backgroundColor: theme.primary + '20', borderColor: theme.primary + '40' }]}>
                <Text style={[styles.pillText, { color: theme.primary }]}>{item.strCategory}</Text>
              </View>
            ) : null}
          </View>
        </View>
        <TouchableOpacity
          style={[styles.favBtn, { backgroundColor: fav ? theme.primary + '22' : theme.chip }]}
          onPress={() => toggleFavorite({ idMeal: item.idMeal, strMeal: item.strMeal, strMealThumb: item.strMealThumb })}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <Text style={{ fontSize: 20 }}>{fav ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.eyebrow, { color: theme.subtext }]}>RECHERCHE</Text>
        <Text style={[styles.title, { color: theme.text }]}>🔍 Trouve un plat</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={[styles.inputWrap, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
          <Text style={styles.searchEmoji}>🔎</Text>
          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="Ex: Chicken, Pasta, Sushi…"
            placeholderTextColor={theme.placeholder}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSearch(query)}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); setResults([]); setSearched(false); }}>
              <Text style={[styles.clearBtn, { color: theme.placeholder }]}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.goBtn, { backgroundColor: theme.primary }]}
          onPress={() => handleSearch(query)}
          activeOpacity={0.85}
        >
          <Text style={styles.goBtnText}>Go</Text>
        </TouchableOpacity>
      </View>

      {/* Suggestions chips (when not searched) */}
      {!searched && !loading && (
        <View style={styles.suggestWrap}>
          <Text style={[styles.suggestLabel, { color: theme.subtext }]}>Suggestions rapides</Text>
          <View style={styles.suggestRow}>
            {SUGGESTIONS.map(s => (
              <TouchableOpacity
                key={s}
                style={[styles.suggestChip, { backgroundColor: theme.categoryBg, borderColor: theme.border }]}
                onPress={() => { setQuery(s); handleSearch(s); }}
              >
                <Text style={[styles.suggestText, { color: theme.text }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* States */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.stateText, { color: theme.subtext }]}>Recherche en cours…</Text>
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={styles.emoji}>⚠️</Text>
          <Text style={[styles.stateText, { color: theme.text }]}>{error}</Text>
        </View>
      ) : searched && results.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emoji}>😶</Text>
          <Text style={[styles.stateText, { color: theme.text }]}>Aucun plat trouvé</Text>
          <Text style={[styles.stateHint, { color: theme.subtext }]}>Essaie un autre mot-clé</Text>
        </View>
      ) : results.length > 0 ? (
        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          <FlatList
            data={results}
            keyExtractor={i => i.idMeal}
            renderItem={renderMeal}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              <Text style={[styles.resultCount, { color: theme.subtext }]}>
                {results.length} résultat{results.length > 1 ? 's' : ''} pour « {query} »
              </Text>
            }
          />
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14, borderBottomWidth: 1 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.6, marginBottom: 2 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  searchRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 14, alignItems: 'center', gap: 10 },
  inputWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1.5, paddingHorizontal: 14, height: 48 },
  searchEmoji: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, fontSize: 15, height: 48 },
  clearBtn: { fontSize: 16, paddingLeft: 8, fontWeight: '600' },
  goBtn: { height: 48, paddingHorizontal: 20, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  goBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  suggestWrap: { paddingHorizontal: 20, marginBottom: 8 },
  suggestLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.5, marginBottom: 10 },
  suggestRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  suggestText: { fontSize: 13, fontWeight: '600' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 60 },
  emoji: { fontSize: 52, marginBottom: 14 },
  stateText: { fontSize: 17, fontWeight: '700', marginBottom: 6 },
  stateHint: { fontSize: 14 },
  list: { paddingHorizontal: 16, paddingBottom: 30 },
  resultCount: { fontSize: 13, fontWeight: '600', marginBottom: 12, marginTop: 4 },
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, marginBottom: 12, overflow: 'hidden' },
  thumb: { width: 90, height: 90 },
  cardBody: { flex: 1, padding: 12 },
  cardTitle: { fontSize: 14, fontWeight: '700', lineHeight: 20, marginBottom: 8 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, borderWidth: 1 },
  pillText: { fontSize: 11, fontWeight: '600' },
  favBtn: { width: 44, height: 90, justifyContent: 'center', alignItems: 'center' },
});

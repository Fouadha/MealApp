import React, { useEffect, useReducer } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Image, ActivityIndicator, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';

const initialState = {
  categories: [], selectedCategory: '', meals: [], loading: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload, selectedCategory: action.payload[0]?.strCategory || '', loading: true };
    case 'SELECT_CATEGORY':
      return { ...state, selectedCategory: action.payload, meals: [], loading: true };
    case 'SET_MEALS':
      return { ...state, meals: action.payload, loading: false };
    default: return state;
  }
}

export default function HomeScreen({ navigation }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { theme, toggleTheme } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { categories, selectedCategory, meals, loading } = state;

  useEffect(() => {
    fetch('https://www.themealdb.com/api/json/v1/1/categories.php')
      .then(r => r.json())
      .then(d => dispatch({ type: 'SET_CATEGORIES', payload: d.categories || [] }))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedCategory) return;
    fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${selectedCategory}`)
      .then(r => r.json())
      .then(d => dispatch({ type: 'SET_MEALS', payload: d.meals || [] }))
      .catch(console.error);
  }, [selectedCategory]);

  const renderCategory = ({ item }) => {
    const sel = item.strCategory === selectedCategory;
    return (
      <TouchableOpacity
        style={[styles.chip, {
          backgroundColor: sel ? theme.primary : theme.categoryBg,
          borderColor: sel ? theme.primary : theme.border,
        }]}
        onPress={() => dispatch({ type: 'SELECT_CATEGORY', payload: item.strCategory })}
        activeOpacity={0.8}
      >
        <Image source={{ uri: item.strCategoryThumb }} style={styles.chipImg} />
        <Text style={[styles.chipLabel, { color: sel ? '#fff' : theme.subtext }]} numberOfLines={1}>
          {item.strCategory}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderMeal = ({ item }) => {
    const fav = isFavorite(item.idMeal);
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.card, shadowColor: theme.shadow }]}
        onPress={() => navigation.navigate('MealDetail', { mealId: item.idMeal })}
        activeOpacity={0.88}
      >
        <Image source={{ uri: item.strMealThumb }} style={styles.cardImg} />
        <TouchableOpacity
          style={[styles.heartBtn, { backgroundColor: fav ? theme.primary : 'rgba(0,0,0,0.38)' }]}
          onPress={() => toggleFavorite({ idMeal: item.idMeal, strMeal: item.strMeal, strMealThumb: item.strMealThumb })}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <Text style={{ fontSize: 14 }}>{fav ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
        <View style={styles.cardFoot}>
          <Text style={[styles.cardName, { color: theme.text }]} numberOfLines={2}>
            {item.strMeal}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View>
          <Text style={[styles.eyebrow, { color: theme.subtext }]}>DÉCOUVREZ</Text>
          <Text style={[styles.title, { color: theme.text }]}>🍽 Meal Explorer</Text>
        </View>
        <TouchableOpacity
          style={[styles.themeBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={toggleTheme}
        >
          <Text style={{ fontSize: 18 }}>{theme.isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>
      </View>

      {/* Categories horizontal strip */}
      <View style={styles.catSection}>
        <Text style={[styles.sectionEyebrow, { color: theme.subtext }]}>CATÉGORIES</Text>
        {categories.length === 0
          ? <View style={styles.catLoader}><ActivityIndicator color={theme.primary} /></View>
          : <FlatList
              data={categories}
              keyExtractor={i => i.idCategory}
              renderItem={renderCategory}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catList}
            />
        }
      </View>

      {/* Section title row */}
      <View style={styles.sectionRow}>
        <View style={[styles.accentBar, { backgroundColor: theme.primary }]} />
        <Text style={[styles.sectionTitle, { color: theme.text }]}>{selectedCategory}</Text>
        {meals.length > 0 && (
          <View style={[styles.badge, { backgroundColor: theme.primary }]}>
            <Text style={styles.badgeText}>{meals.length}</Text>
          </View>
        )}
      </View>

      {loading
        ? <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={[styles.loaderText, { color: theme.subtext }]}>Chargement…</Text>
          </View>
        : <FlatList
            data={meals}
            keyExtractor={i => i.idMeal}
            renderItem={renderMeal}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.mealList}
            showsVerticalScrollIndicator={false}
          />
      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14, borderBottomWidth: 1 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.6, marginBottom: 2 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  themeBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  catSection: { marginBottom: 4 },
  sectionEyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, paddingHorizontal: 20, marginTop: 14, marginBottom: 10 },
  catLoader: { height: 100, justifyContent: 'center', alignItems: 'center' },
  catList: { paddingHorizontal: 16, paddingBottom: 4 },
  chip: { alignItems: 'center', justifyContent: 'center', marginRight: 10, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 16, borderWidth: 1.5, width: 86 },
  chipImg: { width: 50, height: 50, borderRadius: 10, marginBottom: 5 },
  chipLabel: { fontSize: 10, fontWeight: '700', textAlign: 'center' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginTop: 14, marginBottom: 12 },
  accentBar: { width: 4, height: 20, borderRadius: 2, marginRight: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '800', flex: 1, letterSpacing: -0.3 },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  mealList: { paddingHorizontal: 16, paddingBottom: 30 },
  row: { justifyContent: 'space-between', marginBottom: 16 },
  card: { width: '48.5%', borderRadius: 16, overflow: 'hidden', position: 'relative', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 3 },
  cardImg: { width: '100%', height: 128 },
  heartBtn: { position: 'absolute', top: 8, right: 8, width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', zIndex: 2 },
  cardFoot: { padding: 10 },
  cardName: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  loaderWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: { marginTop: 10, fontSize: 14 },
});

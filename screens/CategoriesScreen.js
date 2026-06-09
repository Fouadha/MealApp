import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Image, ActivityIndicator, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

export default function CategoriesScreen({ navigation }) {
  const { theme } = useTheme();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // expanded category detail
  const [meals, setMeals] = useState([]);
  const [mealsLoading, setMealsLoading] = useState(false);

  useEffect(() => {
    fetch('https://www.themealdb.com/api/json/v1/1/categories.php')
      .then(r => r.json())
      .then(d => { setCategories(d.categories || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const selectCategory = (cat) => {
    if (selected?.strCategory === cat.strCategory) {
      setSelected(null); setMeals([]); return;
    }
    setSelected(cat);
    setMeals([]);
    setMealsLoading(true);
    fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${cat.strCategory}`)
      .then(r => r.json())
      .then(d => { setMeals(d.meals || []); setMealsLoading(false); })
      .catch(() => setMealsLoading(false));
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.eyebrow, { color: theme.subtext }]}>EXPLORER</Text>
        <Text style={[styles.title, { color: theme.text }]}>🗂 Catégories</Text>
        <Text style={[styles.sub, { color: theme.subtext }]}>
          {categories.length} catégories disponibles
        </Text>
      </View>

      <FlatList
        data={categories}
        keyExtractor={i => i.idCategory}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isOpen = selected?.strCategory === item.strCategory;
          return (
            <View>
              {/* Category row card */}
              <TouchableOpacity
                style={[
                  styles.catCard,
                  {
                    backgroundColor: isOpen ? theme.primary : theme.card,
                    borderColor: isOpen ? theme.primary : theme.border,
                    shadowColor: theme.shadow,
                  },
                ]}
                onPress={() => selectCategory(item)}
                activeOpacity={0.85}
              >
                <Image source={{ uri: item.strCategoryThumb }} style={styles.catImg} />
                <View style={styles.catBody}>
                  <Text style={[styles.catName, { color: isOpen ? '#fff' : theme.text }]}>
                    {item.strCategory}
                  </Text>
                  <Text
                    style={[styles.catDesc, { color: isOpen ? 'rgba(255,255,255,0.82)' : theme.subtext }]}
                    numberOfLines={2}
                  >
                    {item.strCategoryDescription}
                  </Text>
                </View>
                <Text style={[styles.chevron, { color: isOpen ? '#fff' : theme.subtext }]}>
                  {isOpen ? '▲' : '▼'}
                </Text>
              </TouchableOpacity>

              {/* Expanded meals strip */}
              {isOpen && (
                <View style={[styles.mealsPanel, { backgroundColor: theme.background, borderColor: theme.border }]}>
                  {mealsLoading
                    ? <ActivityIndicator color={theme.primary} style={{ margin: 16 }} />
                    : meals.length === 0
                      ? <Text style={[styles.emptyPanel, { color: theme.subtext }]}>Aucun plat trouvé</Text>
                      : <FlatList
                          data={meals.slice(0, 10)}
                          keyExtractor={m => m.idMeal}
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.mealStrip}
                          renderItem={({ item: m }) => (
                            <TouchableOpacity
                              style={[styles.mealThumbCard, { backgroundColor: theme.card, shadowColor: theme.shadow }]}
                              onPress={() => navigation.navigate('MealDetail', { mealId: m.idMeal })}
                              activeOpacity={0.85}
                            >
                              <Image source={{ uri: m.strMealThumb }} style={styles.mealThumb} />
                              <Text style={[styles.mealThumbName, { color: theme.text }]} numberOfLines={2}>
                                {m.strMeal}
                              </Text>
                            </TouchableOpacity>
                          )}
                        />
                  }
                  {!mealsLoading && meals.length > 10 && (
                    <TouchableOpacity
                      style={[styles.seeAllBtn, { borderColor: theme.primary }]}
                      onPress={() => navigation.navigate('HomeTab', { screen: 'HomeTab', category: item.strCategory })}
                    >
                      <Text style={[styles.seeAllText, { color: theme.primary }]}>
                        Voir les {meals.length} plats →
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14, borderBottomWidth: 1, marginBottom: 4 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.6, marginBottom: 2 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5, marginBottom: 2 },
  sub: { fontSize: 13, fontWeight: '500' },
  list: { padding: 16, paddingBottom: 30 },
  catCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 18, borderWidth: 1.5,
    marginBottom: 4, padding: 12,
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 5, elevation: 2,
  },
  catImg: { width: 60, height: 60, borderRadius: 12, marginRight: 14 },
  catBody: { flex: 1 },
  catName: { fontSize: 16, fontWeight: '800', marginBottom: 3 },
  catDesc: { fontSize: 12, lineHeight: 17 },
  chevron: { fontSize: 12, marginLeft: 8 },
  mealsPanel: {
    borderWidth: 1, borderTopWidth: 0,
    borderBottomLeftRadius: 18, borderBottomRightRadius: 18,
    marginBottom: 12, overflow: 'hidden',
  },
  emptyPanel: { margin: 16, fontSize: 13 },
  mealStrip: { padding: 12 },
  mealThumbCard: {
    width: 110, borderRadius: 12, marginRight: 10, overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  mealThumb: { width: 110, height: 80 },
  mealThumbName: { fontSize: 11, fontWeight: '600', padding: 7, lineHeight: 15 },
  seeAllBtn: {
    alignSelf: 'center', marginBottom: 12,
    paddingHorizontal: 18, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5,
  },
  seeAllText: { fontSize: 13, fontWeight: '700' },
});

import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Image, ScrollView,
  TouchableOpacity, ActivityIndicator, StatusBar, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';

export default function RandomScreen({ navigation }) {
  const { theme } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const fetchRandom = async () => {
    setLoading(true); setFetched(false);
    fadeAnim.setValue(0);
    Animated.loop(
      Animated.timing(spinAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
    ).start();
    try {
      const res  = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
      const data = await res.json();
      setMeal(data.meals?.[0] || null);
      setFetched(true);
      spinAnim.stopAnimation();
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    } catch {
      spinAnim.stopAnimation();
    } finally {
      setLoading(false);
    }
  };

  const getIngredients = (m) => {
    const list = [];
    for (let i = 1; i <= 20; i++) {
      const name = m[`strIngredient${i}`];
      const qty  = m[`strMeasure${i}`];
      if (name && name.trim()) list.push({ name: name.trim(), qty: qty?.trim() || '' });
    }
    return list;
  };

  const fav = meal ? isFavorite(meal.idMeal) : false;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.eyebrow, { color: theme.subtext }]}>DÉCOUVERTE</Text>
        <Text style={[styles.title, { color: theme.text }]}>🎲 Plat aléatoire</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Dice button */}
        <View style={styles.diceWrap}>
          <Animated.Text style={[styles.dice, { transform: [{ rotate: spin }] }]}>🎲</Animated.Text>
          <Text style={[styles.diceHint, { color: theme.subtext }]}>
            {fetched ? 'Nouveau tirage ?' : 'Lance le dé pour découvrir\nun plat aléatoire'}
          </Text>
          <TouchableOpacity
            style={[styles.rollBtn, { backgroundColor: loading ? theme.subtext : theme.primary }]}
            onPress={fetchRandom}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.rollBtnText}>{fetched ? '🎲 Relancer' : '🎲 Tirer un plat'}</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Result card */}
        {fetched && meal && (
          <Animated.View style={[styles.resultCard, { opacity: fadeAnim, backgroundColor: theme.card, borderColor: theme.border }]}>

            {/* Image hero */}
            <View style={styles.imgWrap}>
              <Image source={{ uri: meal.strMealThumb }} style={styles.mealImg} />
              <View style={styles.imgOverlay} />
              {/* Fav btn floating */}
              <TouchableOpacity
                style={[styles.floatFav, { backgroundColor: fav ? theme.primary : 'rgba(0,0,0,0.4)' }]}
                onPress={() => toggleFavorite({ idMeal: meal.idMeal, strMeal: meal.strMeal, strMealThumb: meal.strMealThumb })}
              >
                <Text style={{ fontSize: 20 }}>{fav ? '❤️' : '🤍'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.cardContent}>
              {/* Tags */}
              <View style={styles.tags}>
                {meal.strArea ? (
                  <View style={[styles.tag, { backgroundColor: theme.chip, borderColor: theme.border }]}>
                    <Text style={[styles.tagText, { color: theme.subtext }]}>🌍 {meal.strArea}</Text>
                  </View>
                ) : null}
                {meal.strCategory ? (
                  <View style={[styles.tag, { backgroundColor: theme.primary + '20', borderColor: theme.primary + '40' }]}>
                    <Text style={[styles.tagText, { color: theme.primary }]}>🏷 {meal.strCategory}</Text>
                  </View>
                ) : null}
              </View>

              <Text style={[styles.mealName, { color: theme.text }]}>{meal.strMeal}</Text>

              {/* Quick ingredients preview */}
              <View style={[styles.ingredBox, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <Text style={[styles.ingredTitle, { color: theme.text }]}>
                  Ingrédients ({getIngredients(meal).length})
                </Text>
                <Text style={[styles.ingredList, { color: theme.subtext }]} numberOfLines={3}>
                  {getIngredients(meal).map(i => i.name).join(' · ')}
                </Text>
              </View>

              {/* CTA */}
              <TouchableOpacity
                style={[styles.viewBtn, { backgroundColor: theme.primary }]}
                onPress={() => navigation.navigate('MealDetail', { mealId: meal.idMeal })}
                activeOpacity={0.85}
              >
                <Text style={styles.viewBtnText}>Voir la recette complète →</Text>
              </TouchableOpacity>

            </View>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14, borderBottomWidth: 1 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.6, marginBottom: 2 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  scroll: { padding: 20, paddingBottom: 40 },
  diceWrap: { alignItems: 'center', marginBottom: 28 },
  dice: { fontSize: 64, marginBottom: 14 },
  diceHint: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  rollBtn: { paddingHorizontal: 32, paddingVertical: 16, borderRadius: 30 },
  rollBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  resultCard: { borderRadius: 24, overflow: 'hidden', borderWidth: 1 },
  imgWrap: { position: 'relative' },
  mealImg: { width: '100%', height: 220 },
  imgOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 60, backgroundColor: 'rgba(0,0,0,0.15)' },
  floatFav: { position: 'absolute', top: 14, right: 14, width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  cardContent: { padding: 18 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  tag: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  tagText: { fontSize: 12, fontWeight: '600' },
  mealName: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4, lineHeight: 28, marginBottom: 14 },
  ingredBox: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 18 },
  ingredTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  ingredList: { fontSize: 13, lineHeight: 20 },
  viewBtn: { paddingVertical: 15, borderRadius: 30, alignItems: 'center' },
  viewBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});

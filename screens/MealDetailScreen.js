import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Image, ScrollView,
  ActivityIndicator, TouchableOpacity, StatusBar, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';

export default function MealDetailScreen({ route, navigation }) {
  const { mealId } = route.params;
  const [meal, setMeal]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState('ingredients'); // 'ingredients' | 'steps'
  const { theme }             = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`)
      .then(r => r.json())
      .then(d => { if (d.meals?.[0]) setMeal(d.meals[0]); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [mealId]);

  const getIngredients = (m) => {
    const list = [];
    for (let i = 1; i <= 20; i++) {
      const name = m[`strIngredient${i}`];
      const qty  = m[`strMeasure${i}`];
      if (name?.trim()) list.push({ name: name.trim(), qty: qty?.trim() || '' });
    }
    return list;
  };

  const getSteps = (text) =>
    text ? text.split(/\r\n|\r|\n/).map(s => s.trim()).filter(s => s.length > 0) : [];

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingTxt, { color: theme.subtext }]}>Chargement…</Text>
      </View>
    );
  }

  if (!meal) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <Text style={styles.bigEmoji}>😕</Text>
        <Text style={[styles.errorTxt, { color: theme.text }]}>Plat introuvable.</Text>
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: theme.primary }]} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnTxt}>← Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const ingredients = getIngredients(meal);
  const steps       = getSteps(meal.strInstructions);
  const fav         = isFavorite(meal.idMeal);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Hero Image ── */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: meal.strMealThumb }} style={styles.heroImg} />
          <View style={styles.heroOverlay} />
          <TouchableOpacity
            style={[styles.floatBtn, { backgroundColor: theme.card }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.floatBtnTxt, { color: theme.text }]}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.floatBtnRight, { backgroundColor: fav ? theme.primary : 'rgba(0,0,0,0.4)' }]}
            onPress={() => toggleFavorite({ idMeal: meal.idMeal, strMeal: meal.strMeal, strMealThumb: meal.strMealThumb })}
          >
            <Text style={{ fontSize: 20 }}>{fav ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
        </View>

        {/* ── Content sheet ── */}
        <View style={[styles.sheet, { backgroundColor: theme.background }]}>

          {/* Tags + Title */}
          <View style={styles.tags}>
            {meal.strArea && (
              <View style={[styles.tag, { backgroundColor: theme.chip, borderColor: theme.border }]}>
                <Text style={[styles.tagTxt, { color: theme.subtext }]}>🌍 {meal.strArea}</Text>
              </View>
            )}
            {meal.strCategory && (
              <View style={[styles.tag, { backgroundColor: theme.primary + '20', borderColor: theme.primary + '40' }]}>
                <Text style={[styles.tagTxt, { color: theme.primary }]}>🏷 {meal.strCategory}</Text>
              </View>
            )}
          </View>

          <Text style={[styles.mealTitle, { color: theme.text }]}>{meal.strMeal}</Text>

          {/* ── Stats bar ── */}
          <View style={[styles.statsBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.stat}>
              <Text style={[styles.statNum, { color: theme.primary }]}>{ingredients.length}</Text>
              <Text style={[styles.statLabel, { color: theme.subtext }]}>Ingrédients</Text>
            </View>
            <View style={[styles.statSep, { backgroundColor: theme.border }]} />
            <View style={styles.stat}>
              <Text style={[styles.statNum, { color: theme.primary }]}>{steps.length}</Text>
              <Text style={[styles.statLabel, { color: theme.subtext }]}>Étapes</Text>
            </View>
            <View style={[styles.statSep, { backgroundColor: theme.border }]} />
            <View style={styles.stat}>
              <Text style={[styles.statNum, { color: theme.primary }]}>{meal.strArea || '—'}</Text>
              <Text style={[styles.statLabel, { color: theme.subtext }]}>Origine</Text>
            </View>
          </View>

          {/* ── Tab switcher ── */}
          <View style={[styles.tabSwitcher, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {['ingredients', 'steps'].map(t => (
              <TouchableOpacity
                key={t}
                style={[
                  styles.tabBtn,
                  tab === t && { backgroundColor: theme.primary },
                ]}
                onPress={() => setTab(t)}
              >
                <Text style={[styles.tabBtnTxt, { color: tab === t ? '#fff' : theme.subtext }]}>
                  {t === 'ingredients' ? '🥕 Ingrédients' : '👨‍🍳 Instructions'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── Ingredients tab ── */}
          {tab === 'ingredients' && (
            <View style={[styles.ingredCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              {ingredients.map((item, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.ingredRow,
                    idx < ingredients.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border },
                  ]}
                >
                  <View style={[styles.ingredDot, { backgroundColor: theme.primary }]} />
                  <Text style={[styles.ingredName, { color: theme.text }]}>{item.name}</Text>
                  <Text style={[styles.ingredQty, { color: theme.primary }]}>{item.qty}</Text>
                </View>
              ))}
            </View>
          )}

          {/* ── Steps tab ── */}
          {tab === 'steps' && (
            <View style={styles.stepsWrap}>
              {steps.map((step, idx) => (
                <View key={idx} style={[styles.stepRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <View style={[styles.stepCircle, { backgroundColor: theme.primary }]}>
                    <Text style={styles.stepNum}>{idx + 1}</Text>
                  </View>
                  <Text style={[styles.stepTxt, { color: theme.text }]}>{step}</Text>
                </View>
              ))}
            </View>
          )}

          {/* ── YouTube / Source links ── */}
          <View style={styles.linksRow}>
            {meal.strYoutube ? (
              <TouchableOpacity
                style={[styles.linkBtn, { backgroundColor: '#FF0000' }]}
                onPress={() => Linking.openURL(meal.strYoutube)}
              >
                <Text style={styles.linkBtnTxt}>▶ YouTube</Text>
              </TouchableOpacity>
            ) : null}
            {meal.strSource ? (
              <TouchableOpacity
                style={[styles.linkBtn, { backgroundColor: theme.chip, borderColor: theme.border, borderWidth: 1 }]}
                onPress={() => Linking.openURL(meal.strSource)}
              >
                <Text style={[styles.linkBtnTxt, { color: theme.text }]}>🔗 Source</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {/* ── Fav big button ── */}
          <TouchableOpacity
            style={[styles.favBigBtn, { backgroundColor: fav ? theme.primary : theme.chip, borderColor: fav ? theme.primary : theme.border }]}
            onPress={() => toggleFavorite({ idMeal: meal.idMeal, strMeal: meal.strMeal, strMealThumb: meal.strMealThumb })}
          >
            <Text style={{ fontSize: 20, marginRight: 8 }}>{fav ? '❤️' : '🤍'}</Text>
            <Text style={[styles.favBigBtnTxt, { color: fav ? '#fff' : theme.text }]}>
              {fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: theme.primary, alignSelf: 'center', marginBottom: 10 }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backBtnTxt}>← Retour à la liste</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingTxt: { marginTop: 14, fontSize: 14 },
  bigEmoji: { fontSize: 48, marginBottom: 12 },
  errorTxt: { fontSize: 18, fontWeight: '600', marginBottom: 20 },
  heroWrap: { position: 'relative' },
  heroImg: { width: '100%', height: 280 },
  heroOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, backgroundColor: 'rgba(0,0,0,0.18)' },
  floatBtn: { position: 'absolute', top: 16, left: 16, width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  floatBtnTxt: { fontSize: 20, fontWeight: '700', lineHeight: 22 },
  floatBtnRight: { position: 'absolute', top: 16, right: 16, width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 4 },
  sheet: { padding: 20, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -24 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  tag: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  tagTxt: { fontSize: 12, fontWeight: '600' },
  mealTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5, lineHeight: 30, marginBottom: 16 },
  statsBar: { flexDirection: 'row', borderRadius: 16, borderWidth: 1, marginBottom: 20, overflow: 'hidden' },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  statNum: { fontSize: 16, fontWeight: '800', marginBottom: 2 },
  statLabel: { fontSize: 11, fontWeight: '600' },
  statSep: { width: 1, marginVertical: 10 },
  tabSwitcher: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, padding: 4, marginBottom: 16, gap: 4 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  tabBtnTxt: { fontSize: 13, fontWeight: '700' },
  ingredCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 20 },
  ingredRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  ingredDot: { width: 8, height: 8, borderRadius: 4, marginRight: 14 },
  ingredName: { flex: 1, fontSize: 15, fontWeight: '500' },
  ingredQty: { fontSize: 14, fontWeight: '700' },
  stepsWrap: { marginBottom: 20 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10, borderRadius: 14, padding: 14, borderWidth: 1 },
  stepCircle: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', flexShrink: 0, marginRight: 12, marginTop: 1 },
  stepNum: { color: '#fff', fontSize: 13, fontWeight: '800' },
  stepTxt: { flex: 1, fontSize: 14, lineHeight: 22 },
  linksRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  linkBtn: { flex: 1, paddingVertical: 12, borderRadius: 14, alignItems: 'center' },
  linkBtnTxt: { color: '#fff', fontSize: 14, fontWeight: '700' },
  favBigBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 14, paddingVertical: 14, borderRadius: 30, borderWidth: 1.5 },
  favBigBtnTxt: { fontSize: 15, fontWeight: '700' },
  backBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 30 },
  backBtnTxt: { color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
});

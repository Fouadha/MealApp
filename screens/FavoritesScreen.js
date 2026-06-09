import React from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Image, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';

export default function FavoritesScreen({ navigation }) {
  const { theme } = useTheme();
  const { favorites, toggleFavorite } = useFavorites();

  const renderItem = ({ item, index }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }]}
      onPress={() => navigation.navigate('MealDetail', { mealId: item.idMeal })}
      activeOpacity={0.85}
    >
      <Image source={{ uri: item.strMealThumb }} style={styles.thumb} />
      {/* Rank bubble */}
      <View style={[styles.rank, { backgroundColor: theme.primary }]}>
        <Text style={styles.rankText}>{index + 1}</Text>
      </View>
      <View style={styles.cardFoot}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>{item.strMeal}</Text>
        <TouchableOpacity
          style={[styles.removeBtn, { backgroundColor: theme.primary + '18', borderColor: theme.border }]}
          onPress={() => toggleFavorite(item)}
          hitSlop={{ top: 6, right: 6, bottom: 6, left: 6 }}
        >
          <Text style={{ fontSize: 14 }}>❤️</Text>
          <Text style={[styles.removeTxt, { color: theme.primary }]}>Retirer</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <View>
          <Text style={[styles.eyebrow, { color: theme.subtext }]}>MES RECETTES</Text>
          <Text style={[styles.title, { color: theme.text }]}>❤️ Favoris</Text>
        </View>
        {favorites.length > 0 && (
          <View style={[styles.countBadge, { backgroundColor: theme.primary }]}>
            <Text style={styles.countText}>{favorites.length}</Text>
          </View>
        )}
      </View>

      {favorites.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🫙</Text>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>Aucun favori pour l'instant</Text>
          <Text style={[styles.emptyHint, { color: theme.subtext }]}>
            Appuie sur 🤍 dans un plat pour l'ajouter ici
          </Text>
          <TouchableOpacity
            style={[styles.exploreBtn, { backgroundColor: theme.primary }]}
            onPress={() => navigation.navigate('HomeTab')}
          >
            <Text style={styles.exploreTxt}>Explorer les recettes</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={i => i.idMeal}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={[styles.listHeader, { color: theme.subtext }]}>
              {favorites.length} plat{favorites.length > 1 ? 's' : ''} sauvegardé{favorites.length > 1 ? 's' : ''}
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 14, borderBottomWidth: 1 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.6, marginBottom: 2 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  countBadge: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  countText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, paddingBottom: 60 },
  emptyEmoji: { fontSize: 64, marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  emptyHint: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  exploreBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: 30 },
  exploreTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },
  list: { padding: 16, paddingBottom: 30 },
  listHeader: { fontSize: 13, fontWeight: '600', marginBottom: 14 },
  row: { justifyContent: 'space-between', marginBottom: 16 },
  card: { width: '48.5%', borderRadius: 16, overflow: 'hidden', position: 'relative', borderWidth: 1, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 5, elevation: 2 },
  thumb: { width: '100%', height: 120 },
  rank: { position: 'absolute', top: 8, left: 8, width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center', zIndex: 2 },
  rankText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  cardFoot: { padding: 10 },
  name: { fontSize: 13, fontWeight: '600', lineHeight: 17, marginBottom: 8 },
  removeBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1, gap: 4 },
  removeTxt: { fontSize: 11, fontWeight: '700' },
});

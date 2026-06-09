import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { FavoritesProvider, useFavorites } from './context/FavoritesContext';

import HomeScreen       from './screens/HomeScreen';
import SearchScreen     from './screens/SearchScreen';
import CategoriesScreen from './screens/CategoriesScreen';
import FavoritesScreen  from './screens/FavoritesScreen';
import RandomScreen     from './screens/RandomScreen';
import MealDetailScreen from './screens/MealDetailScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

/* ─── Custom Tab Bar ─────────────────────────────────────────────── */
const TABS = [
  { name: 'HomeTab',       label: 'Accueil',    icon: '🏠' },
  { name: 'CategoriesTab', label: 'Catégories', icon: '🗂' },
  { name: 'SearchTab',     label: 'Recherche',  icon: '🔍' },
  { name: 'RandomTab',     label: 'Aléatoire',  icon: '🎲' },
  { name: 'FavoritesTab',  label: 'Favoris',    icon: '❤️' },
];

function CustomTabBar({ state, descriptors, navigation }) {
  const { theme } = useTheme();
  const { favorites } = useFavorites();

  return (
    <View style={[
      tabStyles.bar,
      {
        backgroundColor: theme.card,
        borderTopColor: theme.border,
        shadowColor: theme.shadow,
      }
    ]}>
      {state.routes.map((route, index) => {
        const tab        = TABS[index];
        const isFocused  = state.index === index;
        const isFav      = route.name === 'FavoritesTab';

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={0.7}
            style={tabStyles.tab}
          >
            <View style={[
              tabStyles.iconWrap,
              isFocused && { backgroundColor: theme.primary + '22' },
            ]}>
              <Text style={tabStyles.icon}>{tab.icon}</Text>
              {/* Badge favoris */}
              {isFav && favorites.length > 0 && (
                <View style={[tabStyles.badge, { backgroundColor: theme.primary }]}>
                  <Text style={tabStyles.badgeText}>
                    {favorites.length > 9 ? '9+' : favorites.length}
                  </Text>
                </View>
              )}
            </View>
            <Text style={[
              tabStyles.label,
              { color: isFocused ? theme.primary : theme.subtext },
            ]}>
              {tab.label}
            </Text>
            {isFocused && (
              <View style={[tabStyles.dot, { backgroundColor: theme.primary }]} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/* ─── Tab Navigator ──────────────────────────────────────────────── */
function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="HomeTab"       component={HomeScreen} />
      <Tab.Screen name="CategoriesTab" component={CategoriesScreen} />
      <Tab.Screen name="SearchTab"     component={SearchScreen} />
      <Tab.Screen name="RandomTab"     component={RandomScreen} />
      <Tab.Screen name="FavoritesTab"  component={FavoritesScreen} />
    </Tab.Navigator>
  );
}

/* ─── Root Stack ─────────────────────────────────────────────────── */
function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs"       component={TabNavigator} />
        <Stack.Screen name="MealDetail" component={MealDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

/* ─── App ────────────────────────────────────────────────────────── */
export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <FavoritesProvider>
          <RootNavigator />
        </FavoritesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const tabStyles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingBottom: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconWrap: {
    width: 44,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
    position: 'relative',
  },
  icon: { fontSize: 18 },
  label: { fontSize: 10, fontWeight: '600', letterSpacing: 0.2 },
  dot: {
    position: 'absolute',
    bottom: -4,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '800' },
});

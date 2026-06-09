# 🍽 Meal Explorer

Application mobile React Native / Expo pour explorer des recettes du monde entier.

## Fonctionnalités

- 🏠 **Accueil** — Parcourir les plats par catégorie
- 🗂 **Catégories** — Explorer toutes les catégories avec aperçu des plats
- 🔍 **Recherche** — Chercher un plat par nom
- 🎲 **Aléatoire** — Découvrir un plat au hasard
- ❤️ **Favoris** — Sauvegarder ses recettes préférées
- 🌙 **Dark mode** — Thème clair/sombre

## API utilisée

[TheMealDB](https://www.themealdb.com/api.php) — API gratuite de recettes

## Stack technique

- **React Native** 0.81.4
- **Expo SDK** 54
- **React Navigation** v7 (Stack + Bottom Tabs)
- **Context API** pour la gestion d'état (thème + favoris)

## Installation

```bash
# Cloner le repo
git clone https://github.com/TON_USERNAME/MealApp.git
cd MealApp

# Installer les dépendances
npm install

# Lancer avec Expo Go
npx expo start --clear
```

## Prérequis

- Node.js 18+
- [Expo Go](https://expo.dev/go) sur iOS ou Android

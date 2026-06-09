import React, { createContext, useContext, useReducer } from 'react';

const FavoritesContext = createContext(null);

function favReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_FAVORITE': {
      const exists = state.some((m) => m.idMeal === action.payload.idMeal);
      return exists
        ? state.filter((m) => m.idMeal !== action.payload.idMeal)
        : [action.payload, ...state];
    }
    default:
      return state;
  }
}

export function FavoritesProvider({ children }) {
  const [favorites, dispatch] = useReducer(favReducer, []);
  const toggleFavorite = (meal) => dispatch({ type: 'TOGGLE_FAVORITE', payload: meal });
  const isFavorite = (idMeal) => favorites.some((m) => m.idMeal === idMeal);
  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}

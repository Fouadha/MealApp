import React, { createContext, useContext, useReducer } from 'react';

export const lightTheme = {
  isDark: false,
  background: '#FFF8F0',
  card: '#FFFFFF',
  text: '#1A1A2E',
  subtext: '#5A5A7A',
  placeholder: '#AAAACC',
  primary: '#FF6B35',
  primaryDark: '#E55A25',
  header: '#FF6B35',
  headerText: '#FFFFFF',
  chip: '#FFFFFF',
  chipSelected: '#FF6B35',
  chipText: '#5A5A7A',
  chipTextSelected: '#FFFFFF',
  border: '#F0E6D8',
  shadow: '#FF6B35',
  inputBg: '#FFFFFF',
  stepCircle: '#FF6B35',
  categoryBg: '#FFF0E8',
  categoryBgSelected: '#FF6B35',
  accent: '#FFD166',
  accentDark: '#F4B942',
  success: '#06D6A0',
  badgeArea: '#1565C0',
};

export const darkTheme = {
  isDark: true,
  background: '#0F0E17',
  card: '#1E1E2E',
  text: '#FFFFFE',
  subtext: '#A7A9BE',
  placeholder: '#666688',
  primary: '#FF8C42',
  primaryDark: '#E57A30',
  header: '#1A1A2A',
  headerText: '#FFFFFE',
  chip: '#2A2A3E',
  chipSelected: '#FF8C42',
  chipText: '#A7A9BE',
  chipTextSelected: '#FFFFFE',
  border: '#2A2A3E',
  shadow: '#000000',
  inputBg: '#2A2A3E',
  stepCircle: '#FF8C42',
  categoryBg: '#2A2A3E',
  categoryBgSelected: '#FF8C42',
  accent: '#FFD166',
  accentDark: '#F4B942',
  success: '#06D6A0',
  badgeArea: '#1565C0',
};

function themeReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return state.isDark ? lightTheme : darkTheme;
    default:
      return state;
  }
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, dispatch] = useReducer(themeReducer, lightTheme);
  const toggleTheme = () => dispatch({ type: 'TOGGLE_THEME' });

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

import React from 'react';
import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// "Fresh Palengke" theme — berde + kahel, bagay sa palengke vibes 🇵🇭
export const AppTheme = {
  light: {
    ...MD3LightTheme,
    colors: {
      ...MD3LightTheme.colors,
      primary: '#2E7D32',
      onPrimary: '#FFFFFF',
      primaryContainer: '#DCEDC8',
      onPrimaryContainer: '#1B5E20',
      secondary: '#F57C00',
      onSecondary: '#FFFFFF',
      secondaryContainer: '#FFE0B2',
      onSecondaryContainer: '#E65100',
      tertiary: '#00897B',
      background: '#F6F8F3',
      surface: '#FFFFFF',
      surfaceVariant: '#EEF2E9',
      onSurface: '#1B1F17',
      onSurfaceVariant: '#5A6352',
      outline: '#C9D1C0',
      error: '#B3261E',
    },
    roundness: 14,
  },
  dark: {
    ...MD3DarkTheme,
    colors: {
      ...MD3DarkTheme.colors,
      primary: '#6EC46C',
      onPrimary: '#1B1F17',
      primaryContainer: '#2E7D32',
      onPrimaryContainer: '#DCEDC8',
      secondary: '#FFB74D',
      onSecondary: '#1B1F17',
      secondaryContainer: '#F57C00',
      onSecondaryContainer: '#FFE0B2',
      tertiary: '#4DB6AC',
      background: '#121212',
      surface: '#1E1E1E',
      surfaceVariant: '#2D2D2D',
      onSurface: '#FFFFFF',
      onSurfaceVariant: '#B0BEC5',
      outline: '#424242',
      error: '#E53935',
    },
    roundness: 14,
  },
};

// Hook to get current theme based on system preference and user setting
export const useAppTheme = () => {
  const systemColorScheme = useColorScheme();
  const [userPreference, setUserPreference] = React.useState('system'); // system | light | dark

  // Load user preference from storage
  React.useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('@palengke_theme');
        if (saved) setUserPreference(saved);
      } catch (e) {
        console.warn('Could not load theme preference:', e);
      }
    })();
  }, []);

  // Save user preference to storage
  const saveThemePreference = async (preference) => {
    setUserPreference(preference);
    try {
      await AsyncStorage.setItem('@palengke_theme', preference);
    } catch (e) {
      console.warn('Could not save theme preference:', e);
    }
  };

  // Determine current theme
  const isDarkMode =
    userPreference === 'dark' ||
    (userPreference === 'system' && systemColorScheme === 'dark');

  return {
    theme: isDarkMode ? AppTheme.dark : AppTheme.light,
    isDarkMode,
    userPreference,
    setThemePreference: saveThemePreference,
  };
};
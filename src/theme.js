import { MD3LightTheme } from 'react-native-paper';

// "Fresh Palengke" theme — berde + kahel, bagay sa palengke vibes 🇵🇭
export const AppTheme = {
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
};

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAppTheme } from './src/theme';
import { initApiKey } from './src/services/apiKey';
import { checkForUpdates } from './src/services/autoUpdate';

export default function App() {
  useEffect(() => {
    // I-load ang naka-save na Groq key sa startup
    initApiKey();
    // Check for updates on startup
    checkForUpdates();
  }, []);

  const { theme, isDarkMode, userPreference, setThemePreference } = useAppTheme();

  return (
    <PaperProvider theme={theme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainer>
          <MainStack />
        </NavigationContainer>
      </GestureHandlerRootView>
    </PaperProvider>
  );
}
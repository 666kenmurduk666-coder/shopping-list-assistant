import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';

import MainStack from './src/navigation/MainStack';
import { AppTheme } from './src/theme';
import { initApiKey } from './src/services/apiKey';

export default function App() {
  useEffect(() => {
    // I-load ang naka-save na Groq key sa startup
    initApiKey();
  }, []);

  return (
    <PaperProvider theme={AppTheme}>
      <NavigationContainer>
        <MainStack />
      </NavigationContainer>
    </PaperProvider>
  );
}
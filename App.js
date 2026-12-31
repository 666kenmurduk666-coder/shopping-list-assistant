import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';

import MainStack from './src/navigation/MainStack';
import { AppTheme } from './src/theme';

export default function App() {
  return (
    <PaperProvider theme={AppTheme}>
      <NavigationContainer>
        <MainStack />
      </NavigationContainer>
    </PaperProvider>
  );
}
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAppTheme } from './src/theme';
import { initApiKey } from './src/services/apiKey';
import { checkForUpdates } from './src/services/autoUpdate';
import { primeAffiliateTemplate } from './src/services/affiliate';
import { BannerAd, TestIDs } from 'expo-ads-admob';
import { COLORS } from './src/theme';

export default function App() {
  useEffect(() => {
    // I-load ang naka-save na Groq key sa startup
    initApiKey();
    // Check for updates on startup
    checkForUpdates();
    // I-prime ang Shopee affiliate template
    primeAffiliateTemplate();
  }, []);

  const { theme, isDarkMode, userPreference, setThemePreference } = useAppTheme();

  return (
    <PaperProvider theme={theme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainer>
          <MainStack />
          <BannerAd
            testId={TestIDs.BANNER}
            style={{ height: 50, width: '100%' }}
            onAdViewDidAppear={() => console.log('AdMob banner showed')}
            onAdFailedToLoad={e => console.warn('AdMob banner failed:', e)}
          />
          {/* Sponsor Banner */}
          <View style={{ marginTop: 12, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFF3E0', borderRadius: 12, alignItems: 'center' }}>
            <Text style={{ fontWeight: 'bold', fontSize: 14, color: '#E65100' }}>Sponsored by: Your Brand Here</Text>
            <Text style={{ fontSize: 12, color: '#BF360C', marginTop: 4 }} onPress={() => Linking.openURL('https://cybee-hub.pages.dev/apps')}>
              👉 Click para sa promo
            </Text>
          </View>
        </NavigationContainer>
      </GestureHandlerRootView>
    </PaperProvider>
  );
}
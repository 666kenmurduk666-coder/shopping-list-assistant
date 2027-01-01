import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAppTheme } from './src/theme';
import { initApiKey } from './src/services/apiKey';
import { checkForUpdates } from './src/services/autoUpdate';
import { primeAffiliateTemplate } from './src/services/affiliate';
import MainStack from './src/navigation/MainStack';

// AdMob — native (Android/iOS) lang. Sa web, hindi i-import para hindi mag-crash.
let BannerAd = null;
let AdTestIDs = {};
if (Platform.OS !== 'web') {
  try {
    const admob = require('expo-ads-admob');
    BannerAd = admob.BannerAd;
    AdTestIDs = admob.TestIDs;
  } catch (e) {
    // Walang AdMob — tuloy lang ang app
  }
}

export default function App() {
  useEffect(() => {
    // I-load ang naka-save na Groq key sa startup
    initApiKey();
    // Check for updates on startup
    checkForUpdates();
    // I-prime ang Shopee affiliate template
    primeAffiliateTemplate();
  }, []);

  const { theme } = useAppTheme();

  return (
    <PaperProvider theme={theme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainer>
          <MainStack />
          {BannerAd && (
            <BannerAd
              testId={AdTestIDs.BANNER}
              style={{ height: 50, width: '100%' }}
              onAdViewDidAppear={() => console.log('AdMob banner showed')}
              onAdFailedToLoad={(e) => console.warn('AdMob banner failed:', e)}
            />
          )}
        </NavigationContainer>
      </GestureHandlerRootView>
    </PaperProvider>
  );
}

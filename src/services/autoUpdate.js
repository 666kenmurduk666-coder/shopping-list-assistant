import { Updates } from 'expo-updates';
import { Alert, Platform, Linking } from 'react-native';
import { AppTheme } from '../theme';

const COLORS = AppTheme.light.colors;

// Check for updates on app start
export const checkForUpdates = async () => {
  try {
    const update = await Updates.checkForUpdateAsync();
    if (update.isAvailable) {
      await Updates.fetchUpdateAsync();
      // Show update available alert
      Alert.alert(
        'Update Available',
        'May bagong bersyon ng app. Gusto mo bang i-restart ang app para sa update?',
        [
          {
            text: 'Hindi ngayon',
            style: 'cancel',
          },
          {
            text: 'Restart',
            onPress: () => {
              Updates.reloadAsync();
            },
          },
        ]
      );
    }
  } catch (error) {
    console.error('Error checking for updates:', error);
  }
};

// Check for updates manually (e.g., from settings)
export const checkForUpdateManual = async () => {
  try {
    const update = await Updates.checkForUpdateAsync();
    if (update.isAvailable) {
      await Updates.fetchUpdateAsync();
      Alert.alert(
        'Update Available',
        'May bagong bersyon ng app. Gusto mo bang i-restart ang app para sa update?',
        [
          {
            text: 'Hindi ngayon',
            style: 'cancel',
          },
          {
            text: 'Restart',
            onPress: () => {
              Updates.reloadAsync();
            },
          },
        ]
      );
    } else {
      Alert.alert('No Updates', 'Ang app ay naka-update na.');
    }
  } catch (error) {
    console.error('Error checking for updates:', error);
    Alert.alert('Error', 'Hindi ma-check ang update. Subukan muli.');
  }
};

// Get current version info
export const getAppVersionInfo = async () => {
  try {
    const manifest = await Updates.getManifestAsync();
    return {
      version: manifest.version,
      releaseChannel: manifest.releaseChannel,
      updateTime: manifest.updateTime,
    };
  } catch (error) {
    console.error('Error getting app version info:', error);
    return null;
  }
};

export default {
  checkForUpdates,
  checkForUpdateManual,
  getAppVersionInfo,
};

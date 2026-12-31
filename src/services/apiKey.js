// Pamamahala ng Groq API key:
// 1) Naka-save na key sa device/browser (AsyncStorage) — pinaka-priority
// 2) Key mula sa .env (EXPO_PUBLIC_GROQ_API_KEY) — para sa development
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORED_KEY = '@palengke_groq_api_key';
let cachedKey = null;

const envKey = () => {
  const k = process.env.EXPO_PUBLIC_GROQ_API_KEY;
  return k && k !== 'your_groq_api_key_here' && k.trim() !== '' ? k.trim() : null;
};

// Tinatawag sa App startup at bago gumamit ng AI
export const initApiKey = async () => {
  try {
    const stored = await AsyncStorage.getItem(STORED_KEY);
    cachedKey = stored && stored.trim() ? stored.trim() : null;
  } catch (e) {
    cachedKey = null;
  }
  return getApiKey();
};

// Sync na pagkuha ng key (cache -> env)
export const getApiKey = () => cachedKey || envKey();

// May key ba kahit saan?
export const hasApiKey = () => !!getApiKey();

// Naka-save ba ang key sa device (hindi galing sa env)?
export const hasStoredKey = () => !!cachedKey;

// Galing ba ang key sa .env?
export const hasEnvKey = () => !!envKey() && !cachedKey;

// I-save o burahin ang key sa device
export const saveApiKey = async (key) => {
  const k = (key || '').trim();
  cachedKey = k || null;
  try {
    if (k) await AsyncStorage.setItem(STORED_KEY, k);
    else await AsyncStorage.removeItem(STORED_KEY);
  } catch (e) {
    console.error('Error saving API key:', e);
  }
  return cachedKey;
};

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@presyo_trends';

/**
 * Get all presyo trends from local storage
 * @returns {Promise<Array>} Array of presyo trend objects
 */
export const getPresyoTrends = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading presyo trends:', e);
    return [];
  }
};

/**
 * Save presyo trends to local storage
 * @param {Array} trends - Array of presyo trend objects
 * @returns {Promise<void>}
 */
export const savePresyoTrends = async (trends) => {
  try {
    const jsonValue = JSON.stringify(trends);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving presyo trends:', e);
  }
};

/**
 * Add or update presyo trend for an item
 * @param {Object} trend - { itemName, price, date, source }
 * @returns {Promise<void>}
 */
export const addPresyoTrend = async (trend) => {
  try {
    const trends = await getPresyoTrends();
    const existingIndex = trends.findIndex(t => t.itemName === trend.itemName);
    
    if (existingIndex >= 0) {
      // Update existing - add to history
      const updated = [...trends];
      updated[existingIndex] = {
        ...updated[existingIndex],
        history: [...(updated[existingIndex].history || []), {
          price: trend.price,
          date: trend.date,
          source: trend.source
        }]
      };
      await savePresyoTrends(updated);
    } else {
      // Add new
      const newTrend = {
        itemName: trend.itemName,
        price: trend.price,
        date: trend.date,
        source: trend.source,
        history: [{ price: trend.price, date: trend.date, source: trend.source }]
      };
      await savePresyoTrends([...trends, newTrend]);
    }
  } catch (e) {
    console.error('Error adding presyo trend:', e);
  }
};

/**
 * Get presyo trend for a specific item
 * @param {string} itemName - Name of item
 * @returns {Promise<Object|null>} Trend object or null
 */
export const getPresyoTrendForItem = async (itemName) => {
  try {
    const trends = await getPresyoTrends();
    return trends.find(t => t.itemName === itemName) || null;
  } catch (e) {
    console.error('Error getting presyo trend for item:', e);
    return null;
  }
};

/**
 * Get trend direction for an item (up/down/stable)
 * @param {string} itemName - Name of item
 * @returns {Promise<'up'|'down'|'stable'|null>} Trend direction
 */
export const getTrendDirection = async (itemName) => {
  try {
    const trend = await getPresyoTrendForItem(itemName);
    if (!trend || !trend.history || trend.history.length < 2) return null;
    
    const history = trend.history.slice(-3); // Last 3 entries
    if (history.length < 2) return 'stable';
    
    const latest = history[history.length - 1].price;
    const previous = history[history.length - 2].price;
    
    if (latest > previous * 1.05) return 'up'; // 5% increase
    if (latest < previous * 0.95) return 'down'; // 5% decrease
    return 'stable';
  } catch (e) {
    console.error('Error getting trend direction:', e);
    return null;
  }
};

/**
 * Clear all presyo trends
 * @returns {Promise<void>}
 */
export const clearPresyoTrends = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Error clearing presyo trends:', e);
  }
};

export default {
  getPresyoTrends,
  savePresyoTrends,
  addPresyoTrend,
  getPresyoTrendForItem,
  getTrendDirection,
  clearPresyoTrends,
};
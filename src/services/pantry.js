import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@pantry_items';

/**
 * Get all pantry items from local storage
 * @returns {Promise<Array>} Array of pantry item names
 */
export const getPantry = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading pantry:', e);
    return [];
  }
};

/**
 * Save pantry items to local storage
 * @param {Array} items - Array of pantry item names
 * @returns {Promise<void>}
 */
export const savePantry = async (items) => {
  try {
    const jsonValue = JSON.stringify(items);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving pantry:', e);
  }
};

/**
 * Add item to pantry
 * @param {string} itemName - Name of item to add
 * @returns {Promise<void>}
 */
export const addToPantry = async (itemName) => {
  try {
    const pantry = await getPantry();
    if (!pantry.includes(itemName)) {
      await savePantry([...pantry, itemName]);
    }
  } catch (e) {
    console.error('Error adding to pantry:', e);
  }
};

/**
 * Remove item from pantry
 * @param {string} itemName - Name of item to remove
 * @returns {Promise<void>}
 */
export const removeFromPantry = async (itemName) => {
  try {
    const pantry = await getPantry();
    const updatedPantry = pantry.filter(item => item !== itemName);
    await savePantry(updatedPantry);
  } catch (e) {
    console.error('Error removing from pantry:', e);
  }
};

/**
 * Check if item is in pantry
 * @param {string} itemName - Name of item to check
 * @returns {Promise<boolean>} True if item is in pantry
 */
export const isInPantry = async (itemName) => {
  try {
    const pantry = await getPantry();
    return pantry.includes(itemName);
  } catch (e) {
    console.error('Error checking pantry:', e);
    return false;
  }
};

/**
 * Clear all pantry items
 * @returns {Promise<void>}
 */
export const clearPantry = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Error clearing pantry:', e);
  }
};

export default {
  getPantry,
  savePantry,
  addToPantry,
  removeFromPantry,
  isInPantry,
  clearPantry,
};
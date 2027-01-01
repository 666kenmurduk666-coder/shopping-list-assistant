import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@favorite_recipes';

/**
 * Get all favorite recipes from local storage
 * @returns {Promise<Array>} Array of favorite recipe names
 */
export const getFavorites = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading favorites:', e);
    return [];
  }
};

/**
 * Save favorite recipes to local storage
 * @param {Array} recipes - Array of favorite recipe names
 * @returns {Promise<void>}
 */
export const saveFavorites = async (recipes) => {
  try {
    const jsonValue = JSON.stringify(recipes);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving favorites:', e);
  }
};

/**
 * Add recipe to favorites
 * @param {string} recipeName - Name of recipe to add
 * @returns {Promise<void>}
 */
export const addToFavorites = async (recipeName) => {
  try {
    const favorites = await getFavorites();
    if (!favorites.includes(recipeName)) {
      await saveFavorites([...favorites, recipeName]);
    }
  } catch (e) {
    console.error('Error adding to favorites:', e);
  }
};

/**
 * Remove recipe from favorites
 * @param {string} recipeName - Name of recipe to remove
 * @returns {Promise<void>}
 */
export const removeFromFavorites = async (recipeName) => {
  try {
    const favorites = await getFavorites();
    const updatedFavorites = favorites.filter(name => name !== recipeName);
    await saveFavorites(updatedFavorites);
  } catch (e) {
    console.error('Error removing from favorites:', e);
  }
};

/**
 * Check if recipe is in favorites
 * @param {string} recipeName - Name of recipe to check
 * @returns {Promise<boolean>} True if recipe is in favorites
 */
export const isFavorite = async (recipeName) => {
  try {
    const favorites = await getFavorites();
    return favorites.includes(recipeName);
  } catch (e) {
    console.error('Error checking favorites:', e);
    return false;
  }
};

/**
 * Clear all favorite recipes
 * @returns {Promise<void>}
 */
export const clearFavorites = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Error clearing favorites:', e);
  }
};

export default {
  getFavorites,
  saveFavorites,
  addToFavorites,
  removeFromFavorites,
  isFavorite,
  clearFavorites,
};
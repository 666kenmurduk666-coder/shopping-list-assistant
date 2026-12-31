import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  LISTS: '@shopping_lists',
  USER: '@user',
};

// Get all lists from local storage
export const getLists = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.LISTS);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading lists:', e);
    return [];
  }
};

// Save all lists to local storage
export const saveLists = async (lists) => {
  try {
    const jsonValue = JSON.stringify(lists);
    await AsyncStorage.setItem(STORAGE_KEYS.LISTS, jsonValue);
  } catch (e) {
    console.error('Error saving lists:', e);
  }
};

// Add a new list
export const addList = async (list) => {
  const lists = await getLists();
  const newLists = [...lists, list];
  await saveLists(newLists);
  return newLists;
};

// Update a list
export const updateList = async (listId, updatedData) => {
  const lists = await getLists();
  const updatedLists = lists.map(list =>
    list.id === listId ? { ...list, ...updatedData } : list
  );
  await saveLists(updatedLists);
  return updatedLists;
};

// Delete a list
export const deleteList = async (listId) => {
  const lists = await getLists();
  const updatedLists = lists.filter(list => list.id !== listId);
  await saveLists(updatedLists);
  return updatedLists;
};

// Get user (simple local auth)
export const getUser = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.error('Error reading user:', e);
    return null;
  }
};

// Save user
export const saveUser = async (user) => {
  try {
    const jsonValue = JSON.stringify(user);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, jsonValue);
  } catch (e) {
    console.error('Error saving user:', e);
  }
};

// Clear user (logout)
export const clearUser = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);
  } catch (e) {
    console.error('Error clearing user:', e);
  }
};
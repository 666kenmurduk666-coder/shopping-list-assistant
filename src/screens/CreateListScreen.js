import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { addList } from '../services/storage';
import { generateListId, generateItemId } from '../utils/helpers';

export default function CreateListScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState('');
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAddItem = () => {
    if (!newItem.trim()) return;

    const newItemObj = {
      id: generateItemId(),
      name: newItem,
      checked: false,
      created_at: new Date().toISOString(),
    };

    setItems([...items, newItemObj]);
    setNewItem('');
  };

  const handleDeleteItem = (itemId) => {
    setItems(items.filter(item => item.id !== itemId));
  };

  const handleSaveList = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'List name is required');
      return;
    }

    setSaving(true);

    try {
      const newList = {
        id: generateListId(),
        name,
        occasion: occasion || null,
        items,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await addList(newList);
      navigation.goBack();
    } catch (error) {
      console.error('Error saving list:', error);
      Alert.alert('Error', 'Unable to save list. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Create New List</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="List Name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        <TextInput
          style={styles.input}
          placeholder="Occasion (optional - e.g., Party, Birthday, Sunday Lunch)"
          value={occasion}
          onChangeText={setOccasion}
          autoCapitalize="sentences"
        />

        <View style={styles.itemsSection}>
          <Text style={styles.sectionTitle}>Items</Text>
          <View style={styles.itemsList}>
            {items.map((item, index) => (
              <View key={item.id} style={styles.itemRow}>
                <TextInput
                  style={styles.input}
                  value={item.name}
                  onChangeText={(text) => {
                    const updatedItems = items.map(i =>
                      i.id === item.id ? { ...i, name: text } : i
                    );
                    setItems(updatedItems);
                  }}
                  placeholder={`Item ${index + 1}`}
                  autoCapitalize="words"
                />
                <Button
                  title="Delete"
                  mode="text"
                  onPress={() => handleDeleteItem(item.id)}
                  color="red"
                />
              </View>
            ))}
            <Button
              title="Add Item"
              mode="contained"
              onPress={handleAddItem}
            />
          </View>
        </View>

        <Button
          title={saving ? 'Saving...' : 'Save List'}
          mode="contained"
          onPress={handleSaveList}
          disabled={saving || !name.trim()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  form: {
    padding: 20,
    backgroundColor: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  itemsSection: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  itemsList: {
    gap: 12,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
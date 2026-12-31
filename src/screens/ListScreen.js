import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Button, ActivityIndicator, Modal, Alert } from 'react-native';
import { List, IconButton, Badge } from 'react-native-paper';
import { useRoute } from '@react-navigation/native';
import { getLists, updateList } from '../services/storage';
import { callGroqAI, isGroqAvailable } from '../services/groq';
import { generateItemId } from '../utils/helpers';

export default function ListScreen() {
  const route = useRoute();
  const { listId } = route.params;

  const [list, setList] = useState(null);
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState('');
  const [loading, setLoading] = useState(true);
  const [aiSuggestions, setAISuggestions] = useState([]);
  const [aiLoading, setAILoading] = useState(false);
  const [aiModalVisible, setAiModalVisible] = useState(false);

  useEffect(() => {
    if (listId) {
      loadList();
    }
  }, [listId]);

  const loadList = async () => {
    const lists = await getLists();
    const foundList = lists.find(l => l.id === listId);
    if (foundList) {
      setList(foundList);
      setItems(foundList.items || []);
    }
    setLoading(false);
  };

  const handleAddItem = async () => {
    if (!newItem.trim()) return;

    const newItemObj = {
      id: generateItemId(),
      name: newItem,
      checked: false,
      created_at: new Date().toISOString(),
    };

    const updatedItems = [...items, newItemObj];
    setItems(updatedItems);
    setNewItem('');

    await updateList(listId, { items: updatedItems });
  };

  const handleToggleItem = async (itemId) => {
    const itemIndex = items.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return;

    const updatedItem = { ...items[itemIndex], checked: !items[itemIndex].checked };
    const updatedItems = [...items];
    updatedItems[itemIndex] = updatedItem;

    setItems(updatedItems);
    await updateList(listId, { items: updatedItems });
  };

  const handleDeleteItem = async (itemId) => {
    const updatedItems = items.filter(item => item.id !== itemId);
    setItems(updatedItems);
    await updateList(listId, { items: updatedItems });
  };

  const handleAiSuggestions = async () => {
    if (aiLoading) return;

    setAILoading(true);
    setAiSuggestions([]);

    try {
      const suggestions = await callGroqAI(list.name, list.occasion, items);
      setAISuggestions(suggestions);
      setAiModalVisible(true);
      
      // Show info if using fallback suggestions
      if (!isGroqAvailable()) {
        Alert.alert(
          'Using Fallback Suggestions',
          'AI features require a Groq API key. Showing pre-loaded suggestions instead.\n\nTo enable full AI features, add your Groq API key to the .env file.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
      Alert.alert('Error', 'Unable to get AI suggestions. Using fallback suggestions instead.');
      // Still show fallback suggestions
      const fallbackSuggestions = await callGroqAI(list.name, list.occasion, items);
      setAISuggestions(fallbackSuggestions);
      setAiModalVisible(true);
    } finally {
      setAILoading(false);
    }
  };

  const handleAddSuggestion = async (suggestion) => {
    const newItemObj = {
      id: generateItemId(),
      name: suggestion,
      checked: false,
      created_at: new Date().toISOString(),
    };

    const updatedItems = [...items, newItemObj];
    setItems(updatedItems);
    await updateList(listId, { items: updatedItems });
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <View style={styles.itemContent}>
        <View style={styles.checkboxContainer}>
          <IconButton
            icon={item.checked ? 'check-circle' : 'circle-outline'}
            onPress={() => handleToggleItem(item.id)}
            size={24}
            color={item.checked ? 'green' : '#666'}
          />
        </View>
        <View style={styles.itemTextContainer}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemDate}>{new Date(item.created_at).toLocaleDateString()}</Text>
        </View>
      </View>
      <IconButton
        icon="delete"
        onPress={() => handleDeleteItem(item.id)}
        size={24}
        color="red"
      />
    </View>
  );

  const renderSuggestion = ({ item }) => (
    <View style={styles.suggestionItem}>
      <Text style={styles.suggestionText}>{item}</Text>
      <Button mode="text" onPress={() => handleAddSuggestion(item)}>
        Add to List
      </Button>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{list ? list.name : 'Loading...'}</Text>
        {list && list.occasion && (
          <Badge
            style={styles.occasionBadge}
            visible
            mode="contained"
            status="default"
          >
            {list.occasion}
          </Badge>
        )}
        <IconButton
          icon="robot"
          onPress={handleAiSuggestions}
          size={28}
          color="primary"
          disabled={aiLoading}
        />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loading} />
      ) : !list ? (
        <Text style={styles.errorText}>List not found</Text>
      ) : (
        <>
          <View style={styles.addItemSection}>
            <TextInput
              style={styles.input}
              placeholder="Add item..."
              value={newItem}
              onChangeText={setNewItem}
              onSubmitEditing={handleAddItem}
              autoCapitalize="words"
            />
            <Button
              title="Add"
              mode="contained"
              onPress={handleAddItem}
              disabled={!newItem.trim()}
            />
          </View>

          <View style={styles.itemsSection}>
            <Text style={styles.sectionTitle}>Items</Text>
            <FlatList
              data={items}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              contentContainerStyle={styles.list}
            />
          </View>

          {items.length > 0 && (
            <View style={styles.progressSection}>
              <Text style={styles.progressText}>
                {items.filter(i => i.checked).length} of {items.length} checked
              </Text>
            </View>
          )}
        </>
      )}

      {/* AI Suggestions Modal */}
      <Modal visible={aiModalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>AI Suggestions</Text>
            <Text style={styles.modalSubtitle}>Based on your list and occasion</Text>

            {aiLoading ? (
              <ActivityIndicator style={styles.loading} />
            ) : aiSuggestions.length === 0 ? (
              <Text style={styles.emptyText}>No suggestions available</Text>
            ) : (
              <View style={styles.suggestionsList}>
                <FlatList
                  data={aiSuggestions}
                  keyExtractor={(item) => item}
                  renderItem={renderSuggestion}
                  contentContainerStyle={styles.suggestionsContent}
                />
              </View>
            )}

            <Button mode="text" onPress={() => setAiModalVisible(false)}>
              Close
            </Button>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
  },
  occasionBadge: {
    marginRight: 10,
  },
  loading: {
    marginTop: 100,
  },
  errorText: {
    marginTop: 100,
    textAlign: 'center',
    color: 'red',
  },
  addItemSection: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginRight: 10,
    fontSize: 16,
    flex: 1,
  },
  itemsSection: {
    padding: 20,
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  list: {
    padding: 20,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    marginBottom: 12,
  },
  itemContent: {
    flex: 1,
    marginLeft: 12,
  },
  checkboxContainer: {
    marginRight: 12,
  },
  itemTextContainer: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
  },
  itemDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  progressSection: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    margin: 20,
  },
  progressText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    width: '90%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
  },
  suggestionsList: {
    marginBottom: 20,
  },
  suggestionsContent: {
    padding: 20,
  },
  suggestionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  suggestionText: {
    fontSize: 16,
    flex: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
  },
});
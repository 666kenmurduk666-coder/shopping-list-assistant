import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Modal } from 'react-native';
import { Button, IconButton, Checkbox, TextInput, ProgressBar, Chip } from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getLists, updateList } from '../services/storage';
import { callGroqAI, isGroqAvailable } from '../services/groq';
import { generateItemId } from '../utils/helpers';
import { AppTheme } from '../theme';

const COLORS = AppTheme.colors;

export default function ListScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { listId } = route.params;

  const [list, setList] = useState(null);
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState('');
  const [loading, setLoading] = useState(true);
  const [aiSuggestions, setAISuggestions] = useState([]);
  const [aiLoading, setAILoading] = useState(false);
  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [aiIsFallback, setAiIsFallback] = useState(false);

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

  const saveItems = async (updatedItems) => {
    setItems(updatedItems);
    await updateList(listId, { items: updatedItems });
  };

  const handleAddItem = async () => {
    if (!newItem.trim()) return;
    const newItemObj = {
      id: generateItemId(),
      name: newItem.trim(),
      checked: false,
      created_at: new Date().toISOString(),
    };
    setNewItem('');
    await saveItems([...items, newItemObj]);
  };

  const handleToggleItem = async (itemId) => {
    const itemIndex = items.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return;
    const updatedItems = [...items];
    updatedItems[itemIndex] = { ...items[itemIndex], checked: !items[itemIndex].checked };
    await saveItems(updatedItems);
  };

  const handleDeleteItem = async (itemId) => {
    await saveItems(items.filter(item => item.id !== itemId));
  };

  const makeItem = (name) => ({
    id: generateItemId(),
    name,
    checked: false,
    created_at: new Date().toISOString(),
  });

  const handleAddSuggestion = async (suggestion) => {
    if (items.some(i => i.name.toLowerCase() === suggestion.toLowerCase())) return;
    await saveItems([...items, makeItem(suggestion)]);
  };

  const handleAddAllSuggestions = async () => {
    const newItems = aiSuggestions
      .filter(s => !items.some(i => i.name.toLowerCase() === s.toLowerCase()))
      .map(s => makeItem(s));
    setAiModalVisible(false);
    if (newItems.length === 0) return;
    await saveItems([...items, ...newItems]);
  };

  const handleAiSuggestions = async () => {
    if (aiLoading) return;

    setAILoading(true);
    setAISuggestions([]);
    setAiIsFallback(!isGroqAvailable());

    try {
      const suggestions = await callGroqAI(list.name, list.occasion, items);
      setAISuggestions(suggestions);
      setAiModalVisible(true);
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
      setAiIsFallback(true);
      setAISuggestions([]);
    } finally {
      setAILoading(false);
    }
  };

  const checkedCount = items.filter(i => i.checked).length;
  const progress = items.length ? checkedCount / items.length : 0;
  const allDone = items.length > 0 && checkedCount === items.length;

  const renderItem = ({ item }) => (
    <View style={[styles.itemRow, item.checked && styles.itemRowChecked]}>
      <Checkbox
        status={item.checked ? 'checked' : 'unchecked'}
        onPress={() => handleToggleItem(item.id)}
        color={COLORS.primary}
      />
      <Text
        style={[styles.itemName, item.checked && styles.itemNameChecked]}
        onPress={() => handleToggleItem(item.id)}
      >
        {item.name}
      </Text>
      <IconButton
        icon="trash-can-outline"
        size={19}
        iconColor={item.checked ? COLORS.outline : COLORS.error}
        onPress={() => handleDeleteItem(item.id)}
      />
    </View>
  );

  const renderSuggestion = ({ item }) => {
    const alreadyAdded = items.some(i => i.name.toLowerCase() === item.toLowerCase());
    return (
      <View style={styles.suggestionItem}>
        <Text style={styles.suggestionText}>{item}</Text>
        <IconButton
          icon={alreadyAdded ? 'check' : 'plus-circle'}
          size={24}
          iconColor={alreadyAdded ? COLORS.primary : COLORS.secondary}
          onPress={() => !alreadyAdded && handleAddSuggestion(item)}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <IconButton icon="arrow-left" iconColor="#FFFFFF" onPress={() => navigation.goBack()} />
          <Text style={styles.headerTitle} numberOfLines={1}>
            {list ? list.name : 'Listahan'}
          </Text>
          <IconButton icon="cog" iconColor="rgba(255,255,255,0.9)" onPress={() => navigation.navigate('Settings')} />
        </View>
        {list?.occasion ? (
          <Chip style={styles.occasionChip} textStyle={styles.occasionChipText}>
            {list.occasion}
          </Chip>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loading} color={COLORS.primary} />
      ) : !list ? (
        <Text style={styles.errorText}>Hindi nahanap ang listahan</Text>
      ) : (
        <>
          {/* Progress */}
          {items.length > 0 && (
            <View style={styles.progressCard}>
              <View style={styles.progressRow}>
                <Text style={styles.progressText}>
                  ✅ {checkedCount} / {items.length} nabili
                </Text>
                {allDone && <Text style={styles.doneText}>🎉 Tapos na!</Text>}
              </View>
              <ProgressBar
                progress={progress}
                color={allDone ? COLORS.secondary : COLORS.primary}
                style={styles.progressBar}
              />
            </View>
          )}

          {/* AI Button */}
          <Button
            mode="contained-tonal"
            icon="robot"
            onPress={handleAiSuggestions}
            loading={aiLoading}
            disabled={aiLoading}
            style={styles.aiButton}
            labelStyle={styles.aiButtonLabel}
          >
            Kulang ba? Hingi ng AI suhestiyon
          </Button>

          {/* Items */}
          {items.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📝</Text>
              <Text style={styles.emptyText}>Wala pang item!</Text>
              <Text style={styles.emptySub}>Magdagdag sa baba o hingi ng AI suhestiyon</Text>
            </View>
          ) : (
            <FlatList
              data={items}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              contentContainerStyle={styles.list}
            />
          )}
        </>
      )}

      {/* Bottom add bar */}
      <View style={styles.bottomBar}>
        <TextInput
          mode="outlined"
          dense
          placeholder="Magdagdag ng item..."
          placeholderTextColor={COLORS.onSurfaceVariant}
          value={newItem}
          onChangeText={setNewItem}
          onSubmitEditing={handleAddItem}
          autoCapitalize="words"
          style={styles.bottomInput}
          left={<TextInput.Icon icon="plus" />}
        />
        <Button
          mode="contained"
          onPress={handleAddItem}
          disabled={!newItem.trim()}
          style={styles.addButton}
          contentStyle={styles.addButtonContent}
        >
          Idagdag
        </Button>
      </View>

      {/* AI Suggestions Modal */}
      <Modal visible={aiModalVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>🤖 AI Suhestiyon</Text>
            <Text style={styles.modalSubtitle}>Baka kulang ka pa nito:</Text>

            {aiIsFallback && (
              <View style={styles.fallbackBanner}>
                <Text style={styles.fallbackText}>
                  💡 Preset suggestions muna ito — maglagay ng Groq key sa .env para sa tunay na AI
                </Text>
              </View>
            )}

            {aiLoading ? (
              <ActivityIndicator style={styles.loading} color={COLORS.primary} />
            ) : aiSuggestions.length === 0 ? (
              <Text style={styles.emptyText}>Wala munang suhestiyon</Text>
            ) : (
              <FlatList
                data={aiSuggestions}
                keyExtractor={(item) => item}
                renderItem={renderSuggestion}
                style={styles.suggestionsList}
              />
            )}

            <View style={styles.modalActions}>
              <Button mode="text" onPress={() => setAiModalVisible(false)}>
                Isara
              </Button>
              <Button
                mode="contained"
                icon="plus-circle-multiple"
                onPress={handleAddAllSuggestions}
                disabled={aiSuggestions.length === 0}
              >
                Idagdag Lahat
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 21,
    fontWeight: 'bold',
    color: COLORS.onPrimary,
    marginHorizontal: 4,
  },
  occasionChip: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.secondaryContainer,
    marginLeft: 56,
    marginTop: 2,
  },
  occasionChipText: {
    color: COLORS.onSecondaryContainer,
    fontSize: 12,
  },
  loading: {
    marginTop: 80,
  },
  errorText: {
    marginTop: 100,
    textAlign: 'center',
    color: COLORS.error,
  },
  progressCard: {
    margin: 16,
    marginBottom: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    elevation: 2,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  doneText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  progressBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.surfaceVariant,
  },
  aiButton: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: COLORS.secondaryContainer,
    borderRadius: 14,
  },
  aiButtonLabel: {
    color: COLORS.onSecondaryContainer,
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    marginBottom: 10,
    paddingRight: 4,
    elevation: 1,
  },
  itemRowChecked: {
    backgroundColor: COLORS.surfaceVariant,
  },
  itemName: {
    flex: 1,
    fontSize: 16,
    color: COLORS.onSurface,
    paddingVertical: 14,
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: COLORS.onSurfaceVariant,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.onSurface,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
    textAlign: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    elevation: 6,
  },
  bottomInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  addButton: {
    marginLeft: 10,
    borderRadius: 12,
  },
  addButtonContent: {
    paddingVertical: 4,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    width: '88%',
    maxWidth: 420,
    maxHeight: '80%',
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: COLORS.onSurface,
  },
  modalSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
    marginBottom: 12,
  },
  fallbackBanner: {
    backgroundColor: COLORS.secondaryContainer,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  fallbackText: {
    fontSize: 12,
    color: COLORS.onSecondaryContainer,
  },
  suggestionsList: {
    maxHeight: 280,
    marginBottom: 8,
  },
  suggestionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    marginBottom: 8,
  },
  suggestionText: {
    fontSize: 15,
    flex: 1,
    color: COLORS.onSurface,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
});
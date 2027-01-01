import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Modal, Swipeable } from 'react-native';
import { Button, IconButton, Checkbox, TextInput, ProgressBar, Chip } from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Share } from 'react-native';
import { getLists, updateList } from '../services/storage';
import { callGroqAI, isGroqAvailable } from '../services/groq';
import { generateItemId } from '../utils/helpers';
import { shareListAsText, downloadListAsTxt } from '../services/sharing';
import { scanBarcode, voiceToText, photoToItem } from '../services/scan';
import { estimateBudget, BUDGET_TIERS } from '../services/budget';
import { addToPantry, removeFromPantry, isInPantry } from '../services/pantry';
import { AppTheme } from '../theme';
import { addPresyoTrend } from '../services/presyoTrends';
import priceDB from '../services/priceDB';
import { buildShopeeLink } from '../services/affiliate';

const COLORS = AppTheme.light.colors;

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
  const [searchQuery, setSearchQuery] = useState('');
  const [scanLoading, setScanLoading] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [budgetTier, setBudgetTier] = useState(BUDGET_TIERS.MID_RANGE);
  const [pantryItems, setPantryItems] = useState([]);
  const [pantryLoading, setPantryLoading] = useState(true);

  useEffect(() => {
    if (listId) {
      loadList();
      loadPantry();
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

  const loadPantry = async () => {
    setPantryLoading(true);
    try {
      const pantry = await getPantry();
      setPantryItems(pantry);
    } catch (error) {
      console.error('Error loading pantry:', error);
    } finally {
      setPantryLoading(false);
    }
  };

  const handleAddItem = async () => {
    if (!newItem.trim()) return;
    const itemName = newItem.trim();
    const newItemObj = {
      id: generateItemId(),
      name: itemName,
      checked: false,
      created_at: new Date().toISOString(),
    };
    setNewItem('');
    await saveItems([...items, newItemObj]);
    
    // Track presyo trend if price is available in priceDB
    const price = priceDB[itemName.toLowerCase()];
    if (price) {
      await addPresyoTrend({
        itemName,
        price,
        date: new Date().toISOString(),
        source: 'palengke_list'
      });
    }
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
    
    // Track presyo trend if price is available in priceDB
    const price = priceDB[suggestion.toLowerCase()];
    if (price) {
      await addPresyoTrend({
        itemName: suggestion,
        price,
        date: new Date().toISOString(),
        source: 'palengke_list'
      });
    }
  };

  const handleAddAllSuggestions = async () => {
    const newItems = aiSuggestions
      .filter(s => !items.some(i => i.name.toLowerCase() === s.toLowerCase()))
      .map(s => makeItem(s));
    setAiModalVisible(false);
    if (newItems.length === 0) return;
    await saveItems([...items, ...newItems]);
    
    // Track presyo trends for new items
    newItems.forEach(async (item) => {
      const price = priceDB[item.name.toLowerCase()];
      if (price) {
        await addPresyoTrend({
          itemName: item.name,
          price,
          date: new Date().toISOString(),
          source: 'palengke_list'
        });
      }
    });
  };

  const handleShareList = async () => {
    if (list) {
      try {
        await shareListAsText(list);
      } catch (error) {
        console.error('Share error:', error);
      }
    }
  };

  const handleDownloadList = async () => {
    if (list) {
      try {
        await downloadListAsTxt(list);
      } catch (error) {
        console.error('Download error:', error);
      }
    }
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

  const handleScanBarcode = async () => {
    if (scanLoading) return;
    setScanLoading(true);
    try {
      const barcode = await scanBarcode();
      if (barcode) {
        // Try to match barcode to item name (simple approach)
        const itemName = barcode.length > 3 ? barcode : `Barcode: ${barcode}`;
        if (items.some(i => i.name.toLowerCase() === itemName.toLowerCase())) {
          // Item already exists
          return;
        }
        await saveItems([...items, makeItem(itemName)]);
        
        // Track presyo trend if price is available in priceDB
        const price = priceDB[itemName.toLowerCase()];
        if (price) {
          await addPresyoTrend({
            itemName,
            price,
            date: new Date().toISOString(),
            source: 'palengke_list'
          });
        }
      }
    } catch (error) {
      console.error('Barcode scan error:', error);
    } finally {
      setScanLoading(false);
    }
  };

  const handleVoiceToText = async () => {
    if (voiceLoading) return;
    setVoiceLoading(true);
    try {
      const text = await voiceToText();
      if (text) {
        if (items.some(i => i.name.toLowerCase() === text.toLowerCase())) {
          // Item already exists
          return;
        }
        await saveItems([...items, makeItem(text)]);
        
        // Track presyo trend if price is available in priceDB
        const price = priceDB[text.toLowerCase()];
        if (price) {
          await addPresyoTrend({
            itemName: text,
            price,
            date: new Date().toISOString(),
            source: 'palengke_list'
          });
        }
      }
    } catch (error) {
      console.error('Voice to text error:', error);
    } finally {
      setVoiceLoading(false);
    }
  };

  const handlePhotoToItem = async () => {
    if (photoLoading) return;
    setPhotoLoading(true);
    try {
      // In a real app, we'd open camera and take photo
      // For now, we'll simulate or use Groq vision if available
      const itemName = await photoToItem('');
      if (itemName) {
        if (items.some(i => i.name.toLowerCase() === itemName.toLowerCase())) {
          // Item already exists
          return;
        }
        await saveItems([...items, makeItem(itemName)]);
        
        // Track presyo trend if price is available in priceDB
        const price = priceDB[itemName.toLowerCase()];
        if (price) {
          await addPresyoTrend({
            itemName,
            price,
            date: new Date().toISOString(),
            source: 'palengke_list'
          });
        }
      }
    } catch (error) {
      console.error('Photo to item error:', error);
    } finally {
      setPhotoLoading(false);
    }
  };

  const handlePantryToggle = async (itemId) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;

    try {
      const isInPantryNow = await isInPantry(item.name);
      if (isInPantryNow) {
        await removeFromPantry(item.name);
      } else {
        await addToPantry(item.name);
      }
      // Refresh pantry items
      await loadPantry();
    } catch (error) {
      console.error('Error toggling pantry:', error);
    }
  };

  const checkedCount = items.filter(i => i.checked).length;
  const progress = items.length ? checkedCount / items.length : 0;
  const allDone = items.length > 0 && checkedCount === items.length;

  // Filter items based on search query
  const filteredItems = searchQuery
    ? items.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : items;

  const renderItem = ({ item }) => {
    // For swipeable items, we need to check if we're in pantry mode
    return (
      <Swipeable
        rightActions={[
          {
            text: pantryItems.includes(item.name) ? 'Remove from Pantry' : 'Add to Pantry',
            backgroundColor: pantryItems.includes(item.name) ? COLORS.error : COLORS.secondary,
            onPress: () => handlePantryToggle(item.id),
          },
          {
            text: 'Delete',
            backgroundColor: COLORS.error,
            onPress: () => handleDeleteItem(item.id),
          },
        ]}
        friction={2}
        leftThreshold={30}
        rightThreshold={150}
      >
        <View style={[styles.itemRow, item.checked && styles.itemRowChecked]}>
          <Checkbox
            status={item.checked ? 'checked' : 'unchecked'}
            onPress={() => handleToggleItem(item.id)}
            color={COLORS.primary}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text
              style={[styles.itemName, item.checked && styles.itemNameChecked]}
              onPress={() => handleToggleItem(item.id)}
            >
              {item.name}
            </Text>
            <IconButton
              icon="basket"
              size={16}
              iconColor="#EE4D2D"
              onPress={async () => {
                const url = await buildShopeeLink(item.name);
                Linking.openURL(url).catch(() => {});
              }}
              accessibilityLabel={`Bumili ng ${item.name} sa Shopee`}
            />
            <IconButton
              icon="trending-up"
              size={16}
              iconColor={COLORS.secondary}
              onPress={() => navigation.navigate('PresyoTrends')}
            />
          </View>
          <IconButton
            icon="trash-can-outline"
            size={19}
            iconColor={item.checked ? COLORS.outline : COLORS.error}
            onPress={() => handleDeleteItem(item.id)}
          />
        </View>
      </Swipeable>
    );
  };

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
          <IconButton icon="share" iconColor="rgba(255,255,255,0.9)" onPress={handleShareList} />
          <IconButton icon="download" iconColor="rgba(255,255,255,0.9)" onPress={handleDownloadList} />
          <IconButton icon="barcode-scan" iconColor="rgba(255,255,255,0.9)" onPress={handleScanBarcode} />
          <IconButton icon="microphone" iconColor="rgba(255,255,255,0.9)" onPress={handleVoiceToText} />
          <IconButton icon="camera" iconColor="rgba(255,255,255,0.9)" onPress={handlePhotoToItem} />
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

          {/* Budget Badge */}
          {items.length > 0 && (
            <View style={styles.budgetBadge}>
              <Text style={styles.budgetBadgeText}>
                ₱{estimateBudget(items, budgetTier).total.toFixed(2)}
              </Text>
              <Text style={styles.budgetTierText}>
                {budgetTier === BUDGET_TIERS.BUDGET ? 'Ipinupuri' : budgetTier === BUDGET_TIERS.MID_RANGE ? 'Karaniwan' : 'Premium'}
              </Text>
            </View>
          )}

          {/* Search Bar */}
           <View style={styles.searchContainer}>
             <TextInput
               mode="outlined"
               dense
               placeholder="Hanapin item..."
               placeholderTextColor={COLORS.onSurfaceVariant}
               value={searchQuery}
               onChangeText={setSearchQuery}
               autoCapitalize="words"
               style={styles.searchInput}
               left={<TextInput.Icon icon="magnify" />}
               onBlur={() => setSearchQuery('')}
             />
           </View>

           {/* Filtered Items */}
           {filteredItems.length === 0 ? (
             <View style={styles.empty}>
               <Text style={styles.emptyEmoji}>📝</Text>
               <Text style={styles.emptyText}>{searchQuery ? 'Wala pang nahanap' : 'Wala pang item!'}</Text>
               <Text style={styles.emptySub}>Magdagdag sa baba o hingi ng AI suhestiyon</Text>
             </View>
           ) : (
             <FlatList
               data={filteredItems}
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
  searchContainer: {
    margin: 16,
    marginBottom: 8,
  },
  searchInput: {
    backgroundColor: COLORS.surface,
  },
  budgetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 12,
    backgroundColor: COLORS.secondaryContainer,
    padding: 8,
    borderRadius: 12,
    elevation: 2,
  },
  budgetBadgeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.onSecondaryContainer,
  },
  budgetTierText: {
    fontSize: 12,
    color: COLORS.onSecondaryContainer,
    marginLeft: 4,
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

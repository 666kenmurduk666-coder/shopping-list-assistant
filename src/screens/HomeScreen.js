import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Modal, Linking, TouchableOpacity } from 'react-native';
import { Button, IconButton, FAB, Card, Chip, TextInput, Divider } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { getLists, addList, deleteList } from '../services/storage';
import { getUlamIdeas } from '../services/groq';
import { getRecipeUrl, getRandomUlam } from '../services/ulamIdeas';
import { AppTheme } from '../theme';

const COLORS = AppTheme.colors;

export default function HomeScreen() {
  const navigation = useNavigation();
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListOccasion, setNewListOccasion] = useState('');
  const [ulamIdeas, setUlamIdeas] = useState([]);
  const [ulamLoading, setUlamLoading] = useState(true);

  useEffect(() => {
    loadLists();
    loadUlam();
  }, []);

  const loadLists = async () => {
    const savedLists = await getLists();
    setLists(savedLists);
    setLoading(false);
  };

  const loadUlam = async () => {
    setUlamLoading(true);
    const ideas = await getUlamIdeas();
    setUlamIdeas(ideas);
    setUlamLoading(false);
  };

  const shuffleUlam = () => {
    if (ulamIdeas.length === 0) return;
    const pick = getRandomUlam(ulamIdeas);
    setUlamIdeas([pick, ...ulamIdeas.slice(1)]);
  };

  const openRecipe = (dish) => {
    if (!dish) return;
    Linking.openURL(getRecipeUrl(dish));
  };

  const handleCreateList = async () => {
    if (!newListName.trim()) return;

    const newList = {
      id: Date.now().toString(),
      name: newListName,
      occasion: newListOccasion || null,
      items: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await addList(newList);
    await loadLists();
    setNewListName('');
    setNewListOccasion('');
    setModalVisible(false);
  };

  const handleDeleteList = async (listId) => {
    await deleteList(listId);
    await loadLists();
  };

  const renderItem = ({ item }) => (
    <Card style={styles.listCard}>
      <View style={styles.listRow}>
        <TouchableOpacity
          style={styles.listTouchable}
          onPress={() => navigation.navigate('List', { listId: item.id })}
          activeOpacity={0.7}
        >
          <View style={styles.listIcon}>
            <Text style={styles.listIconText}>🛒</Text>
          </View>
          <View style={styles.listInfo}>
            <Text style={styles.listName}>{item.name}</Text>
            <Text style={styles.listMeta}>
              {item.items?.length > 0
                ? `${item.items.length} na item${item.items.length > 1 ? 's' : ''}`
                : 'Wala pang item'}
              {item.occasion ? `  •  ${item.occasion}` : ''}
            </Text>
          </View>
        </TouchableOpacity>
        <IconButton
          icon="delete-outline"
          iconColor={COLORS.error}
          onPress={() => handleDeleteList(item.id)}
        />
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛒 Palengke List</Text>
        <Text style={styles.headerSubtitle}>Anong bibilhin natin ngayon?</Text>
      </View>

      {/* Ulam ideas for today */}
      <Card style={styles.ulamCard}>
        <Card.Content>
          <View style={styles.ulamHeader}>
            <Text style={styles.ulamTitle}>🍽️ Anong ulam ngayon?</Text>
          </View>
          {ulamLoading ? (
            <ActivityIndicator style={styles.ulamLoading} color={COLORS.primary} />
          ) : (
            <>
              <Text style={styles.ulamMain}>{ulamIdeas[0]}</Text>
              {ulamIdeas.length > 1 && (
                <Text style={styles.ulamSub}>
                  Iba pang ideas: {ulamIdeas.slice(1).join(' • ')}
                </Text>
              )}
              <View style={styles.ulamActions}>
                <Button
                  mode="contained"
                  compact
                  icon="book-open-variant"
                  onPress={() => openRecipe(ulamIdeas[0])}
                  style={styles.recipeButton}
                >
                  Recipe
                </Button>
                <Button
                  mode="outlined"
                  compact
                  icon="refresh"
                  onPress={shuffleUlam}
                  style={styles.shuffleButton}
                >
                  Iba naman
                </Button>
              </View>
            </>
          )}
        </Card.Content>
      </Card>

      {/* Lists */}
      <Text style={styles.sectionTitle}>Mga Listahan Ko</Text>
      {loading ? (
        <ActivityIndicator style={styles.loading} color={COLORS.primary} />
      ) : lists.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📝</Text>
          <Text style={styles.emptyText}>Wala ka pang listahan!</Text>
          <Text style={styles.emptySub}>I-tap ang "+" sa baba para magsimula</Text>
        </View>
      ) : (
        <FlatList
          data={lists}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}

      {/* Modal for creating new list */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>🛒 Bagong Listahan</Text>
            <TextInput
              mode="outlined"
              label="Pangalan ng listahan"
              placeholder="Hal. Lunes na Palengke"
              value={newListName}
              onChangeText={setNewListName}
              autoCapitalize="words"
              style={styles.modalInput}
              left={<TextInput.Icon icon="cart" />}
            />
            <TextInput
              mode="outlined"
              label="Okasyon (optional)"
              placeholder="Hal. Pancit, Party, Sunday Lunch"
              value={newListOccasion}
              onChangeText={setNewListOccasion}
              autoCapitalize="sentences"
              style={styles.modalInput}
              left={<TextInput.Icon icon="party-popper" />}
            />
            <View style={styles.modalActions}>
              <Button mode="text" onPress={() => setModalVisible(false)}>
                Kanselahin
              </Button>
              <Button
                mode="contained"
                onPress={handleCreateList}
                disabled={!newListName.trim()}
                icon="check"
              >
                Gumawa
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      {/* Floating Add Button */}
      <FAB
        icon="plus"
        style={styles.fab}
        color={COLORS.onPrimary}
        onPress={() => setModalVisible(true)}
      />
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.onPrimary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.primaryContainer,
    marginTop: 2,
  },
  ulamCard: {
    margin: 16,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    elevation: 3,
  },
  ulamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ulamTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  ulamMain: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginVertical: 6,
  },
  ulamSub: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginBottom: 12,
  },
  ulamActions: {
    flexDirection: 'row',
    gap: 10,
  },
  recipeButton: {
    backgroundColor: COLORS.secondary,
  },
  shuffleButton: {
    borderColor: COLORS.primary,
  },
  ulamLoading: {
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.onSurface,
    marginHorizontal: 20,
    marginBottom: 8,
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  listCard: {
    marginBottom: 12,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    elevation: 2,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listTouchable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingLeft: 14,
  },
  listIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  listIconText: {
    fontSize: 22,
  },
  listInfo: {
    flex: 1,
  },
  listName: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  listMeta: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  loading: {
    marginTop: 60,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 19,
    fontWeight: 'bold',
    color: COLORS.onSurface,
  },
  emptySub: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    padding: 22,
    borderRadius: 22,
    width: '88%',
    maxWidth: 420,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 18,
    color: COLORS.onSurface,
  },
  modalInput: {
    marginBottom: 14,
    backgroundColor: COLORS.surface,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    backgroundColor: COLORS.primary,
  },
});
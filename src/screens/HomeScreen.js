import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Modal, TextInput } from 'react-native';
import { List, Button, IconButton, Avatar } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { getLists, addList, deleteList } from '../services/storage';

export default function HomeScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListOccasion, setNewListOccasion] = useState('');

  useEffect(() => {
    loadLists();
  }, []);

  const loadLists = async () => {
    const savedLists = await getLists();
    setLists(savedLists);
    setLoading(false);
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
    <List.Item
      title={item.name}
      description={item.occasion ? `Occasion: ${item.occasion}` : ''}
      left={(props) => (
        <Avatar.Icon size={40} icon="cart" />
      )}
      right={(props) => (
        <IconButton
          icon="delete"
          onPress={() => handleDeleteList(item.id)}
          size={32}
          color="red"
          {...props}
        />
      )}
      onPress={() => navigation.navigate('List', { listId: item.id })}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Shopping Lists</Text>
        <IconButton
          icon="plus"
          onPress={() => setModalVisible(true)}
          color="primary"
          size={32}
        />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loading} />
      ) : lists.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Wala pang listahan</Text>
          <Button mode="contained" onPress={() => setModalVisible(true)}>
            Create First List
          </Button>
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
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create New List</Text>
            <View style={styles.inputGroup}>
              <TextInput
                style={styles.input}
                placeholder="List Name (e.g., Weekly Grocery)"
                value={newListName}
                onChangeText={setNewListName}
                autoCapitalize="words"
              />
              <TextInput
                style={styles.input}
                placeholder="Occasion (optional - e.g., Party, Birthday, Sunday Lunch)"
                value={newListOccasion}
                onChangeText={setNewListOccasion}
                autoCapitalize="sentences"
              />
            </View>
            <View style={styles.modalActions}>
              <Button mode="text" onPress={() => setModalVisible(false)}>
                Cancel
              </Button>
              <Button mode="contained" onPress={handleCreateList}>
                Create List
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
    fontSize: 20,
    fontWeight: 'bold',
  },
  loading: {
    marginTop: 100,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 20,
  },
  list: {
    padding: 20,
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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputGroup: {
    gap: 12,
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
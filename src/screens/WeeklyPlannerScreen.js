import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { Card, TextInput, IconButton, Button, Chip, List } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { getWeeklyMenu, loadWeeklyMenu } from '../services/groq';
import { addList, getLists } from '../services/storage';
import { generateListId, generateItemId } from '../utils/helpers';
import { AppTheme } from '../theme';
import RecipeModal from '../components/RecipeModal';

const COLORS = AppTheme.light.colors;
const DAYS = ['Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado', 'Linggo'];

export default function WeeklyPlannerScreen() {
  const navigation = useNavigation();
  const [weeklyMenu, setWeeklyMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [recipeVisible, setRecipeVisible] = useState(false);
  const [recipeDish, setRecipeDish] = useState(null);
  const [creatingList, setCreatingList] = useState(false);

  useEffect(() => {
    loadWeekly();
  }, []);

  const loadWeekly = async () => {
    setLoading(true);
    try {
      const menu = await getWeeklyMenu();
      setWeeklyMenu(menu);
    } catch (error) {
      console.error('Error loading weekly menu:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadWeekly();
  };

  const handleGenerateList = async (dayIndex) => {
    if (creatingList) return;
    setCreatingList(true);
    
    try {
      const day = DAYS[dayIndex];
      const dish = weeklyMenu[dayIndex]?.dish;
      
      if (!dish) return;
      
      // Try to get recipe from local or AI
      const { findRecipe, buildRecipeFromDish } = await import('../services/recipes');
      const { getRecipeFromAI } = await import('../services/groq');
      
      const local = findRecipe(dish) || buildRecipeFromDish(dish);
      if (local) {
        const newList = {
          id: generateListId(),
          name: `Menu: ${dish}`,
          occasion: day,
          items: local.ingredients.map((ing) => ({
            id: generateItemId(),
            name: ing,
            checked: false,
            created_at: new Date().toISOString(),
          })),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        
        await addList(newList);
        const lists = await getLists();
        const newListId = newList.id;
        navigation.navigate('List', { listId: newListId });
      } else {
        // Fallback to AI
        const aiRecipe = await getRecipeFromAI(dish);
        if (aiRecipe) {
          const newList = {
            id: generateListId(),
            name: `Menu: ${dish}`,
            occasion: day,
            items: aiRecipe.ingredients.map((ing) => ({
              id: generateItemId(),
              name: ing,
              checked: false,
              created_at: new Date().toISOString(),
            })),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          
          await addList(newList);
          const lists = await getLists();
          const newListId = newList.id;
          navigation.navigate('List', { listId: newListId });
        }
      }
    } catch (error) {
      console.error('Error generating list:', error);
    } finally {
      setCreatingList(false);
    }
  };

  const openRecipe = (dish) => {
    setRecipeDish(dish);
    setRecipeVisible(true);
  };

  const closeRecipe = () => {
    setRecipeVisible(false);
    setRecipeDish(null);
  };

  const renderDayItem = (day, index) => {
    const item = weeklyMenu[index];
    if (!item) return null;
    
    return (
      <TouchableOpacity
        key={index}
        style={[styles.dayCard, selectedDay === index && styles.dayCardSelected]}
        activeOpacity={0.8}
        onPress={() => {
          setSelectedDay(index);
          setMenuVisible(true);
        }}
      >
        <View style={styles.dayHeader}>
          <Text style={styles.dayName}>{day}</Text>
          <IconButton icon="calendar" size={20} iconColor={COLORS.primary} />
        </View>
        <Text style={styles.dishName}>{item.dish}</Text>
        <View style={styles.dayActions}>
          <Button
            mode="text"
            onPress={() => openRecipe(item.dish)}
            compact
            icon="book-open-variant"
            style={styles.recipeButton}
          >
            Recipe
          </Button>
          <Button
            mode="contained"
            onPress={() => handleGenerateList(index)}
            loading={creatingList}
            disabled={creatingList}
            icon="cart-plus"
            style={styles.generateButton}
            contentStyle={{ paddingVertical: 4 }}
          >
            Gumawa ng Listahan
          </Button>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Weekly Planner</Text>
        <IconButton icon="arrow-left" onPress={() => navigation.goBack()} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator style={styles.loadingIndicator} color={COLORS.primary} />
            <Text style={styles.loadingText}>Naglo-load ng menu ng linggo...</Text>
          </View>
        ) : weeklyMenu.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📅</Text>
            <Text style={styles.emptyText}>Walang menu pa</Text>
            <Text style={styles.emptySub}>
              Mag-refresh upang makuha ang bagong menu ng linggo
            </Text>
            <Button
              mode="contained"
              icon="refresh"
              onPress={loadWeekly}
              style={styles.refreshButton}
            >
              Mag-refresh
            </Button>
          </View>
        ) : (
          <View style={styles.daysGrid}>
            {DAYS.map((day, index) => renderDayItem(day, index))}
          </View>
        )}
      </ScrollView>

      {/* Weekly Menu Modal */}
      <Modal visible={menuVisible} transparent animationType="fade" onRequestClose={() => setMenuVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Menu ng Araw</Text>
              <IconButton icon="close" size={22} onPress={() => setMenuVisible(false)} />
            </View>
            {selectedDay !== null && weeklyMenu[selectedDay] && (
              <View style={styles.menuDayDetail}>
                <Text style={styles.dayName}>{DAYS[selectedDay]}</Text>
                <Text style={styles.dishName}>{weeklyMenu[selectedDay].dish}</Text>
                <Text style={styles.dishDescription}>{weeklyMenu[selectedDay].description || 'Masarap at masustansyang ulam'}</Text>
                
                <View style={styles.menuActions}>
                  <Button
                    mode="text"
                    onPress={() => openRecipe(weeklyMenu[selectedDay].dish)}
                    compact
                    icon="book-open-variant"
                    style={styles.recipeButton}
                  >
                    Recipe
                  </Button>
                  <Button
                    mode="contained"
                    onPress={() => handleGenerateList(selectedDay)}
                    loading={creatingList}
                    disabled={creatingList}
                    icon="cart-plus"
                    style={styles.generateButton}
                    contentStyle={{ paddingVertical: 4 }}
                  >
                    Gumawa ng Listahan
                  </Button>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Recipe Modal */}
      <RecipeModal
        visible={recipeVisible}
        dishName={recipeDish}
        onClose={closeRecipe}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    paddingBottom: 12,
    paddingHorizontal: 4,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.onPrimary,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingIndicator: {
    marginBottom: 12,
  },
  loadingText: {
    fontSize: 14,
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
  refreshButton: {
    marginTop: 12,
    borderRadius: 12,
  },
  daysGrid: {
    marginBottom: 20,
  },
  dayCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
  },
  dayCardSelected: {
    backgroundColor: COLORS.primaryContainer,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.onSurface,
  },
  dishName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 12,
  },
  dayActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recipeButton: {
    backgroundColor: COLORS.secondary,
  },
  generateButton: {
    marginTop: 8,
    borderRadius: 12,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    width: '90%',
    maxWidth: 440,
    maxHeight: '82%',
    padding: 18,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceVariant,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.onSurface,
  },
  menuDayDetail: {
    padding: 20,
    backgroundColor: COLORS.background,
    borderRadius: 16,
    marginBottom: 20,
  },
  dishDescription: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    lineHeight: 20,
    marginBottom: 16,
  },
  menuActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
});

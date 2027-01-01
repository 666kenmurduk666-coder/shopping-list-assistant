import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Card, IconButton, Button, List } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { getFavorites } from '../services/favorites';
import { findRecipe, buildRecipeFromDish } from '../services/recipes';
import { getRecipeFromAI } from '../services/groq';
import { AppTheme } from '../theme';

const COLORS = AppTheme.light.colors;

export default function FavoritesScreen() {
  const navigation = useNavigation();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const [recipeLoading, setRecipeLoading] = useState(false);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const favs = await getFavorites();
      setFavorites(favs);
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadFavorites();
  };

  const loadRecipe = async (dishName) => {
    setRecipeLoading(true);
    try {
      const local = findRecipe(dishName) || buildRecipeFromDish(dishName);
      if (local) {
        setRecipe(local);
      } else {
        const aiRecipe = await getRecipeFromAI(dishName);
        setRecipe(aiRecipe);
      }
    } catch (error) {
      console.error('Error loading recipe:', error);
      setRecipe(null);
    } finally {
      setRecipeLoading(false);
    }
  };

  const openRecipe = (dishName) => {
    loadRecipe(dishName);
  };

  const closeRecipe = () => {
    setRecipe(null);
  };

  const renderFavoriteItem = (fav, index) => {
    const isSelected = recipe && recipe.name === fav;
    return (
      <Card style={[styles.favCard, isSelected && styles.favCardSelected]} key={index}>
        <View style={styles.favRow}>
          <View style={styles.favInfo}>
            <Text style={styles.favName}>{fav}</Text>
            <IconButton
              icon="plus"
              size={24}
              iconColor={COLORS.primary}
              onPress={() => openRecipe(fav)}
            />
          </View>
          {isSelected && (
            <View style={styles.favAction}>
              <IconButton
                icon="close"
                size={20}
                iconColor={COLORS.error}
                onPress={closeRecipe}
              />
            </View>
          )}
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mga Favorite na Recipe</Text>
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
        {loading && !refreshing ? (
          <View style={styles.loading}>
            <ActivityIndicator style={styles.loadingIndicator} color={COLORS.primary} />
            <Text style={styles.loadingText}>Naglo-load ng mga favorite...</Text>
          </View>
        ) : favorites.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>⭐</Text>
            <Text style={styles.emptyText}>Walang favorite pa</Text>
            <Text style={styles.emptySub}>
              I-tap ang bituin sa recipe card para i-add sa favorites
            </Text>
          </View>
        ) : (
          <View style={styles.favoritesList}>
            {favorites.map(renderFavoriteItem)}
          </View>
        )}
      </ScrollView>

      {/* Recipe Modal */}
      {recipe && (
        <View style={styles.recipeOverlay}>
          <View style={styles.recipeCard}>
            <View style={styles.recipeHeader}>
              <Text style={styles.recipeTitle} numberOfLines={2}>
                {recipe.emoji || '🍳'} {recipe.name}
              </Text>
              <IconButton icon="close" onPress={closeRecipe} />
            </View>

            {recipe.meta && (
              <View style={styles.metaRow}>
                <View style={styles.metaChip}>
                  <Text style={styles.metaText}>⏱️ {recipe.meta.time}</Text>
                </View>
                <View style={styles.metaChip}>
                  <Text style={styles.metaText}>🍽️ {recipe.meta.servings} tao</Text>
                </View>
                <View style={styles.metaChip}>
                  <Text style={styles.metaText}>📊 {recipe.meta.level}</Text>
                </View>
              </View>
            )}

            {recipe.ai && (
              <View style={styles.aiBanner}>
                <Text style={styles.aiBannerText}>✨ AI-generated recipe — subukan at i-adjust ayon sa lasa mo</Text>
              </View>
            )}

            {/* Ingredients */}
            <Text style={styles.sectionTitle}>🛒 Mga Sangkap</Text>
            <Text style={styles.sectionHint}>I-tap ang kahon kung mayroon ka na nito</Text>
            {recipe.ingredients.map((ing, i) => (
              <View key={i} style={styles.ingredientRow}>
                <Text style={styles.ingredientText}>{ing}</Text>
              </View>
            ))}

            {/* Steps */}
            <Text style={[styles.sectionTitle, { marginTop: 18 }]}>👩‍🍳 Paano Lutuin</Text>
            {recipe.steps.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}

            {recipe.tip ? (
              <View style={styles.tipBox}>
                <Text style={styles.tipText}>💡 Tip: {recipe.tip}</Text>
              </View>
            ) : null}

            <Button
              mode="contained"
              icon="cart-plus"
              onPress={() => {
                // Create list from this recipe
                const { addList } = require('../services/storage');
                const { generateListId, generateItemId } = require('../utils/helpers');
                
                const now = new Date().toISOString();
                const newList = {
                  id: generateListId(),
                  name: `Sangkap: ${recipe.name}`,
                  occasion: recipe.name,
                  items: recipe.ingredients.map((ing) => ({
                    id: generateItemId(),
                    name: ing,
                    checked: false,
                    created_at: now,
                  })),
                  created_at: now,
                  updated_at: now,
                };
                
                addList(newList).then(() => {
                  navigation.navigate('List', { listId: newList.id });
                });
              }}
              style={styles.createButton}
              contentStyle={{ paddingVertical: 6 }}
            >
              Gumawa ng Listahan ng Sangkap ({recipe.ingredients.length})
            </Button>
          </View>
        </View>
      )}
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
  favoritesList: {
    marginBottom: 20,
  },
  favCard: {
    marginBottom: 12,
    borderRadius: 16,
    elevation: 1,
  },
  favCardSelected: {
    backgroundColor: COLORS.primaryContainer,
  },
  favRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  favInfo: {
    flex: 1,
  },
  favName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.onSurface,
  },
  favAction: {
    minWidth: 40,
  },
  recipeOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    width: '92%',
    maxWidth: 460,
    maxHeight: '88%',
    overflow: 'hidden',
  },
  recipeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 20,
    paddingRight: 8,
    paddingTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceVariant,
  },
  recipeTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.onSurface,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  metaChip: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  metaText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.onPrimaryContainer,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
  },
  loadingWrap: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.onSurfaceVariant,
  },
  emptyEmoji: {
    fontSize: 52,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.onSurface,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 20,
  },
  aiBanner: {
    backgroundColor: COLORS.secondaryContainer,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  aiBannerText: {
    fontSize: 12,
    color: COLORS.onSecondaryContainer,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.onSurface,
  },
  sectionHint: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    marginBottom: 6,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
  },
  ingredientText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.onSurface,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  stepNumberText: {
    color: COLORS.onPrimary,
    fontWeight: 'bold',
    fontSize: 13,
  },
  stepText: {
    flex: 1,
    fontSize: 14.5,
    lineHeight: 21,
    color: COLORS.onSurface,
  },
  tipBox: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 12,
    padding: 12,
    marginVertical: 10,
  },
  tipText: {
    fontSize: 13,
    color: COLORS.onPrimaryContainer,
    lineHeight: 19,
  },
  createButton: {
    marginTop: 14,
    borderRadius: 14,
  },
});

import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import { Button, IconButton, Checkbox } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { findRecipe, RECIPE_META } from '../services/recipes';
import { buildRecipeFromDish } from '../services/dishDatabase';
import { getRecipeFromAI } from '../services/groq';
import { addList } from '../services/storage';
import { addToFavorites, isFavorite, removeFromFavorites } from '../services/favorites';
import { generateListId, generateItemId } from '../utils/helpers';
import { AppTheme } from '../theme';
import { InterstitialAd, TestIDs } from 'expo-ads-admob';
import { buildShopeeLink } from '../services/affiliate';

const COLORS = AppTheme.light.colors;

export default function RecipeModal({ visible, dishName, onClose }) {
  const navigation = useNavigation();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState({});
  const [creating, setCreating] = useState(false);
  const [isFav, setIsFav] = useState(false);

  const [adReady, setAdReady] = useState(false);
  const [adLoading, setAdLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!visible || !dishName) return;
      setRecipe(null);
      setChecked({});
      setLoading(true);

      // Interstitial ad — native lang (hindi supported sa web), hindi hahadlang sa recipe
      if (Platform.OS !== 'web' && !adLoading) {
        setAdLoading(true);
        try {
          const interstitial = new InterstitialAd(TestIDs.INTERSTITIAL);
          await interstitial.loadAsync();
          await interstitial.showAsync();
          await interstitial.disposeAsync();
        } catch (e) {
          // Kapag nag-fail ang ad, tuloy pa rin ang recipe
        }
        setAdLoading(false);
      }

      const local = findRecipe(dishName) || buildRecipeFromDish(dishName);
      if (local) {
        if (active) {
          setRecipe(local);
          setLoading(false);
        }
        return;
      }

      const aiRecipe = await getRecipeFromAI(dishName);
      if (active) {
        setRecipe(aiRecipe);
        setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [visible, dishName]);

  // Load favorite status
  useEffect(() => {
    if (recipe) {
      (async () => {
        const fav = await isFavorite(recipe.name);
        setIsFav(fav);
      })();
    }
  }, [recipe]);

  // Default: lahat ng sangkap ay kasama (checked)
  useEffect(() => {
    if (recipe) {
      const initial = {};
      recipe.ingredients.forEach((_, i) => {
        initial[i] = true;
      });
      setChecked(initial);
    }
  }, [recipe]);

  const toggleIngredient = (index) => {
    setChecked((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const selectedIngredients = recipe
    ? recipe.ingredients.filter((_, i) => checked[i])
    : [];

  const handleCreateList = async () => {
    if (!recipe || selectedIngredients.length === 0 || creating) return;
    setCreating(true);

    const now = new Date().toISOString();
    const newList = {
      id: generateListId(),
      name: `Sangkap: ${recipe.name}`,
      occasion: recipe.name,
      items: selectedIngredients.map((ing) => ({
        id: generateItemId(),
        name: ing,
        checked: false,
        created_at: now,
      })),
      created_at: now,
      updated_at: now,
    };

    await addList(newList);
    setCreating(false);
    onClose();
    navigation.navigate('List', { listId: newList.id });
  };

  const toggleFavorite = async () => {
    if (!recipe) return;
    if (isFav) {
      await removeFromFavorites(recipe.name);
      setIsFav(false);
    } else {
      await addToFavorites(recipe.name);
      setIsFav(true);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={2}>
              {recipe?.emoji || '🍳'} {recipe ? recipe.name : dishName}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <IconButton icon="star" size={24} iconColor={isFav ? COLORS.secondary : COLORS.outline} onPress={toggleFavorite} />
              <IconButton icon="close" onPress={onClose} />
            </View>
          </View>

          {recipe && !loading && (recipe.meta || RECIPE_META[recipe.id]) && (
            <View style={styles.metaRow}>
              <View style={styles.metaChip}>
                <Text style={styles.metaText}>⏱️ {(recipe.meta || RECIPE_META[recipe.id]).time}</Text>
              </View>
              <View style={styles.metaChip}>
                <Text style={styles.metaText}>🍽️ {(recipe.meta || RECIPE_META[recipe.id]).servings} tao</Text>
              </View>
              <View style={styles.metaChip}>
                <Text style={styles.metaText}>📊 {(recipe.meta || RECIPE_META[recipe.id]).level}</Text>
              </View>
            </View>
          )}

          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Hinahanda ang recipe...</Text>
            </View>
          ) : !recipe ? (
            <View style={styles.loadingWrap}>
              <Text style={styles.emptyEmoji}>🤖</Text>
              <Text style={styles.emptyTitle}>Walang recipe pa para dito</Text>
              <Text style={styles.emptyText}>
                Wala sa built-in library ang ulam na ito, at kailangan ng Groq API key
                para makagawa ng AI recipe. Maglagay ng key sa .env file.
              </Text>
              <Button mode="contained" onPress={onClose} style={{ marginTop: 12 }}>
                Balik
              </Button>
            </View>
          ) : (
            <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
              {recipe.ai && (
                <View style={styles.aiBanner}>
                  <Text style={styles.aiBannerText}>✨ AI-generated recipe — subukan at i-adjust ayon sa lasa mo</Text>
                </View>
              )}

              {/* Ingredients */}
              <Text style={styles.sectionTitle}>🛒 Mga Sangkap</Text>
              <Text style={styles.sectionHint}>I-tap ang kahon kung mayroon ka na nito • 🧺 = bumili sa Shopee</Text>
              {recipe.ingredients.map((ing, i) => (
                <View key={i} style={styles.ingredientRow}>
                  <Checkbox
                    status={checked[i] ? 'checked' : 'unchecked'}
                    onPress={() => toggleIngredient(i)}
                    color={COLORS.primary}
                  />
                  <Text
                    style={[styles.ingredientText, !checked[i] && styles.ingredientSkipped]}
                    onPress={() => toggleIngredient(i)}
                  >
                    {ing}
                  </Text>
                  <IconButton
                    icon="basket"
                    size={18}
                    iconColor="#EE4D2D"
                    onPress={async () => {
                      const url = await buildShopeeLink(ing);
                      Linking.openURL(url).catch(() => {});
                    }}
                    accessibilityLabel={`Bumili ng ${ing} sa Shopee`}
                  />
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

              {/* Shopee affiliate button */}
              <Button
                mode="contained"
                icon="basket"
                onPress={async () => {
                  const url = await buildShopeeLink(`${recipe.name} ingredients`);
                  Linking.openURL(url).catch(() => {});
                }}
                style={styles.shopeeButton}
                contentStyle={{ paddingVertical: 6 }}
                labelStyle={{ color: '#FFFFFF', fontWeight: '700' }}
              >
                🧺 Bumili ng Sangkap sa Shopee
              </Button>

              <Button
                mode="contained"
                icon="cart-plus"
                onPress={handleCreateList}
                loading={creating}
                disabled={selectedIngredients.length === 0}
                style={styles.createButton}
                contentStyle={{ paddingVertical: 6 }}
              >
                Gumawa ng Listahan ng Sangkap ({selectedIngredients.length})
              </Button>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    width: '92%',
    maxWidth: 460,
    maxHeight: '88%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 20,
    paddingRight: 8,
    paddingTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceVariant,
  },
  title: {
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
  ingredientSkipped: {
    textDecorationLine: 'line-through',
    color: COLORS.outline,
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
  shopeeButton: {
    marginTop: 14,
    marginBottom: 4,
    borderRadius: 14,
    backgroundColor: '#EE4D2D',
  },
});

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button, IconButton, FAB, Card, TextInput, ProgressBar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { getLists, addList, deleteList } from '../services/storage';
import { getUlamIdeas, getWeeklyMenu } from '../services/groq';
import { getRandomUlam, getHealthyForToday, getRandomHealthy } from '../services/ulamIdeas';
import { LIST_TEMPLATES } from '../services/templates';
import { generateItemId } from '../utils/helpers';
import RecipeModal from '../components/RecipeModal';
import { AppTheme } from '../theme';

const COLORS = AppTheme.light.colors;

export default function HomeScreen() {
  const navigation = useNavigation();
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListOccasion, setNewListOccasion] = useState('');

  const [ulamIdeas, setUlamIdeas] = useState([]);
  const [ulamLoading, setUlamLoading] = useState(true);

  const [menuVisible, setMenuVisible] = useState(false);
  const [weeklyMenu, setWeeklyMenu] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);

  const [recipeVisible, setRecipeVisible] = useState(false);
  const [recipeDish, setRecipeDish] = useState(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const [ulamMode, setUlamMode] = useState('carenderia');
  const [healthyIdeas, setHealthyIdeas] = useState([]);

  useEffect(() => {
    loadLists();
    loadUlam();
    loadHealthyUlam();
    AsyncStorage.getItem('@palengke_welcome_v1').then((v) => {
      if (!v) setShowWelcome(true);
    });
  }, []);

  const dismissWelcome = async () => {
    setShowWelcome(false);
    try {
      await AsyncStorage.setItem('@palengke_welcome_v1', '1');
    } catch (e) {
      // ignore
    }
  };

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

  const loadHealthyUlam = () => {
    const first = getHealthyForToday();
    const rest = [];
    while (rest.length < 4) {
      const pick = getRandomHealthy([first, ...rest]);
      if (!rest.includes(pick)) rest.push(pick);
    }
    setHealthyIdeas([first, ...rest]);
  };

  const loadWeeklyMenu = async () => {
    setMenuLoading(true);
    const menu = await getWeeklyMenu();
    setWeeklyMenu(menu);
    setMenuLoading(false);
  };

  const openWeeklyMenu = () => {
    setMenuVisible(true);
    if (weeklyMenu.length === 0) loadWeeklyMenu();
  };

  const shuffleUlam = () => {
    if (ulamMode === 'healthy') {
      if (healthyIdeas.length === 0) return;
      const pick = getRandomHealthy(healthyIdeas);
      setHealthyIdeas([pick, ...healthyIdeas.slice(1)]);
    } else {
      if (ulamIdeas.length === 0) return;
      const pick = getRandomUlam(ulamIdeas);
      setUlamIdeas([pick, ...ulamIdeas.slice(1)]);
    }
  };

  const openRecipe = (dish) => {
    setRecipeDish(dish);
    setRecipeVisible(true);
  };

  const APK_URL = 'https://cybee-hub.pages.dev/palengke-list.apk';
  const openApk = () => Linking.openURL(APK_URL).catch(() => {});

  const handleCreateList = async () => {
    if (!newListName.trim()) return;

    const now = new Date().toISOString();
    const newList = {
      id: Date.now().toString(),
      name: newListName.trim(),
      occasion: newListOccasion.trim() || null,
      items: [],
      created_at: now,
      updated_at: now,
    };

    await addList(newList);
    await loadLists();
    setNewListName('');
    setNewListOccasion('');
    setModalVisible(false);
  };

  const handleUseTemplate = async (tpl) => {
    const now = new Date().toISOString();
    const newList = {
      id: Date.now().toString(),
      name: tpl.name,
      occasion: tpl.occasion,
      items: tpl.items.map((name) => ({
        id: generateItemId(),
        name,
        checked: false,
        created_at: now,
      })),
      created_at: now,
      updated_at: now,
    };
    await addList(newList);
    await loadLists();
  };

  const handleDeleteList = (listId) => {
    Alert.alert(
      'Burahin ang listahan?',
      'Sigurado ka? Mabubura ang listahan at lahat ng items nito.',
      [
        { text: 'Hindi', style: 'cancel' },
        {
          text: 'Burahin',
          style: 'destructive',
          onPress: async () => {
            await deleteList(listId);
            await loadLists();
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const total = item.items?.length || 0;
    const done = item.items?.filter((i) => i.checked).length || 0;
    const progress = total > 0 ? done / total : 0;

    return (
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
                {total > 0 ? `${done}/${total} nabili` : 'Wala pang item'}
                {item.occasion ? `  •  ${item.occasion}` : ''}
              </Text>
              {total > 0 && (
                <ProgressBar
                  progress={progress}
                  color={progress === 1 ? COLORS.secondary : COLORS.primary}
                  style={styles.cardProgress}
                />
              )}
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
  };

  const currentIdeas = ulamMode === 'healthy' ? healthyIdeas : ulamIdeas;
  const ideasLoading = ulamMode === 'carenderia' && ulamLoading;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>🛒 Palengke List</Text>
          <Text style={styles.headerSubtitle}>Anong bibilhin natin ngayon?</Text>
        </View>
        <IconButton
          icon="robot"
          iconColor={COLORS.onPrimary}
          size={26}
          onPress={() => navigation.navigate('Chat')}
        />
        <IconButton
          icon="cog"
          iconColor={COLORS.onPrimary}
          size={26}
          onPress={() => navigation.navigate('Settings')}
        />
        <IconButton
          icon="trending-up"
          iconColor={COLORS.onPrimary}
          size={26}
          onPress={() => navigation.navigate('PresyoTrends')}
        />
        <IconButton
          icon="calendar-week"
          iconColor={COLORS.onPrimary}
          size={26}
          onPress={() => navigation.navigate('WeeklyPlanner')}
        />
        <IconButton
          icon="star"
          iconColor={COLORS.onPrimary}
          size={26}
          onPress={() => navigation.navigate('Favorites')}
        />
      </View>

      <TouchableOpacity style={styles.apkBar} activeOpacity={0.85} onPress={openApk}>
        <Text style={styles.apkBarIcon}>📱</Text>
        <Text style={styles.apkBarText}>I-download ang Android App (APK · 1.6 MB)</Text>
        <Text style={styles.apkBarArrow}>⬇</Text>
      </TouchableOpacity>

      
      {/* Sponsor Banner */}
      <View style={styles.sponsorBanner}>
        <Text style={styles.sponsorText}>Sponsored by: Your Brand Here</Text>
        <Text style={styles.sponsorTextSmall} onPress={() => Linking.openURL('https://cybee-hub.pages.dev/apps')}>
          👉 Click para sa promo
        </Text>
      </View>
      
      <FlatList
        data={lists}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={
          <>
            {showWelcome && (
              <Card style={styles.welcomeCard}>
                <Card.Content>
                  <Text style={styles.welcomeTitle}>👋 Kumusta, Ka-Palengke!</Text>
                  <Text style={styles.welcomeText}>
                    {'1️⃣'} Pumili ng ⚡ Mabilisang Listahan o gumawa ng sarili mo{'\n'}
                    {'2️⃣'} Buksan ang listahan at i-check ang mga nabili{'\n'}
                    {'3️⃣'} Sa 🍽️ ulam card: may Recipe at Menu ng Linggo — isang pindot, may listahan na ng sangkap!
                  </Text>
                  <Button mode="contained" onPress={dismissWelcome} style={styles.welcomeButton}>
                    Gets ko na! 🛒
                  </Button>
                </Card.Content>
              </Card>
            )}

            {/* Ulam card */}
            <Card style={styles.ulamCard}>
              <Card.Content>
                <View style={styles.ulamHeader}>
                  <Text style={styles.ulamTitle}>🍽️ Anong ulam ngayon?</Text>
                  <IconButton
                    icon="calendar-week"
                    size={22}
                    onPress={openWeeklyMenu}
                    accessibilityLabel="Menu ng Linggo"
                  />
                </View>

                <View style={styles.modeToggle}>
                  <TouchableOpacity
                    style={[styles.modePill, ulamMode === 'carenderia' && styles.modePillActive]}
                    onPress={() => setUlamMode('carenderia')}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.modePillText, ulamMode === 'carenderia' && styles.modePillTextActive]}>
                      🍛 Carenderia
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modePill, ulamMode === 'healthy' && styles.modePillActiveHealthy]}
                    onPress={() => setUlamMode('healthy')}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.modePillText, ulamMode === 'healthy' && styles.modePillTextActiveHealthy]}>
                      🥗 Healthy / Diet
                    </Text>
                  </TouchableOpacity>
                </View>

                {ideasLoading ? (
                  <ActivityIndicator style={styles.ulamLoading} color={COLORS.primary} />
                ) : (
                  <>
                    <Text style={styles.ulamMain}>{currentIdeas[0]}</Text>
                    {currentIdeas.length > 1 && (
                      <Text style={styles.ulamSub} numberOfLines={2}>
                        Iba pang ideas: {currentIdeas.slice(1).join(' • ')}
                      </Text>
                    )}
                    <View style={styles.ulamActions}>
                      <Button
                        mode="contained"
                        compact
                        icon="book-open-variant"
                        onPress={() => openRecipe(currentIdeas[0])}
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
                      <Button
                        mode="text"
                        compact
                        icon="calendar"
                        onPress={openWeeklyMenu}
                        textColor={COLORS.primary}
                      >
                        Linggo
                      </Button>
                    </View>
                  </>
                )}
              </Card.Content>
            </Card>

            {/* AI Palengke Assistant banner */}
            <TouchableOpacity
              style={styles.aiBanner}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Chat')}
            >
              <View style={styles.aiBannerIcon}>
                <Text style={{ fontSize: 26 }}>🤖</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.aiBannerTitle}>Tanungin si Palengke AI</Text>
                <Text style={styles.aiBannerSub}>
                  Budget meal? Kapalit ng sangkap? Dami ng iluluto? Itanong mo!
                </Text>
              </View>
              <IconButton icon="chevron-right" iconColor="#FFFFFF" size={24} />
            </TouchableOpacity>

            {/* Mabilisang templates */}
            <Text style={styles.sectionTitle}>⚡ Mabilisang Lists</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.templatesRow}
            >
              {LIST_TEMPLATES.map((tpl) => (
                <TouchableOpacity
                  key={tpl.id}
                  style={styles.templateCard}
                  activeOpacity={0.8}
                  onPress={() => handleUseTemplate(tpl)}
                >
                  <Text style={styles.templateEmoji}>{tpl.emoji}</Text>
                  <Text style={styles.templateName}>{tpl.name}</Text>
                  <Text style={styles.templateCount}>{tpl.items.length} items</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.sectionTitle, { marginTop: 18 }]}>Mga Listahan Ko</Text>
            {loading && <ActivityIndicator style={styles.loading} color={COLORS.primary} />}
            {!loading && lists.length === 0 && (
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>📝</Text>
                <Text style={styles.emptyText}>Wala ka pang listahan!</Text>
                <Text style={styles.emptySub}>
                  Pumili sa mabilisang lists sa itaas o i-tap ang "+" sa baba
                </Text>
              </View>
            )}
          </>
        }
        ListEmptyComponent={null}
      />

      {/* FAB */}
      <FAB
        icon="plus"
        style={styles.fab}
        color={COLORS.onPrimary}
        onPress={() => setModalVisible(true)}
      />

      {/* Create list modal */}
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

      {/* Weekly menu modal */}
      <Modal visible={menuVisible} transparent animationType="fade" onRequestClose={() => setMenuVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.menuContent}>
            <View style={styles.menuHeader}>
              <Text style={styles.modalTitle}>📅 Menu ng Linggo</Text>
              <IconButton icon="refresh" size={22} onPress={loadWeeklyMenu} />
              <IconButton icon="close" size={22} onPress={() => setMenuVisible(false)} />
            </View>
            <Text style={styles.menuSubtitle}>I-tap ang araw para sa recipe at listahan ng sangkap</Text>

            {menuLoading ? (
              <ActivityIndicator style={{ marginVertical: 40 }} color={COLORS.primary} size="large" />
            ) : (
              <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
                {weeklyMenu.map((row) => (
                  <TouchableOpacity
                    key={row.day}
                    style={styles.menuRow}
                    activeOpacity={0.7}
                    onPress={() => {
                      setMenuVisible(false);
                      openRecipe(row.dish);
                    }}
                  >
                    <View style={styles.menuDayPill}>
                      <Text style={styles.menuDay}>{row.day}</Text>
                    </View>
                    <Text style={styles.menuDish} numberOfLines={1}>
                      {row.dish}
                    </Text>
                    <IconButton icon="chevron-right" size={20} iconColor={COLORS.primary} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Recipe modal */}
      <RecipeModal
        visible={recipeVisible}
        dishName={recipeDish}
        onClose={() => setRecipeVisible(false)}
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
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTextWrap: {
    flex: 1,
    paddingLeft: 4,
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
  scrollContent: {
    paddingBottom: 100,
  },
  welcomeCard: {
    margin: 16,
    marginBottom: 0,
    borderRadius: 18,
    backgroundColor: COLORS.primaryContainer,
    elevation: 2,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.onPrimaryContainer,
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 13.5,
    lineHeight: 21,
    color: COLORS.onPrimaryContainer,
  },
  welcomeButton: {
    marginTop: 12,
    borderRadius: 12,
  },
  ulamCard: {
    margin: 16,
    marginBottom: 8,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    elevation: 3,
  },
  modeToggle: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
    marginTop: 2,
  },
  modePill: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.outline,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  modePillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  modePillActiveHealthy: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  modePillText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  modePillTextActive: {
    color: '#FFFFFF',
  },
  modePillTextActiveHealthy: {
    color: '#FFFFFF',
  },
  ulamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: -4,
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
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  recipeButton: {
    backgroundColor: COLORS.secondary,
  },
  shuffleButton: {
    borderColor: COLORS.primary,
  },
  uamLoading: {
    marginVertical: 12,
  },
  apkBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 2,
    backgroundColor: '#FFF8E1',
    borderColor: '#F9A825',
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  apkBarIcon: { fontSize: 20, marginRight: 10 },
  apkBarText: { flex: 1, fontSize: 13.5, fontWeight: '800', color: '#7A5200' },
  apkBarArrow: { fontSize: 18, color: '#B8860B', fontWeight: '900' },
  aiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 14,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 4,
    borderRadius: 18,
    backgroundColor: '#5E35B1',
    elevation: 4,
  },
  aiBannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  aiBannerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  aiBannerSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
    lineHeight: 17,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.onSurface,
    marginHorizontal: 20,
    marginBottom: 10,
  },
  templatesRow: {
    paddingHorizontal: 16,
    gap: 10,
  },
  templateCard: {
    width: 118,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 12,
    marginRight: 10,
    elevation: 2,
    alignItems: 'flex-start',
  },
  templateEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  templateName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.onSurface,
  },
  templateCount: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  listCard: {
    marginHorizontal: 16,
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
    paddingRight: 6,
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
  cardProgress: {
    height: 6,
    borderRadius: 3,
    marginTop: 8,
    backgroundColor: COLORS.surfaceVariant,
  },
  loading: {
    marginTop: 40,
  },
  empty: {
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
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    backgroundColor: COLORS.primary,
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
  menuContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    width: '90%',
    maxWidth: 440,
    maxHeight: '82%',
    padding: 18,
    elevation: 8,
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuSubtitle: {
    fontSize: 12.5,
    color: COLORS.onSurfaceVariant,
    marginBottom: 12,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  menuDayPill: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 12,
    minWidth: 86,
    alignItems: 'center',
  },
  menuDay: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.onPrimaryContainer,
  },
  menuDish: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.onSurface,
  },
  sponsorBanner: {
    backgroundColor: '#FFF3E0',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: 12,
    marginHorizontal: 16,
    alignItems: 'center',
  },
  sponsorText: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#E65100',
  },
  sponsorTextSmall: {
    fontSize: 12,
    color: '#BF360C',
    marginTop: 4,
  },
});

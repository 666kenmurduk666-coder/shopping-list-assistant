import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, Linking } from 'react-native';
import { List, IconButton, Switch as PaperSwitch, Button, Card, TextInput } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initApiKey, saveApiKey, getApiKey, hasEnvKey } from '../services/apiKey';
import { AppTheme, useAppTheme } from '../theme';
import { checkForUpdateManual } from '../services/autoUpdate';
import { getAffiliateTemplate, saveAffiliateTemplate, DEFAULT_TEMPLATE } from '../services/affiliate';

const COLORS = AppTheme.light.colors; // Default to light for styles, actual theme applied at runtime

export default function SettingsScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState(true);
  const [tips, setTips] = useState(true);
  const { theme, isDarkMode, userPreference, setThemePreference } = useAppTheme();

  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState('checking'); // checking | set | unset
  const [savingKey, setSavingKey] = useState(false);

  const [affiliateInput, setAffiliateInput] = useState('');
  const [affiliateStatus, setAffiliateStatus] = useState('checking'); // checking | active | default
  const [savingAffiliate, setSavingAffiliate] = useState(false);

  useEffect(() => {
    (async () => {
      const [n, t] = await Promise.all([
        AsyncStorage.getItem('@sett_notifications'),
        AsyncStorage.getItem('@sett_tips'),
      ]);
      setNotifications(n === 'true');
      setTips(t === 'true');
      const tpl = await getAffiliateTemplate();
      setAffiliateInput(tpl === DEFAULT_TEMPLATE ? '' : tpl);
      setAffiliateStatus(tpl === DEFAULT_TEMPLATE ? 'default' : 'active');
    })();
  }, []);

  const toggleNotif = async (value) => {
    setNotifications(value);
    await AsyncStorage.setItem('@sett_notifications', value.toString());
  };

  const toggleTips = async (value) => {
    setTips(value);
    await AsyncStorage.setItem('@sett_tips', value.toString());
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Button mode="text" onPress={() => navigation.goBack()} icon="arrow-left">
          Isara
        </Button>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* API KEY */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Groq API Key</Text>
            <Text style={styles.cardDesc}>
              Opsiyonal: maglagay ng Groq key para sa tunay na AI suhestiyon
            </Text>
            <TextInput
              mode="outlined"
              dense
              placeholder="sk-..."
              placeholderTextColor={COLORS.onSurfaceVariant}
              value={keyInput}
              onChangeText={setKeyInput}
              autoCapitalize="none"
              secureTextEntry={!showKey}
              style={styles.keyInput}
              left={<TextInput.Icon icon="key" />}
            />
            <View style={styles.keyActions}>
              <IconButton
                icon={showKey ? 'eye-off' : 'eye'}
                size={24}
                iconColor={COLORS.onSurfaceVariant}
                onPress={() => setShowKey(!showKey)}
              />
              <Button
                mode="contained"
                onPress={async () => {
                  setSavingKey(true);
                  try {
                    await saveApiKey(keyInput.trim());
                    setKeyStatus('set');
                    setKeyInput('');
                  } catch (e) {
                    Alert.alert('Error', 'Hindi ma-save ang key');
                  } finally {
                    setSavingKey(false);
                  }
                }}
                disabled={savingKey || !keyInput.trim()}
                style={styles.saveKeyButton}
                contentStyle={{ paddingVertical: 6 }}
              >
                {savingKey ? 'Saving...' : 'Save'}
              </Button>
            </View>
            {keyStatus === 'set' && (
              <View style={styles.statusPillOn}>
                <Text style={styles.statusPillTextOn}>Naka-set</Text>
              </View>
            )}
            {keyStatus === 'unset' && (
              <View style={styles.statusPillOff}>
                <Text style={styles.statusPillTextOff}>Hindi naka-set</Text>
              </View>
            )}
            <View style={styles.envNote}>
              <Text style={styles.envNoteText}>
                💡 Tip: maglagay ng GROQ_API_KEY sa .env para sa local dev
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* PREFERENCES */}
        <Card style={styles.card}>
          <List.Section style={{ marginVertical: 0 }}>
            <List.Item
              title="Mga Paalala"
              description="Mga tips at paalala sa pagluluto"
              left={() => <List.Icon icon="bell-outline" color={COLORS.primary} />}
              right={() => (
                <PaperSwitch value={notifications} onValueChange={toggleNotif} color={COLORS.primary} />
              )}
            />
            <List.Item
              title="Ulam Ideas"
              description="Ipakita ang araw-araw na mungkahi ng ulam"
              left={() => <List.Icon icon="food-outline" color={COLORS.primary} />}
              right={() => <PaperSwitch value={tips} onValueChange={toggleTips} color={COLORS.primary} />}
            />
            <List.Item
              title="Dark Mode"
              description="Gamitin ang madilim na theme para sa mas mababang strain sa mata"
              left={() => <List.Icon icon="weather-night" color={COLORS.primary} />}
              right={() => (
                <PaperSwitch
                  value={isDarkMode}
                  onValueChange={(value) =>
                    setThemePreference(value ? 'dark' : 'light')
                  }
                  color={COLORS.primary}
                />
              )}
            />
          </List.Section>
        </Card>

        {/* SHOPEE AFFILIATE */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>🧺 Shopee Affiliate</Text>
            <Text style={styles.cardDesc}>
              I-paste ang affiliate link template mo mula sa{' '}
              <Text style={{ color: COLORS.primary }} onPress={() => Linking.openURL('https://affiliate.shopee.ph/dashboard')}>
                affiliate.shopee.ph
              </Text>
              {' '}— dapat may {'{keyword}'} placeholder. Hal:
            </Text>
            <Text style={styles.affiliateExample}>
              https://shopee.ph/search?keyword={'{keyword}'}&amp;af_siteid=ID_MO
            </Text>
            <TextInput
              mode="outlined"
              label="Affiliate link template"
              placeholder="https://shopee.ph/search?keyword={keyword}&..."
              value={affiliateInput}
              onChangeText={setAffiliateInput}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.affiliateInput}
              multiline
            />
            {affiliateStatus === 'active' && (
              <Text style={styles.affiliateStatusActive}>✅ Naka-activate — kumikita ka sa bawat Shopee order!</Text>
            )}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Button
                mode="contained"
                icon="content-save"
                loading={savingAffiliate}
                onPress={async () => {
                  setSavingAffiliate(true);
                  const input = affiliateInput.trim();
                  if (!input) {
                    // I-reset sa default
                    await saveAffiliateTemplate('');
                    setAffiliateStatus('default');
                    Alert.alert('Na-reset', 'Balik sa plain Shopee search (walang commission).');
                  } else if (input.includes('{keyword}')) {
                    await saveAffiliateTemplate(input);
                    setAffiliateStatus('active');
                    Alert.alert('Na-save!', 'Ang mga "Bumili sa Shopee" button ay gagamit na ng affiliate link mo. 💰');
                  } else {
                    Alert.alert('Kulang', 'Dapat may {keyword} sa link — iyon ang papalitan ng pangalan ng item.');
                  }
                  setSavingAffiliate(false);
                }}
                style={{ borderRadius: 12 }}
              >
                I-save
              </Button>
              <Button
                mode="outlined"
                onPress={async () => {
                  setAffiliateInput('');
                  await saveAffiliateTemplate('');
                  setAffiliateStatus('default');
                }}
                style={{ borderRadius: 12 }}
              >
                I-reset
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* BUDGET TIER */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Budget Tier</Text>
            <Text style={styles.cardDesc}>
              Pagpili ng budget tier para sa pag-estimate ng presyo ng mga item
            </Text>
            <View style={{ marginVertical: 12 }}>
              <Button
                mode="text"
                onPress={() => setBudgetTier(BUDGET_TIERS.BUDGET)}
                style={{ opacity: budgetTier === BUDGET_TIERS.BUDGET ? 1 : 0.6 }}
              >
                Ipinupuri (20% baba)
              </Button>
              <Button
                mode="text"
                onPress={() => setBudgetTier(BUDGET_TIERS.MID_RANGE)}
                style={{ opacity: budgetTier === BUDGET_TIERS.MID_RANGE ? 1 : 0.6 }}
              >
                Karaniwan (Standard)
              </Button>
              <Button
                mode="text"
                onPress={() => setBudgetTier(BUDGET_TIERS.PREMIUM)}
                style={{ opacity: budgetTier === BUDGET_TIERS.PREMIUM ? 1 : 0.6 }}
              >
                Premium (30% taas)
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* ABOUT */}
        <Card style={styles.card}>
          <List.Item
            title="Tungkol sa App"
            description="Palengke List v1.1.0 — local storage, walang login, open source"
            left={() => <List.Icon icon="information-outline" color={COLORS.secondary} />}
          />
          <List.Item
            title="Gawa para sa mga Pilipino 🇵🇭"
            description="Mula sa palengke, para sa pamilyang Pilipino"
            left={() => <List.Icon icon="heart-outline" color={COLORS.error} />}
          />
          <List.Item
            title="Auto-Update"
            description="I-check kung may bagong bersyon ng app"
            left={() => <List.Icon icon="refresh" color={COLORS.primary} />}
            right={() => (
              <Button
                mode="text"
                onPress={async () => {
                  await checkForUpdateManual();
                }}
                icon="refresh"
              >
                I-check
              </Button>
            )}
          />
        </Card>

        <Button
          mode="contained"
          onPress={() => Alert.alert('Salamat! 💚', 'Ang mga setting ay awtomatikong naka-save na.')}
          style={styles.saveButton}
          contentStyle={{ paddingVertical: 6 }}
        >
          OK
        </Button>

        <Text style={styles.footer}>Palengke List • Libre at Open Source</Text>
      </ScrollView>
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
  card: {
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    marginBottom: 14,
    overflow: 'hidden',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    flexWrap: 'wrap',
    gap: 6,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.onSurface,
    flex: 1,
  },
  cardDesc: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    lineHeight: 19,
    marginBottom: 12,
  },
  statusPillOn: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusPillTextOn: {
    color: COLORS.onPrimaryContainer,
    fontWeight: 'bold',
    fontSize: 12,
  },
  statusPillOff: {
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusPillTextOff: {
    color: COLORS.onSurfaceVariant,
    fontWeight: '600',
    fontSize: 12,
  },
  envNote: {
    backgroundColor: COLORS.secondaryContainer,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  envNoteText: {
    fontSize: 12,
    color: COLORS.onSecondaryContainer,
    lineHeight: 18,
  },
  affiliateExample: {
    fontSize: 11.5,
    color: COLORS.onSurfaceVariant,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginBottom: 10,
    fontFamily: 'monospace',
  },
  affiliateInput: {
    backgroundColor: COLORS.surface,
    fontSize: 13,
  },
  affiliateStatusActive: {
    fontSize: 12.5,
    color: '#2E7D32',
    fontWeight: '600',
    marginTop: 6,
  },
  keyInput: {
    backgroundColor: COLORS.surface,
  },
  keyActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  saveKeyButton: {
    borderRadius: 12,
  },
  saveButton: {
    borderRadius: 14,
    marginTop: 2,
  },
  footer: {
    textAlign: 'center',
    color: COLORS.onSurfaceVariant,
    fontSize: 12,
    marginTop: 18,
  },
});
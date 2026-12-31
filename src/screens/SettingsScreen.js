import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, Linking } from 'react-native';
import { List, IconButton, Switch as PaperSwitch, Button, Card, TextInput } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initApiKey, saveApiKey, getApiKey, hasEnvKey } from '../services/apiKey';
import { AppTheme } from '../theme';

const COLORS = AppTheme.colors;

export default function SettingsScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState(true);
  const [tips, setTips] = useState(true);

  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState('checking'); // checking | set | unset
  const [savingKey, setSavingKey] = useState(false);

  useEffect(() => {
    (async () => {
      const [n, t] = await Promise.all([
        AsyncStorage.getItem('@settings_notif'),
        AsyncStorage.getItem('@settings_tips'),
      ]);
      if (n !== null) setNotifications(n === '1');
      if (t !== null) setTips(t === '1');

      await initApiKey();
      setKeyStatus(getApiKey() ? 'set' : 'unset');
    })();
  }, []);

  const toggleNotif = async (v) => {
    setNotifications(v);
    await AsyncStorage.setItem('@settings_notif', v ? '1' : '0');
  };

  const toggleTips = async (v) => {
    setTips(v);
    await AsyncStorage.setItem('@settings_tips', v ? '1' : '0');
  };

  const handleSaveKey = async () => {
    const raw = keyInput.trim();
    // Awtomatikong kunin ang gsk_... token kahit buong linya o .env content ang na-paste
    const match = raw.match(/gsk_[A-Za-z0-9_\-]+/);
    const k = match ? match[0] : raw;

    if (!raw) {
      Alert.alert('Walang key', 'I-paste muna ang iyong Groq API key (nagsisimula sa gsk_).');
      return;
    }
    if (!k.startsWith('gsk_')) {
      Alert.alert('Mukhang mali ang key', 'Ang Groq key ay karaniwang nagsisimula sa "gsk_". Siguraduhin na nakopya nang buo.');
      return;
    }
    setSavingKey(true);
    await saveApiKey(k);
    setSavingKey(false);
    setKeyInput('');
    setKeyStatus('set');
    Alert.alert('✅ Na-save!', 'Ang Groq key ay naka-save sa device/browser mo lang. Gumagana na ang AI Chat at AI features!');
  };

  const handleClearKey = () => {
    Alert.alert('Burahin ang key?', 'Matatanggal ang naka-save na Groq key sa device na ito.', [
      { text: 'Hindi', style: 'cancel' },
      {
        text: 'Burahin',
        style: 'destructive',
        onPress: async () => {
          await saveApiKey('');
          setKeyStatus('unset');
        },
      },
    ]);
  };

  const openGroq = () => Linking.openURL('https://console.groq.com/keys');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <IconButton icon="arrow-left" iconColor="#fff" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>Mga Setting</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* APK DOWNLOAD CARD */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 34, marginRight: 12 }}>📱</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: 'bold', color: COLORS.onSurface }}>
                  Palengke List para sa Android
                </Text>
                <Text style={{ fontSize: 12.5, color: COLORS.onSurfaceVariant, marginTop: 2, lineHeight: 18 }}>
                  I-download ang APK (1.6 MB). Awtomatikong updated sa latest na website.
                </Text>
              </View>
            </View>
            <Button
              mode="contained"
              icon="download"
              onPress={() => Linking.openURL('https://cybee-hub.pages.dev/palengke-list.apk').catch(() => {})}
              style={{ marginTop: 12, borderRadius: 12 }}
              contentStyle={{ paddingVertical: 5 }}
            >
              I-download ang APK
            </Button>
          </Card.Content>
        </Card>

        {/* GROQ KEY CARD */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>🤖 Groq AI Key (Optional)</Text>
              {keyStatus === 'set' && (
                <View style={styles.statusPillOn}>
                  <Text style={styles.statusPillTextOn}>● Active</Text>
                </View>
              )}
              {keyStatus === 'unset' && (
                <View style={styles.statusPillOff}>
                  <Text style={styles.statusPillTextOff}>○ Wala pa</Text>
                </View>
              )}
            </View>

            <Text style={styles.cardDesc}>
              Ilagay ang sarili mong libreng Groq key para gumana ang AI Chat, AI recipes, at
              weekly menu. Ang key ay naka-save lang sa device/browser mo — hindi ito dumadaan sa
              kahit anong server namin.
            </Text>

            {hasEnvKey() && (
              <View style={styles.envNote}>
                <Text style={styles.envNoteText}>
                  💻 May key mula sa .env (development mode) — gagamitin iyon kung wala kang
                  i-save dito.
                </Text>
              </View>
            )}

            <TextInput
              mode="outlined"
              label="Groq API Key (gsk_...)"
              value={keyInput}
              onChangeText={setKeyInput}
              secureTextEntry={!showKey}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="gsk_..."
              style={styles.keyInput}
              right={
                <TextInput.Icon
                  icon={showKey ? 'eye-off' : 'eye'}
                  onPress={() => setShowKey((s) => !s)}
                />
              }
            />

            <View style={styles.keyActions}>
              <Button
                mode="contained"
                icon="content-save"
                onPress={handleSaveKey}
                loading={savingKey}
                disabled={savingKey}
                style={styles.saveKeyButton}
              >
                I-save ang Key
              </Button>
              {keyStatus === 'set' && (
                <Button mode="outlined" icon="delete-outline" onPress={handleClearKey}>
                  Burahin
                </Button>
              )}
            </View>

            <Button mode="text" icon="open-in-new" onPress={openGroq} style={{ marginTop: 4 }}>
              Kumuha ng libreng key sa console.groq.com
            </Button>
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
          </List.Section>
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

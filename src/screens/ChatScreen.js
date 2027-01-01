import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { IconButton, Button } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { chatWithPalengkeAI } from '../services/groq';
import { getLists } from '../services/storage';
import { initApiKey, getApiKey } from '../services/apiKey';
import { AppTheme } from '../theme';

const COLORS = AppTheme.light.colors;

const QUICK_PROMPTS = [
  '💰 Anong ulam sa ₱200 para sa 4 na tao?',
  '🍗 May manok at patatas ako, ano ang lulutuin?',
  '⚖️ Ilang kilo ng baboy para sa handaan na 30 tao?',
  '🍳 Paano magluto ng adobo?',
  '🔄 Wala akong sampalok, ano ang pwedeng ipalit?',
  '🥗 Anong masustansyang ulam para sa nagpapapayat?',
];

const WELCOME =
  'Kumusta! Ako si Palengke AI 🛒🤖\n\nEto ang mga pwedeng itanong sa akin:\n• Anong ulam na pasok sa budget mo\n• Dami ng sangkap para sa mga bisita\n• Kapalit ng sangkap na wala sa palengke\n• Simpleng paraan ng pagluluto\n• Mga masustansyang ulam\n\nAno ang maitutulong ko sa iyo ngayon?';

// Tanggalin ang markdown symbols para malinis mabasa sa plain Text
const formatChatText = (t) =>
  String(t || '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^#{1,6}\s*/gm, '');

export default function ChatScreen() {
  const navigation = useNavigation();
  const listRef = useRef(null);
  const [messages, setMessages] = useState([
    { id: 'welcome', role: 'assistant', text: WELCOME },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [hasKey, setHasKey] = useState(true);
  const [contextText, setContextText] = useState('');

  useEffect(() => {
    (async () => {
      await initApiKey();
      setHasKey(!!getApiKey());
      try {
        const lists = await getLists();
        const ctx = lists
          .slice(0, 5)
          .map(
            (l) =>
              `• ${l.name}${l.occasion ? ` (okasyon: ${l.occasion})` : ''}: ${(l.items || [])
                .map((i) => i.name)
                .join(', ')}`
          )
          .join('\n');
        setContextText(ctx);
      } catch (e) {
        // okay lang kung walang listahan
      }
    })();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    return () => clearTimeout(t);
  }, [messages, sending]);

  const send = async (rawText) => {
    const content = (rawText ?? input).trim();
    if (!content || sending) return;

    if (!getApiKey()) {
      setHasKey(false);
      return;
    }

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: content };
    const history = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    const result = await chatWithPalengkeAI(history, contextText);

    setSending(false);
    if (result.ok) {
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: result.text },
      ]);
    } else if (result.error === 'no-key') {
      setHasKey(false);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: `⚠️ Pasensya, nagkaroon ng problema sa AI: ${result.error}\n\nPwede mong i-check ang Groq key sa ⚙️ Settings, o subukan ulit mamaya.`,
        },
      ]);
    }
  };

  // ---- Walang key na nakalagay ----
  if (!hasKey) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <IconButton icon="arrow-left" iconColor="#fff" onPress={() => navigation.goBack()} />
          <Text style={styles.headerTitle}>🤖 Palengke AI</Text>
          <View style={{ width: 48 }} />
        </View>
        <View style={styles.noKeyWrap}>
          <View style={styles.noKeyCard}>
            <Text style={styles.noKeyEmoji}>🔑</Text>
            <Text style={styles.noKeyTitle}>Kailangan ng Groq Key para sa AI Chat</Text>
            <Text style={styles.noKeyText}>
              Libre ang Groq key at gawa sa loob ng 1 minuto. Ilalagay mo lang ito sa Settings —
              naka-save ito sa device/browser mo lang, hindi sa kahit anong server.
            </Text>
            <Text style={styles.noKeyText}>
              Habang wala pang key, gumagana pa rin ang lahat: 90+ recipe, Menu ng Linggo, at mga
              listahan.
            </Text>
            <Button
              mode="contained"
              icon="key"
              onPress={() => navigation.navigate('Settings')}
              style={styles.noKeyButton}
              contentStyle={{ paddingVertical: 6 }}
            >
              Ilagay ang Groq Key
            </Button>
            <Button mode="text" onPress={() => navigation.goBack()} style={{ marginTop: 4 }}>
              Bumalik sa Home
            </Button>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <IconButton icon="arrow-left" iconColor="#fff" onPress={() => navigation.goBack()} />
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>🤖 Palengke AI</Text>
          <Text style={styles.headerSubtitle}>Ang kasama mong eksperto sa palengke</Text>
        </View>
        <IconButton icon="cog" iconColor="rgba(255,255,255,0.9)" onPress={() => navigation.navigate('Settings')} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messages}
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubbleRow,
                item.role === 'user' ? styles.bubbleRowUser : styles.bubbleRowAI,
              ]}
            >
              <View
                style={[
                  styles.bubble,
                  item.role === 'user' ? styles.bubbleUser : styles.bubbleAI,
                ]}
              >
                <Text
                  style={[
                    styles.bubbleText,
                    item.role === 'user' ? styles.bubbleTextUser : styles.bubbleTextAI,
                  ]}
                  selectable
                >
                  {formatChatText(item.text)}
                </Text>
              </View>
            </View>
          )}
          ListFooterComponent={
            sending ? (
              <View style={[styles.bubbleRow, styles.bubbleRowAI]}>
                <View style={[styles.bubble, styles.bubbleAI, styles.typingBubble]}>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                  <Text style={styles.typingText}>Nag-iisip si Palengke AI...</Text>
                </View>
              </View>
            ) : null
          }
        />

        {/* Quick prompts */}
        <View style={styles.quickWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickRow}
          >
            {QUICK_PROMPTS.map((q) => (
              <TouchableOpacity
                key={q}
                style={styles.quickChip}
                activeOpacity={0.8}
                onPress={() => send(q)}
              >
                <Text style={styles.quickChipText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Itanong kay Palengke AI..."
            placeholderTextColor={COLORS.onSurfaceVariant}
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={800}
          />
          <IconButton
            icon="send-circle"
            size={44}
            iconColor={input.trim() ? COLORS.primary : COLORS.outline}
            disabled={!input.trim() || sending}
            onPress={() => send()}
          />
        </View>
      </KeyboardAvoidingView>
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
    paddingTop: 6,
    paddingBottom: 12,
    paddingHorizontal: 4,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.primaryContainer,
  },
  messages: {
    padding: 14,
    paddingBottom: 8,
  },
  bubbleRow: {
    marginBottom: 10,
    flexDirection: 'row',
  },
  bubbleRowUser: {
    justifyContent: 'flex-end',
  },
  bubbleRowAI: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '86%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleUser: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 5,
  },
  bubbleAI: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceVariant,
    borderBottomLeftRadius: 5,
    elevation: 1,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 22,
  },
  bubbleTextUser: {
    color: '#fff',
  },
  bubbleTextAI: {
    color: COLORS.onSurface,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typingText: {
    marginLeft: 8,
    color: COLORS.onSurfaceVariant,
    fontSize: 13,
  },
  quickWrap: {
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceVariant,
    backgroundColor: COLORS.background,
  },
  quickRow: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  quickChip: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginRight: 8,
  },
  quickChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.onPrimaryContainer,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceVariant,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 110,
    borderRadius: 22,
    backgroundColor: COLORS.surfaceVariant,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'web' ? 11 : 10,
    paddingBottom: Platform.OS === 'web' ? 11 : 10,
    fontSize: 15,
    color: COLORS.onSurface,
  },
  noKeyWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  noKeyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 26,
    alignItems: 'center',
    elevation: 3,
  },
  noKeyEmoji: {
    fontSize: 56,
    marginBottom: 10,
  },
  noKeyTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: COLORS.onSurface,
    textAlign: 'center',
    marginBottom: 10,
  },
  noKeyText: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 10,
  },
  noKeyButton: {
    marginTop: 10,
    borderRadius: 14,
    alignSelf: 'stretch',
  },
});


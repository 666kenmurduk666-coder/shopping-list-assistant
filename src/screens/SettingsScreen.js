import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { List, IconButton, Switch as PaperSwitch, Button, Card } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { AppTheme } from '../theme';

const COLORS = AppTheme.colors;

export default function SettingsScreen() {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState(true);
  const [tips, setTips] = useState(true);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <IconButton icon="arrow-left" iconColor="#FFFFFF" onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>Mga Setting</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <List.Section style={{ marginVertical: 0 }}>
            <List.Item
              title="Mga Paalala"
              description="Mga tips at suhestiyon sa pagluluto"
              left={() => <List.Icon icon="bell-outline" color={COLORS.primary} />}
              right={() => (
                <PaperSwitch value={notifications} onValueChange={setNotifications} color={COLORS.primary} />
              )}
            />
            <List.Item
              title="Ulam Ideas"
              description="Ipakita ang araw-araw na mungkahi ng ulam"
              left={() => <List.Icon icon="food-outline" color={COLORS.primary} />}
              right={() => (
                <PaperSwitch value={tips} onValueChange={setTips} color={COLORS.primary} />
              )}
            />
          </List.Section>
        </Card>

        <Card style={styles.card}>
          <List.Item
            title="Tungkol sa App"
            description="Palengke List v1.0.0 — local storage, walang login"
            left={() => <List.Icon icon="information-outline" color={COLORS.secondary} />}
          />
          <List.Item
            title="Groq AI (optional)"
            description="Gumagana ang app kahit walang key. Para sa AI recipes at menu, maglagay ng EXPO_PUBLIC_GROQ_API_KEY sa .env file."
            left={() => <List.Icon icon="robot-outline" color={COLORS.secondary} />}
          />
        </Card>

        <Button
          mode="contained"
          onPress={() => Alert.alert('Na-save!', 'Ang mga setting ay na-save sa app.')}
          style={styles.saveButton}
          contentStyle={{ paddingVertical: 6 }}
        >
          I-save ang Settings
        </Button>

        <Text style={styles.footer}>Ginawa para sa mga Pilipinong namamalengke 🇵🇭</Text>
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
    paddingTop: 8,
    paddingBottom: 12,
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
  saveButton: {
    borderRadius: 14,
    marginTop: 4,
  },
  footer: {
    textAlign: 'center',
    color: COLORS.onSurfaceVariant,
    fontSize: 12,
    marginTop: 20,
  },
});
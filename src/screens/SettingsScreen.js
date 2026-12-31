import React, { useState } from 'react';
import { View, Text, StyleSheet, Button, Alert } from 'react-native';
import { List, IconButton, Switch as PaperSwitch } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigation.navigate('Login');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.content}>
        <List.Section>
          <List.Item
            title="Notifications"
            description="Receive reminders and suggestions"
            right={() => (
              <PaperSwitch
                value={notifications}
                onValueChange={setNotifications}
                color="primary"
              />
            )}
          />
          <List.Item
            title="Dark Mode"
            description="Dark theme for better night viewing"
            right={() => (
              <PaperSwitch
                value={darkMode}
                onValueChange={setDarkMode}
                color="primary"
              />
            )}
          />
          <List.Item
            title="About"
            description="Version 1.0.0 | Local Storage Mode"
            right={() => (
              <IconButton icon="info" size={24} color="gray" />
            )}
          />
        </List.Section>

        <List.Section>
          <List.Item
            title="Logout"
            description="Clear all data and sign out"
            right={() => (
              <IconButton icon="logout" size={24} color="red" />
            )}
            onPress={handleLogout}
          />
        </List.Section>
      </View>

      <Button
        title="Save Settings"
        mode="contained"
        onPress={() => Alert.alert('Saved!', 'Settings saved locally')}
        style={styles.saveButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  saveButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
});
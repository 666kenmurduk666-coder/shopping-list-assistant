import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Card, TextInput, IconButton, Button, Chip, List } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { getPresyoTrends, getTrendDirection, addPresyoTrend } from '../services/presyoTrends';
import { priceDB } from '../services/priceDB';
import { AppTheme } from '../theme';

const COLORS = AppTheme.light.colors;

export default function PresyoTrendsScreen() {
  const navigation = useNavigation();
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTrends, setFilteredTrends] = useState([]);

  useEffect(() => {
    loadTrends();
  }, []);

  const loadTrends = async () => {
    setLoading(true);
    try {
      const data = await getPresyoTrends();
      setTrends(data);
      setFilteredTrends(data);
    } catch (error) {
      console.error('Error loading presyo trends:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTrends();
  };

  const handleSearchChange = (text) => {
    setSearchQuery(text);
    if (!text.trim()) {
      setFilteredTrends(trends);
      return;
    }
    
    const filtered = trends.filter(trend =>
      trend.itemName.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredTrends(filtered);
  };

  const handleAddTrend = async () => {
    // Show a modal to add a new trend
    // For now, we'll use the priceDB as a mock
    // In a real app, this would open a form
    const itemName = Object.keys(priceDB)[Math.floor(Math.random() * Object.keys(priceDB).length)];
    const price = priceDB[itemName];
    
    await addPresyoTrend({
      itemName,
      price,
      date: new Date().toISOString(),
      source: 'palengke_list'
    });
    
    await loadTrends();
  };

  const renderTrendItem = ({ item }) => {
    const direction = item.trendDirection || 'stable';
    const directionIcon = direction === 'up' ? 'arrow-up' : direction === 'down' ? 'arrow-down' : 'minus';
    const directionColor = direction === 'up' ? COLORS.error : direction === 'down' ? COLORS.secondary : COLORS.outline;
    
    return (
      <Card style={styles.trendCard} key={item.itemName}>
        <View style={styles.trendRow}>
          <View style={styles.trendInfo}>
            <Text style={styles.trendName}>{item.itemName}</Text>
            <Text style={styles.trendPrice}>₱{item.price.toFixed(2)}</Text>
          </View>
          <View style={styles.trendDirection}>
            <Chip
              icon={directionIcon}
              iconColor={directionColor}
              textStyle={styles.directionText}
              labelStyle={styles.directionText}
            >
              {direction === 'up' ? 'Tumataas' : direction === 'down' ? 'Bumababa' : 'Stable'}
            </Chip>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Presyo Trends</Text>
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
        <View style={styles.searchContainer}>
          <TextInput
            mode="outlined"
            dense
            placeholder="Hanapin item..."
            placeholderTextColor={COLORS.onSurfaceVariant}
            value={searchQuery}
            onChangeText={handleSearchChange}
            autoCapitalize="words"
            style={styles.searchInput}
            left={<TextInput.Icon icon="magnify" />}
          />
        </View>

        {loading && !refreshing ? (
          <View style={styles.loading}>
            <ActivityIndicator style={styles.loadingIndicator} color={COLORS.primary} />
            <Text style={styles.loadingText}>Naglo-load ng presyo trends...</Text>
          </View>
        ) : filteredTrends.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={styles.emptyText}>Walang presyo trends pa</Text>
            <Text style={styles.emptySub}>
              Ang mga presyo ay magiging available kapag nagdagdag ka ng items
              at naka-track ang kanilang presyo sa paglipas ng panahon
            </Text>
            <Button
              mode="contained"
              icon="add"
              onPress={handleAddTrend}
              style={styles.demoButton}
            >
              Demo Item
            </Button>
          </View>
        ) : (
          <View style={styles.trendsList}>
            {filteredTrends.map(renderTrendItem)}
          </View>
        )}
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
  scrollContent: {
    paddingBottom: 100,
  },
  searchContainer: {
    margin: 16,
    marginBottom: 8,
  },
  searchInput: {
    backgroundColor: COLORS.surface,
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
  demoButton: {
    marginTop: 12,
    borderRadius: 12,
  },
  trendsList: {
    marginBottom: 20,
  },
  trendCard: {
    marginBottom: 12,
    borderRadius: 16,
    elevation: 1,
  },
  trendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  trendInfo: {
    flex: 1,
  },
  trendName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.onSurface,
  },
  trendPrice: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
  },
  trendDirection: {
    minWidth: 80,
  },
  directionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

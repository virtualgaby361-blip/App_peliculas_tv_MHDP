import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  Image,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, borderRadius } from '../theme';
import { ContentItem } from '../types';
import { getPlaylistData } from '../services/storage';
import { usePlayer } from '../context/PlayerContext';
import { useData } from '../context/DataContext';

export function LiveTVScreen() {
  const { playContent } = usePlayer();
  const { playlist } = useData();
  const { width } = useWindowDimensions();
  const [channels, setChannels] = useState<ContentItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  useEffect(() => {
    if (playlist) {
      const live = [...playlist.live, ...playlist.channels]
        .filter((ch) => ch.url && ch.url !== 'url' && ch.url.length > 10)
        .map((ch, i) => ({
          id: ch.id || `live_${i}`,
          title: ch.name,
          image: ch.logo || '',
          poster: ch.poster || '',
          category: ch.group || 'Otros',
          url: ch.url,
        }));

      setChannels(live);
      const cats = ['Todos', ...new Set(live.map((ch) => ch.category).filter(Boolean))];
      setCategories(cats);
    }
  }, [playlist]);

  const filteredChannels = selectedCategory === 'Todos'
    ? channels
    : channels.filter((ch) => ch.category === selectedCategory);

  // Responsive columns based on actual width
  const numColumns = width > 900 ? 5 : width > 600 ? 4 : width > 400 ? 3 : 2;
  const gap = spacing.md;
  const padding = spacing.lg;
  const cardWidth = (width - padding * 2 - gap * (numColumns - 1)) / numColumns;

  const renderChannel = ({ item, index }: { item: ContentItem; index: number }) => (
    <ChannelCard
      item={item}
      width={cardWidth}
      onPress={() => item.url && playContent(item.url, item.title, 'LiveTV', filteredChannels, index)}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="tv" size={22} color={colors.primary} />
        <Text style={styles.headerTitle}>TV en Vivo</Text>
      </View>

      {categories.length > 1 && (
        <View style={styles.categoriesContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          >
            {categories.map((item) => (
              <Pressable
                key={item}
                style={[
                  styles.categoryChip,
                  selectedCategory === item && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategory(item)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === item && styles.categoryTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {filteredChannels.length > 0 ? (
        <FlatList
          key={numColumns}
          data={filteredChannels}
          numColumns={numColumns}
          keyExtractor={(item) => item.id}
          renderItem={renderChannel}
          contentContainerStyle={[styles.channelsList, { paddingHorizontal: padding }]}
          columnWrapperStyle={{ gap }}
          style={{ marginTop: spacing.sm }}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="tv-outline" size={64} color={colors.textMuted} />
          <Text style={styles.emptyText}>No hay canales en vivo</Text>
          <Text style={styles.emptySubtext}>Agregá una lista M3U en Config</Text>
        </View>
      )}
    </View>
  );
}

const DEFAULT_IMAGE = require('../../assets/MHDP.png');

function ChannelCard({ item, width, onPress }: { item: ContentItem; width: number; onPress: () => void }) {
  const [focused, setFocused] = useState(false);
  const [imageError, setImageError] = useState(false);
  const hasImage = item.image && item.image.length > 10 && !imageError;

  return (
    <Pressable
      style={[
        styles.channelCard,
        { width },
        focused && styles.channelCardFocused,
      ]}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {hasImage ? (
        <Image
          source={{ uri: item.image }}
          style={styles.channelLogo}
          resizeMode="contain"
          onError={() => setImageError(true)}
        />
      ) : (
        <Image source={DEFAULT_IMAGE} style={styles.channelLogoDefault} resizeMode="contain" />
      )}
      <Text style={styles.channelName} numberOfLines={2}>{item.title}</Text>
      <View style={styles.liveIndicator}>
        <View style={styles.liveDot} />
        <Text style={styles.liveText}>LIVE</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  headerTitle: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  categoriesContainer: {
    height: 50,
    marginBottom: spacing.sm,
  },
  categoriesList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    alignItems: 'center',
    height: 50,
  },
  categoryChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: borderRadius.round,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    height: 38,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  categoryTextActive: {
    color: '#ffffff',
  },
  channelsList: {
    gap: spacing.md,
    paddingBottom: 80,
  },
  channelCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: spacing.md,
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  channelCardFocused: {
    borderColor: colors.primary,
    borderWidth: 2,
    transform: [{ scale: 1.05 }],
    shadowOpacity: 0.25,
  },
  channelLogo: {
    width: '100%',
    height: 50,
    marginBottom: spacing.sm,
  },
  channelLogoDefault: {
    width: '115%',
    height: 58,
    alignSelf: 'center',
    marginBottom: spacing.sm,
  },
  channelLogoPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
  },
  channelName: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.red,
  },
  liveText: {
    color: colors.red,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: fontSize.lg,
    fontWeight: '600',
  },
  emptySubtext: {
    color: colors.textMuted,
    fontSize: fontSize.md,
  },
});

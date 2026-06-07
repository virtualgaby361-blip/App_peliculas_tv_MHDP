import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, fontSize, borderRadius } from '../theme';
import { ContentItem } from '../types';
import { getPlaylistData, getFavorites } from '../services/storage';
import { usePlayer } from '../context/PlayerContext';
import { SCREEN_WIDTH, IS_TV } from '../utils/dimensions';

export function FavoritesScreen() {
  const insets = useSafeAreaInsets();
  const { playContent } = usePlayer();
  const [favorites, setFavorites] = useState<ContentItem[]>([]);

  const numColumns = SCREEN_WIDTH > 900 ? 5 : SCREEN_WIDTH > 600 ? 4 : 2;
  const cardWidth = (SCREEN_WIDTH - spacing.lg * (numColumns + 1)) / numColumns;

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    const favIds = await getFavorites();
    const playlist = await getPlaylistData();
    if (playlist && favIds.length > 0) {
      const allItems = [
        ...playlist.movies,
        ...playlist.series,
        ...playlist.live,
      ];
      const favItems: ContentItem[] = allItems
        .filter((ch) => favIds.includes(ch.id))
        .map((ch, i) => ({
          id: ch.id,
          title: ch.name,
          image: ch.logo || '',
          poster: ch.poster || '',
          category: ch.group,
          url: ch.url,
        }));
      setFavorites(favItems);
    }
  };

  const renderItem = ({ item }: { item: ContentItem }) => (
    <TouchableOpacity
      style={[styles.card, { width: cardWidth }]}
      activeOpacity={0.8}
      onPress={() => item.url && playContent(item.url, item.title)}
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={[styles.cardImage, { height: cardWidth * 1.4 }]} />
      ) : (
        <View style={[styles.cardImage, styles.cardImagePlaceholder, { height: cardWidth * 1.4 }]}>
          <Ionicons name="film-outline" size={32} color={colors.textMuted} />
        </View>
      )}
      <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
        <Text style={styles.headerTitle}>Favoritos</Text>
      </View>

      {favorites.length > 0 ? (
        <FlatList
          key={numColumns}
          data={favorites}
          numColumns={numColumns}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="heart-outline" size={64} color={colors.textMuted} />
          <Text style={styles.emptyText}>Tus favoritos aparecerán acá</Text>
          <Text style={styles.emptySubtext}>Agregá contenido a favoritos</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  headerTitle: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  list: {
    paddingHorizontal: spacing.lg,
  },
  row: {
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  card: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  cardImage: {
    width: '100%',
  },
  cardImagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
  },
  cardTitle: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '600',
    padding: spacing.sm,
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

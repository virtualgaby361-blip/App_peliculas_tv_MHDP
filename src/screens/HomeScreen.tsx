import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { colors, spacing, fontSize } from '../theme';
import { HeroBanner, ContentRow } from '../components';
import { ContentItem, M3UPlaylist } from '../types';
import { getPlaylistData } from '../services/storage';
import { usePlayer } from '../context/PlayerContext';
import { useData } from '../context/DataContext';

// Priority keywords for the carousel
const PRIORITY_KEYWORDS = ['estreno', 'new', 'nuevo', 'premier', 'acción', 'accion', 'action', 'drama'];

// Category arrays for classification
const ACTION_KEYWORDS = ['accion', 'acción', 'action', 'guerra', 'combat', 'fight', 'punisher', 'jack ryan'];
const DRAMA_KEYWORDS = ['drama', 'historia', 'life', 'story'];
const POPULAR_KEYWORDS = ['estreno', 'nuevo', 'new', 'premier', 'popular', 'top'];

function classifyMovie(item: ContentItem): string[] {
  const text = `${item.title} ${item.category}`.toLowerCase();
  const tags: string[] = [];
  
  if (ACTION_KEYWORDS.some(k => text.includes(k))) tags.push('Acción');
  if (DRAMA_KEYWORDS.some(k => text.includes(k))) tags.push('Drama');
  if (POPULAR_KEYWORDS.some(k => text.includes(k))) tags.push('Más Vistas');
  
  return tags;
}

function getMoviesContent(playlist: M3UPlaylist): {
  heroItems: ContentItem[];
  rows: { title: string; data: ContentItem[] }[];
} {
  const mapChannel = (ch: any, index: number): ContentItem => ({
    id: ch.id || `item_${index}_${ch.name}`,
    title: ch.name,
    image: ch.logo || '',
    poster: ch.poster || '',
    category: ch.group,
    url: ch.url,
  });

  const movies = playlist.movies
    .filter((m) => {
      if (!m.url || m.url === 'url' || m.url.length < 10 || m.url === 'http://0.0.0') return false;
      const urlLower = m.url.toLowerCase();
      
      // ONLY direct video files OR items with explicit movie group are movies
      const isDirectVideo = (
        urlLower.endsWith('.mp4') ||
        urlLower.endsWith('.mkv') ||
        urlLower.endsWith('.avi') ||
        urlLower.endsWith('.flv') ||
        urlLower.includes('archive.org')
      );

      const groupLower = (m.group || '').toLowerCase();
      const hasMovieGroup = (
        groupLower.includes('pelicul') ||
        groupLower.includes('mis pel') ||
        groupLower.includes('estreno')
      );

      // Streaming sites added as movies via parser
      const isStreamingSite = (
        urlLower.includes('voe.sx') ||
        urlLower.includes('streamtape') ||
        urlLower.includes('doodstream') ||
        urlLower.includes('mixdrop')
      );
      
      return isDirectVideo || hasMovieGroup || isStreamingSite;
    })
    .map(mapChannel);

  // Build category rows
  const actionMovies: ContentItem[] = [];
  const dramaMovies: ContentItem[] = [];
  const popularMovies: ContentItem[] = [];

  movies.forEach((movie) => {
    const tags = classifyMovie(movie);
    if (tags.includes('Acción')) actionMovies.push(movie);
    if (tags.includes('Drama')) dramaMovies.push(movie);
    if (tags.includes('Más Vistas')) popularMovies.push(movie);
  });

  const rows: { title: string; data: ContentItem[] }[] = [];

  // Más Vistas first (priority)
  if (popularMovies.length > 0) {
    rows.push({ title: 'Más Vistas', data: popularMovies });
  }

  // Acción
  if (actionMovies.length > 0) {
    rows.push({ title: 'Acción', data: actionMovies });
  }

  // Drama
  if (dramaMovies.length > 0) {
    rows.push({ title: 'Drama', data: dramaMovies });
  }

  // All movies row (always)
  if (movies.length > 0) {
    rows.push({ title: 'Todas las Películas', data: movies });
  }

  // Hero carousel: prioritize with poster/image and by keywords
  const sorted = [...movies].sort((a, b) => getPriorityScore(b) - getPriorityScore(a));
  const heroItems = sorted.slice(0, 8);

  return { heroItems, rows };
}

function getPriorityScore(item: ContentItem): number {
  const text = `${item.title} ${item.category}`.toLowerCase();
  let score = 0;
  
  if (item.poster && item.poster.length > 10) score += 20;
  if (item.image && item.image.length > 10) score += 10;
  
  PRIORITY_KEYWORDS.forEach((keyword, index) => {
    if (text.includes(keyword)) {
      score += (PRIORITY_KEYWORDS.length - index);
    }
  });

  return score;
}

export function HomeScreen() {
  const { playContent } = usePlayer();
  const { playlist } = useData();
  const { width, height } = useWindowDimensions();
  const [heroItems, setHeroItems] = useState<ContentItem[]>([]);
  const [rows, setRows] = useState<{ title: string; data: ContentItem[] }[]>([]);

  const isLandscape = width > height;
  const isTV = width > 900;

  useEffect(() => {
    if (playlist) {
      const content = getMoviesContent(playlist);
      setHeroItems(content.heroItems);
      setRows(content.rows);
    }
  }, [playlist]);

  const handlePlay = (item: ContentItem) => {
    if (item.url) playContent(item.url, item.title, 'Home');
  };

  // Responsive card sizes
  let cardWidth = 140;
  let cardHeight = 200;

  if (isTV) {
    cardWidth = Math.round((width - 50 - spacing.lg * 7) / 5.5);
    cardHeight = Math.round(cardWidth * 1.35);
  } else if (isLandscape) {
    cardWidth = Math.round((width - spacing.lg * 6) / 4.5);
    cardHeight = Math.round(cardWidth * 1.35);
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <HeroBanner items={heroItems} onPlay={handlePlay} />

        {rows.map((row, i) => (
          <ContentRow
            key={row.title + i}
            title={row.title}
            data={row.data}
            onItemPress={handlePlay}
            cardWidth={cardWidth}
            cardHeight={cardHeight}
          />
        ))}

        {rows.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No hay películas. Agregá listas M3U en Config ⚙️</Text>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    padding: spacing.xxxl,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: 'center',
  },
  bottomSpacer: {
    height: 80,
  },
});

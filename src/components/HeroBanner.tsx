import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, borderRadius } from '../theme';
import { ContentItem } from '../types';

const DEFAULT_IMAGE = require('../../assets/MHDP.png');

interface Props {
  items: ContentItem[];
  onPlay?: (item: ContentItem) => void;
}

export function HeroBanner({ items, onPlay }: Props) {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const bannerHeight = isLandscape ? height * 0.55 : width * 0.5;
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  // Auto-rotate carousel every 6 seconds
  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % items.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 6000);
    return () => clearInterval(interval);
  }, [items.length]);

  if (items.length === 0) return null;

  const renderItem = ({ item }: { item: ContentItem }) => {
    // Use poster for carousel (larger image), fallback to logo
    const posterUrl = item.poster && item.poster.length > 10 ? item.poster : '';
    const logoUrl = item.image && item.image.length > 10 ? item.image : '';
    const imageUrl = posterUrl || logoUrl;
    const hasImage = imageUrl.length > 10;

    return (
      <View style={[styles.slide, { width, height: bannerHeight }]}>
        <ImageBackground
          source={hasImage ? { uri: imageUrl } : DEFAULT_IMAGE}
          style={styles.background}
          resizeMode={hasImage ? 'cover' : 'cover'}
        >
          <LinearGradient
            colors={['transparent', 'rgba(10, 14, 23, 0.7)', '#0a0e17']}
            style={styles.gradient}
          >
            <View style={[styles.content, isLandscape && { maxWidth: '50%' }]}>  
              <View style={styles.badges}>
                {item.category && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.category}</Text>
                  </View>
                )}
              </View>

              <Text style={styles.title} numberOfLines={2}>{item.title}</Text>

              <View style={styles.buttons}>
                <TouchableOpacity style={styles.playButton} onPress={() => onPlay?.(item)}>
                  <Ionicons name="play" size={16} color="#ffffff" />
                  <Text style={styles.playButtonText}>Play Now</Text>
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </View>
    );
  };

  return (
    <View style={[styles.container, { height: bannerHeight }]}>  
      <FlatList
        ref={flatListRef}
        data={items}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
      />
      {/* Dots indicator */}
      {items.length > 1 && (
        <View style={styles.dots}>
          {items.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentIndex && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: spacing.md,
  },
  slide: {
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  background: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.background,
  },
  gradient: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: spacing.xl,
  },
  content: {
    gap: spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  badge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '900',
    fontStyle: 'italic',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  playButtonText: {
    color: '#ffffff',
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  dots: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotActive: {
    backgroundColor: colors.primary,
    width: 20,
  },
});

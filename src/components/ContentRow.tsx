import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { colors, spacing, fontSize } from '../theme';
import { ContentItem } from '../types';
import { ContentCard } from './ContentCard';

interface Props {
  title: string;
  data: ContentItem[];
  onItemPress?: (item: ContentItem) => void;
  onSeeAll?: () => void;
  cardWidth?: number;
  cardHeight?: number;
}

export function ContentRow({
  title,
  data,
  onItemPress,
  onSeeAll,
  cardWidth = 140,
  cardHeight = 200,
}: Props) {
  if (!data || data.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {onSeeAll && (
          <TouchableOpacity onPress={onSeeAll}>
            <Text style={styles.seeAll}>Ver todo</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => `${item.id}_${index}`}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ContentCard
            item={item}
            onPress={() => onItemPress?.(item)}
            width={cardWidth}
            height={cardHeight}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  seeAll: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
});

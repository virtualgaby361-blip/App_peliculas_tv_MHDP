import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, borderRadius } from '../theme';
import { ContentItem } from '../types';
import { IS_TV } from '../utils/dimensions';

const DEFAULT_IMAGE = require('../../assets/MHDP.png');

interface Props {
  item: ContentItem;
  onPress?: () => void;
  width?: number;
  height?: number;
}

export function ContentCard({ item, onPress, width = 140, height = 200 }: Props) {
  const hasImage = item.image && item.image.length > 10;
  const [focused, setFocused] = useState(false);
  const [imageError, setImageError] = useState(false);

  const showDefault = !hasImage || imageError;

  return (
    <Pressable
      style={[
        styles.container,
        { width, height },
        focused && styles.focused,
      ]}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {showDefault ? (
        <Image source={DEFAULT_IMAGE} style={styles.defaultImage} resizeMode="contain" />
      ) : (
        <Image
          source={{ uri: item.image }}
          style={styles.image}
          resizeMode="contain"
          onError={() => setImageError(true)}
        />
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
      </View>
      {focused && (
        <View style={styles.focusOverlay}>
          <Ionicons name="play-circle" size={IS_TV ? 40 : 28} color="#ffffff" />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  focused: {
    borderColor: colors.primary,
    transform: [{ scale: 1.08 }],
    zIndex: 10,
  },
  image: {
    width: '100%',
    height: '78%',
    backgroundColor: colors.surfaceLight,
  },
  defaultImage: {
    width: '115%',
    height: '90%',
    alignSelf: 'center',
    marginTop: -5,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: IS_TV ? fontSize.xs : fontSize.sm,
    fontWeight: '600',
  },
  focusOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '78%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
});

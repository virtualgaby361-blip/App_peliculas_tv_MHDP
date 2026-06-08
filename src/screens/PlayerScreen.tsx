import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  BackHandler,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, borderRadius } from '../theme';
import { usePlayer } from '../context/PlayerContext';
import { StreamPlayer } from '../components/StreamPlayer';

interface Props {
  url: string;
  title: string;
  onClose: () => void;
}

function isYoutubeUrl(url: string): boolean {
  return url.includes('youtube.com') || url.includes('youtu.be');
}

export function PlayerScreen({ url, title, onClose }: Props) {
  const { player, nextChannel, prevChannel } = usePlayer();
  const [showControls, setShowControls] = useState(true);
  const controlsTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasChannelList = player.channelList.length > 1;

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => backHandler.remove();
  }, [onClose]);

  useEffect(() => {
    if (showControls) {
      if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
      controlsTimeout.current = setTimeout(() => setShowControls(false), 5000);
    }
    return () => { if (controlsTimeout.current) clearTimeout(controlsTimeout.current); };
  }, [showControls]);

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      {/* Video player - has its own controls (play/pause/volume/seek) */}
      <StreamPlayer key={url} url={url} />

      {/* Top overlay with back + channel nav */}
      {showControls && (
        <View style={styles.topBar} pointerEvents="box-none">
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="arrow-back" size={22} color="#ffffff" />
            <Text style={styles.closeBtnText}>Volver</Text>
          </Pressable>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {hasChannelList && (
            <Text style={styles.channelCount}>{player.currentIndex + 1}/{player.channelList.length}</Text>
          )}
        </View>
      )}

      {/* Bottom channel buttons */}
      {showControls && hasChannelList && (
        <View style={styles.bottomBar} pointerEvents="box-none">
          <Pressable onPress={() => prevChannel()} style={styles.channelBtn}>
            <Ionicons name="chevron-back" size={20} color="#ffffff" />
            <Text style={styles.channelBtnText}>Ant</Text>
          </Pressable>
          <Pressable onPress={() => nextChannel()} style={styles.channelBtn}>
            <Text style={styles.channelBtnText}>Sig</Text>
            <Ionicons name="chevron-forward" size={20} color="#ffffff" />
          </Pressable>
        </View>
      )}

      {/* Tap center to toggle controls */}
      <Pressable style={styles.tapArea} onPress={() => setShowControls(!showControls)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.6)', gap: spacing.sm,
  },
  closeBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
    borderRadius: borderRadius.md, gap: 4,
  },
  closeBtnText: { color: '#fff', fontSize: fontSize.sm, fontWeight: '600' },
  title: { flex: 1, color: '#fff', fontSize: fontSize.md, fontWeight: '700' },
  channelCount: { color: 'rgba(255,255,255,0.6)', fontSize: fontSize.xs },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10,
    flexDirection: 'row', justifyContent: 'center',
    paddingVertical: spacing.sm, backgroundColor: 'rgba(0,0,0,0.6)', gap: spacing.lg,
  },
  channelBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: borderRadius.md, gap: 4,
  },
  channelBtnText: { color: '#fff', fontSize: fontSize.sm, fontWeight: '700' },
  tapArea: {
    position: 'absolute', top: '35%', left: '25%', width: '50%', height: '30%', zIndex: 5,
  },
});

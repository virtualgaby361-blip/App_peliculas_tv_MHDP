import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  StatusBar,
  BackHandler,
  Platform,
} from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, borderRadius } from '../theme';
import { usePlayer } from '../context/PlayerContext';

interface Props {
  url: string;
  title: string;
  onClose: () => void;
}

export function PlayerScreen({ url, title, onClose }: Props) {
  const { player, nextChannel, prevChannel } = usePlayer();
  const [showControls, setShowControls] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const controlsTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSkipTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasChannelList = player.channelList.length > 1;

  const videoPlayer = useVideoPlayer(url, (p) => {
    p.loop = false;
    p.play();
  });

  // Reset state when URL changes (channel switch)
  useEffect(() => {
    setError(null);
    setLoading(true);
    setShowControls(true);
    if (autoSkipTimeout.current) {
      clearTimeout(autoSkipTimeout.current);
      autoSkipTimeout.current = null;
    }
  }, [url]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => backHandler.remove();
  }, [onClose]);

  useEffect(() => {
    if (!videoPlayer) return;

    const statusSub = videoPlayer.addListener('statusChange', (payload) => {
      if (payload.status === 'readyToPlay') {
        setLoading(false);
        setError(null);
        if (autoSkipTimeout.current) {
          clearTimeout(autoSkipTimeout.current);
          autoSkipTimeout.current = null;
        }
      } else if (payload.status === 'loading') {
        setLoading(true);
      } else if (payload.status === 'error') {
        setLoading(false);
        setError('No se pudo reproducir este canal');
        // Auto-skip to next channel after 4 seconds if has channel list
        if (hasChannelList) {
          autoSkipTimeout.current = setTimeout(() => {
            nextChannel();
          }, 4000);
        }
      }
    });

    const playingSub = videoPlayer.addListener('playingChange', (payload) => {
      setIsPlaying(payload.isPlaying);
    });

    return () => {
      statusSub.remove();
      playingSub.remove();
    };
  }, [videoPlayer, hasChannelList, nextChannel]);

  useEffect(() => {
    if (showControls && isPlaying && !error) {
      if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
      controlsTimeout.current = setTimeout(() => {
        setShowControls(false);
      }, 5000);
    }
    return () => {
      if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    };
  }, [showControls, isPlaying, error]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (autoSkipTimeout.current) clearTimeout(autoSkipTimeout.current);
      if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    };
  }, []);

  const togglePlayPause = () => {
    if (!videoPlayer) return;
    if (isPlaying) videoPlayer.pause();
    else videoPlayer.play();
  };

  const handleClose = () => {
    if (videoPlayer) videoPlayer.pause();
    if (autoSkipTimeout.current) clearTimeout(autoSkipTimeout.current);
    onClose();
  };

  const handleNext = () => {
    if (autoSkipTimeout.current) clearTimeout(autoSkipTimeout.current);
    nextChannel();
  };

  const handlePrev = () => {
    if (autoSkipTimeout.current) clearTimeout(autoSkipTimeout.current);
    prevChannel();
  };

  // WEB: Use native HTML5 video with browser controls
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.webTopBar}>
          <Pressable onPress={handleClose} style={styles.closeBtn}>
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
            <Text style={styles.closeBtnText}>Volver</Text>
          </Pressable>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {hasChannelList && (
            <>
              <Pressable onPress={handlePrev} style={styles.channelNavBtn}>
                <Ionicons name="chevron-back" size={18} color="#ffffff" />
                <Text style={styles.btnText}>Ant</Text>
              </Pressable>
              <Text style={styles.channelCount}>{player.currentIndex + 1}/{player.channelList.length}</Text>
              <Pressable onPress={handleNext} style={styles.channelNavBtn}>
                <Text style={styles.btnText}>Sig</Text>
                <Ionicons name="chevron-forward" size={18} color="#ffffff" />
              </Pressable>
            </>
          )}
        </View>
        {/* @ts-ignore - HTML video element for web */}
        <video
          key={url}
          src={url}
          style={{ flex: 1, width: '100%', height: '100%', backgroundColor: '#000', objectFit: 'contain' } as any}
          autoPlay
          controls
          playsInline
        />
      </View>
    );
  }

  // NATIVE
  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <Pressable style={styles.videoContainer} onPress={() => setShowControls(!showControls)}>
        <VideoView
          player={videoPlayer}
          style={styles.video}
          nativeControls={false}
          contentFit="contain"
        />

        {loading && !error && (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Cargando...</Text>
            {hasChannelList && (
              <Text style={styles.skipHint}>Si no carga, pasará al siguiente automáticamente</Text>
            )}
          </View>
        )}

        {error && (
          <View style={styles.overlay}>
            <Ionicons name="alert-circle" size={48} color={colors.primary} />
            <Text style={styles.errorText}>{error}</Text>
            {hasChannelList && (
              <Text style={styles.skipHint}>Cambiando al siguiente en unos segundos...</Text>
            )}
            <View style={styles.errorButtons}>
              {hasChannelList && (
                <Pressable style={styles.channelNavBtn} onPress={handlePrev}>
                  <Ionicons name="chevron-back" size={20} color="#ffffff" />
                  <Text style={styles.btnText}>Anterior</Text>
                </Pressable>
              )}
              <Pressable style={styles.retryButton} onPress={() => { setError(null); setLoading(true); videoPlayer?.play(); }}>
                <Text style={styles.btnText}>Reintentar</Text>
              </Pressable>
              {hasChannelList && (
                <Pressable style={styles.channelNavBtn} onPress={handleNext}>
                  <Text style={styles.btnText}>Siguiente</Text>
                  <Ionicons name="chevron-forward" size={20} color="#ffffff" />
                </Pressable>
              )}
            </View>
            <Pressable style={styles.backButton} onPress={handleClose}>
              <Ionicons name="arrow-back" size={20} color="#ffffff" />
              <Text style={styles.btnTextSec}>Volver</Text>
            </Pressable>
          </View>
        )}

        {showControls && !error && !loading && (
          <View style={styles.controlsOverlay}>
            {/* Top */}
            <View style={styles.topBar}>
              <Pressable onPress={handleClose} style={styles.closeBtn}>
                <Ionicons name="arrow-back" size={24} color="#ffffff" />
                <Text style={styles.closeBtnText}>Volver</Text>
              </Pressable>
              <Text style={styles.title} numberOfLines={1}>{title}</Text>
              {hasChannelList && (
                <Text style={styles.channelCount}>
                  {player.currentIndex + 1}/{player.channelList.length}
                </Text>
              )}
            </View>

            {/* Center */}
            <View style={styles.centerControls}>
              {hasChannelList && (
                <Pressable onPress={handlePrev} style={styles.channelBtn}>
                  <Ionicons name="chevron-up" size={28} color="#ffffff" />
                  <Text style={styles.channelBtnText}>CH-</Text>
                </Pressable>
              )}

              <View style={styles.playControls}>
                <Pressable onPress={() => videoPlayer?.seekBy(-10)} style={styles.seekBtn}>
                  <Ionicons name="play-back" size={28} color="#ffffff" />
                </Pressable>
                <Pressable onPress={togglePlayPause} style={styles.playPauseBtn}>
                  <Ionicons name={isPlaying ? 'pause' : 'play'} size={32} color="#ffffff" />
                </Pressable>
                <Pressable onPress={() => videoPlayer?.seekBy(10)} style={styles.seekBtn}>
                  <Ionicons name="play-forward" size={28} color="#ffffff" />
                </Pressable>
              </View>

              {hasChannelList && (
                <Pressable onPress={handleNext} style={styles.channelBtn}>
                  <Ionicons name="chevron-down" size={28} color="#ffffff" />
                  <Text style={styles.channelBtnText}>CH+</Text>
                </Pressable>
              )}
            </View>

            {/* Bottom */}
            <View style={styles.bottomBar}>
              <Text style={styles.hint}>
                {hasChannelList ? '⬆⬇ Cambiar canal | ⬅ Volver' : '⬅ Back para volver'}
              </Text>
            </View>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  webTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 26, 42, 0.95)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  videoContainer: {
    flex: 1,
  },
  video: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    gap: spacing.md,
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: fontSize.lg,
    marginTop: spacing.sm,
  },
  skipHint: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: fontSize.sm,
    marginTop: spacing.sm,
  },
  errorText: {
    color: '#ffffff',
    fontSize: fontSize.lg,
    textAlign: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  errorButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
    alignItems: 'center',
  },
  channelNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  btnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: fontSize.md,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  btnTextSec: {
    color: '#ffffff',
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  closeBtnText: {
    color: '#ffffff',
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  title: {
    flex: 1,
    color: '#ffffff',
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  channelCount: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: fontSize.sm,
  },
  centerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  playControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 30,
  },
  seekBtn: {
    padding: spacing.md,
  },
  playPauseBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 2,
  },
  channelBtn: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: 2,
  },
  channelBtnText: {
    color: '#ffffff',
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  bottomBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    alignItems: 'center',
  },
  hint: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: fontSize.sm,
  },
});

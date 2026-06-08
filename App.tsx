import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Pressable } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { PlayerProvider, usePlayer } from './src/context/PlayerContext';
import { DataProvider } from './src/context/DataContext';
import { PlayerScreen } from './src/screens/PlayerScreen';
import { getM3UConfigs, savePlaylistData } from './src/services/storage';
import { fetchM3UPlaylist } from './src/services/m3uParser';
import { M3UPlaylist } from './src/types';
import { colors, fontSize, spacing, borderRadius } from './src/theme';

function AppContent() {
  const { player, closePlayer } = usePlayer();

  if (player.isVisible) {
    return (
      <View style={styles.flex}>
        <PlayerScreen url={player.url} title={player.title} onClose={closePlayer} />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <AppNavigator />
    </View>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('Iniciando...');
  const [error, setError] = useState<string | null>(null);
  const [initialData, setInitialData] = useState<M3UPlaylist | null>(null);

  useEffect(() => {
    loadAllPlaylists();
  }, []);

  const loadAllPlaylists = async () => {
    try {
      setError(null);
      setStatus('Obteniendo configuración...');
      const configs = await getM3UConfigs();

      if (configs.length === 0) {
        setReady(true);
        return;
      }

      // Try to use cached data first
      const { getPlaylistData } = require('./src/services/storage');
      const cached = await getPlaylistData();
      if (cached && (cached.movies.length > 0 || cached.live.length > 0 || cached.channels.length > 0)) {
        // Has cached data - use it and update in background
        setInitialData(cached);
        setReady(true);
        // Try to update silently in background
        updateInBackground(configs);
        return;
      }

      // No cache - must download
      const combined: M3UPlaylist = { channels: [], movies: [], series: [], live: [] };
      let anySuccess = false;
      let lastError = '';

      for (const config of configs) {
        try {
          setStatus(`Descargando: ${config.name}...`);
          const playlist = await fetchM3UPlaylist(config.url);
          combined.channels.push(...playlist.channels);
          combined.movies.push(...playlist.movies);
          combined.series.push(...playlist.series);
          combined.live.push(...playlist.live);
          anySuccess = true;
        } catch (err: any) {
          lastError = err.message || 'Error desconocido';
        }
      }

      if (anySuccess) {
        await savePlaylistData(combined);
        setInitialData(combined);
      } else {
        setError(`No se pudo descargar:\n${lastError}\n\nVerificá la conexión a internet.`);
        return;
      }
    } catch (err: any) {
      setError(`Error: ${err.message}`);
      return;
    }
    setReady(true);
  };

  const updateInBackground = async (configs: any[]) => {
    try {
      const combined: M3UPlaylist = { channels: [], movies: [], series: [], live: [] };
      for (const config of configs) {
        try {
          const playlist = await fetchM3UPlaylist(config.url);
          combined.channels.push(...playlist.channels);
          combined.movies.push(...playlist.movies);
          combined.series.push(...playlist.series);
          combined.live.push(...playlist.live);
        } catch (err) {}
      }
      if (combined.movies.length > 0 || combined.live.length > 0 || combined.channels.length > 0) {
        await savePlaylistData(combined);
        setInitialData(combined);
      }
    } catch (err) {}
  };

  if (error) {
    return (
      <View style={[styles.flex, styles.center]}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryBtn} onPress={() => { setError(null); setStatus('Reintentando...'); loadAllPlaylists(); }}>
          <Text style={styles.retryText}>Reintentar</Text>
        </Pressable>
        <Pressable style={styles.skipBtn} onPress={() => setReady(true)}>
          <Text style={styles.skipText}>Continuar sin datos</Text>
        </Pressable>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={[styles.flex, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>{status}</Text>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <SafeAreaProvider>
        <DataProvider initialData={initialData}>
          <PlayerProvider>
            <AppContent />
          </PlayerProvider>
        </DataProvider>
      </SafeAreaProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: fontSize.lg,
    marginTop: spacing.lg,
  },
  errorIcon: { fontSize: 48, marginBottom: spacing.lg },
  errorText: {
    color: '#ffffff',
    fontSize: fontSize.lg,
    textAlign: 'center',
    paddingHorizontal: spacing.xxxl,
    marginBottom: spacing.xl,
    lineHeight: 24,
  },
  retryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  retryText: { color: '#ffffff', fontSize: fontSize.lg, fontWeight: '700' },
  skipBtn: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  skipText: { color: colors.textSecondary, fontSize: fontSize.md },
});

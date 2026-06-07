import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, fontSize, borderRadius } from '../theme';
import { M3UConfig } from '../types';
import { useData } from '../context/DataContext';
import {
  saveM3UConfigs,
  getM3UConfigs,
  mergePlaylistData,
  clearPlaylistData,
} from '../services/storage';
import { fetchM3UPlaylist } from '../services/m3uParser';

export function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { refreshData } = useData();
  const [configs, setConfigs] = useState<M3UConfig[]>([]);
  const [newUrl, setNewUrl] = useState('');
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingIndex, setLoadingIndex] = useState<number | null>(null);

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    const saved = await getM3UConfigs();
    setConfigs(saved);
  };

  const addPlaylist = async () => {
    if (!newUrl.trim()) {
      Alert.alert('Error', 'Ingresá una URL M3U válida');
      return;
    }

    const name = newName.trim() || `Playlist ${configs.length + 1}`;
    const newConfig: M3UConfig = {
      url: newUrl.trim(),
      name,
    };

    const updated = [...configs, newConfig];
    setConfigs(updated);
    await saveM3UConfigs(updated);
    setNewUrl('');
    setNewName('');

    // Auto-load the new playlist
    await loadPlaylist(updated.length - 1, updated);
  };

  const loadPlaylist = async (index: number, currentConfigs?: M3UConfig[]) => {
    const cfgs = currentConfigs || configs;
    const config = cfgs[index];
    if (!config) return;

    setLoading(true);
    setLoadingIndex(index);

    try {
      const playlist = await fetchM3UPlaylist(config.url);
      const merged = await mergePlaylistData(playlist);

      const updatedConfigs = [...cfgs];
      updatedConfigs[index] = {
        ...config,
        lastUpdated: new Date().toLocaleString(),
      };
      setConfigs(updatedConfigs);
      await saveM3UConfigs(updatedConfigs);

      const totalItems =
        merged.movies.length +
        merged.series.length +
        merged.live.length +
        merged.channels.length;

      Alert.alert(
        '✅ Listo',
        `Se cargaron los datos:\n• ${merged.movies.length} Películas\n• ${merged.series.length} Series\n• ${merged.live.length} Canales en Vivo\n• ${merged.channels.length} Otros\n\nTotal: ${totalItems} items`
      );

      // Refresh all screens with new data
      await refreshData();
    } catch (error: any) {
      Alert.alert(
        'Error',
        `No se pudo cargar la playlist: ${error.message || 'Error desconocido'}`
      );
    } finally {
      setLoading(false);
      setLoadingIndex(null);
    }
  };

  const loadAllPlaylists = async () => {
    setLoading(true);
    await clearPlaylistData();

    for (let i = 0; i < configs.length; i++) {
      await loadPlaylist(i, configs);
    }

    setLoading(false);
    Alert.alert('✅ Listo', 'Todas las playlists se recargaron');
    await refreshData();
  };

  const removePlaylist = (index: number) => {
    Alert.alert('Eliminar Playlist', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const updated = configs.filter((_, i) => i !== index);
          setConfigs(updated);
          await saveM3UConfigs(updated);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
        <Ionicons name="settings" size={24} color={colors.primary} />
        <Text style={styles.headerTitle}>Configuración</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* M3U Configuration Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="list" size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Listas M3U</Text>
          </View>
          <Text style={styles.sectionDesc}>
            Agregá tus URLs de playlists M3U/M3U8 para cargar películas, series y canales en vivo. Las tapas, descripciones y datos se extraen automáticamente de la lista.
          </Text>

          {/* Add new playlist */}
          <View style={styles.inputGroup}>
            <TextInput
              style={styles.input}
              placeholder="Nombre de la playlist (opcional)"
              placeholderTextColor={colors.textMuted}
              value={newName}
              onChangeText={setNewName}
            />
            <TextInput
              style={styles.input}
              placeholder="URL M3U (http://... o https://...)"
              placeholderTextColor={colors.textMuted}
              value={newUrl}
              onChangeText={setNewUrl}
              autoCapitalize="none"
              keyboardType="url"
            />
            <TouchableOpacity
              style={[styles.addButton, !newUrl.trim() && styles.addButtonDisabled]}
              onPress={addPlaylist}
              disabled={!newUrl.trim() || loading}
            >
              <Ionicons name="add-circle" size={20} color="#000" />
              <Text style={styles.addButtonText}>Agregar Playlist</Text>
            </TouchableOpacity>
          </View>

          {/* Saved playlists */}
          {configs.length > 0 && (
            <View style={styles.playlistList}>
              <Text style={styles.listLabel}>Playlists guardadas:</Text>
              {configs.map((config, index) => (
                <View key={index} style={styles.playlistItem}>
                  <View style={styles.playlistInfo}>
                    <Text style={styles.playlistName}>{config.name}</Text>
                    <Text style={styles.playlistUrl} numberOfLines={1}>
                      {config.url}
                    </Text>
                    {config.lastUpdated && (
                      <Text style={styles.playlistDate}>
                        Última carga: {config.lastUpdated}
                      </Text>
                    )}
                  </View>
                  <View style={styles.playlistActions}>
                    <TouchableOpacity
                      onPress={() => loadPlaylist(index)}
                      disabled={loading}
                      style={styles.actionButton}
                    >
                      {loadingIndex === index ? (
                        <ActivityIndicator size="small" color={colors.primary} />
                      ) : (
                        <Ionicons name="refresh" size={20} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => removePlaylist(index)}
                      style={styles.actionButton}
                    >
                      <Ionicons name="trash-outline" size={20} color={colors.red} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              {/* Reload all button */}
              <TouchableOpacity
                style={[styles.reloadAllButton, loading && styles.addButtonDisabled]}
                onPress={loadAllPlaylists}
                disabled={loading}
              >
                <Ionicons name="sync" size={18} color={colors.text} />
                <Text style={styles.reloadAllText}>Recargar todas las playlists</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* App Info */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="information-circle" size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Acerca de</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App</Text>
            <Text style={styles.infoValue}>CineStream</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Versión</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Expo SDK</Text>
            <Text style={styles.infoValue}>54</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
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
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  headerTitle: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  sectionDesc: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  inputGroup: {
    gap: spacing.md,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.text,
    fontSize: fontSize.md,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  addButtonDisabled: {
    opacity: 0.5,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  playlistList: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  listLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  playlistInfo: {
    flex: 1,
    gap: 2,
  },
  playlistName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  playlistUrl: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  playlistDate: {
    color: colors.primary,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  playlistActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    padding: spacing.sm,
  },
  reloadAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceLight,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  reloadAllText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  infoValue: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
});

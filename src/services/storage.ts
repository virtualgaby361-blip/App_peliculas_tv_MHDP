import AsyncStorage from '@react-native-async-storage/async-storage';
import { M3UConfig, M3UPlaylist } from '../types';

// Default playlists bundled with the app
const DEFAULT_PLAYLISTS: M3UConfig[] = [
  {
    name: 'Argentina TDA',
    url: 'https://raw.githubusercontent.com/virtualgaby361-blip/iptvArgentinaTDA/refs/heads/main/argenlist1.m3u',
    lastUpdated: undefined,
  },
];

const KEYS = {
  M3U_CONFIGS: '@cinestream_m3u_configs',
  PLAYLIST_DATA: '@cinestream_playlist_data',
  FAVORITES: '@cinestream_favorites',
  INITIALIZED: '@cinestream_initialized',
};

async function safeGet(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch (error) {
    console.warn('Storage get error:', error);
    return null;
  }
}

async function safeSet(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (error) {
    console.warn('Storage set error:', error);
  }
}

/**
 * Gets saved configs, or initializes with defaults on first run
 */
export async function getM3UConfigs(): Promise<M3UConfig[]> {
  const data = await safeGet(KEYS.M3U_CONFIGS);
  if (data) {
    return JSON.parse(data);
  }
  // First run: use defaults
  await saveM3UConfigs(DEFAULT_PLAYLISTS);
  return DEFAULT_PLAYLISTS;
}

export async function saveM3UConfigs(configs: M3UConfig[]): Promise<void> {
  await safeSet(KEYS.M3U_CONFIGS, JSON.stringify(configs));
}

export async function savePlaylistData(playlist: M3UPlaylist): Promise<void> {
  await safeSet(KEYS.PLAYLIST_DATA, JSON.stringify(playlist));
}

export async function getPlaylistData(): Promise<M3UPlaylist | null> {
  const data = await safeGet(KEYS.PLAYLIST_DATA);
  return data ? JSON.parse(data) : null;
}

/**
 * Merges new playlist data with existing cached data
 */
export async function mergePlaylistData(newData: M3UPlaylist): Promise<M3UPlaylist> {
  const existing = await getPlaylistData();
  if (!existing) {
    await savePlaylistData(newData);
    return newData;
  }

  // Merge without duplicates (by URL)
  const mergeArrays = (a: any[], b: any[]) => {
    const urls = new Set(a.map((item) => item.url));
    const unique = b.filter((item) => !urls.has(item.url));
    return [...a, ...unique];
  };

  const merged: M3UPlaylist = {
    channels: mergeArrays(existing.channels, newData.channels),
    movies: mergeArrays(existing.movies, newData.movies),
    series: mergeArrays(existing.series, newData.series),
    live: mergeArrays(existing.live, newData.live),
  };

  await savePlaylistData(merged);
  return merged;
}

export async function saveFavorites(ids: string[]): Promise<void> {
  await safeSet(KEYS.FAVORITES, JSON.stringify(ids));
}

export async function getFavorites(): Promise<string[]> {
  const data = await safeGet(KEYS.FAVORITES);
  return data ? JSON.parse(data) : [];
}

export async function clearPlaylistData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS.PLAYLIST_DATA);
  } catch (error) {
    console.warn('Storage clear error:', error);
  }
}

export async function isFirstRun(): Promise<boolean> {
  const data = await safeGet(KEYS.INITIALIZED);
  return data === null;
}

export async function markInitialized(): Promise<void> {
  await safeSet(KEYS.INITIALIZED, 'true');
}

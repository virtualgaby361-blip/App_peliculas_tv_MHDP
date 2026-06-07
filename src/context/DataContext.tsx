import React, { createContext, useContext, useState, useCallback } from 'react';
import { M3UPlaylist } from '../types';
import { getPlaylistData, savePlaylistData, getM3UConfigs } from '../services/storage';
import { fetchM3UPlaylist } from '../services/m3uParser';

interface DataContextType {
  playlist: M3UPlaylist | null;
  loading: boolean;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType>({
  playlist: null,
  loading: false,
  refreshData: async () => {},
});

export function DataProvider({ children, initialData }: { children: React.ReactNode; initialData: M3UPlaylist | null }) {
  const [playlist, setPlaylist] = useState<M3UPlaylist | null>(initialData);
  const [loading, setLoading] = useState(false);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const configs = await getM3UConfigs();
      const combined: M3UPlaylist = { channels: [], movies: [], series: [], live: [] };

      for (const config of configs) {
        try {
          const pl = await fetchM3UPlaylist(config.url);
          combined.channels.push(...pl.channels);
          combined.movies.push(...pl.movies);
          combined.series.push(...pl.series);
          combined.live.push(...pl.live);
        } catch (err) {
          console.warn(`Error loading ${config.name}:`, err);
        }
      }

      await savePlaylistData(combined);
      setPlaylist(combined);
    } catch (err) {
      console.warn('Error refreshing data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <DataContext.Provider value={{ playlist, loading, refreshData }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}

import React, { createContext, useContext, useState } from 'react';
import { ContentItem } from '../types';

interface PlayerState {
  isVisible: boolean;
  url: string;
  title: string;
  returnTab: string;
  channelList: ContentItem[];
  currentIndex: number;
}

interface PlayerContextType {
  player: PlayerState;
  playContent: (url: string, title: string, fromTab?: string, list?: ContentItem[], index?: number) => void;
  closePlayer: () => void;
  nextChannel: () => void;
  prevChannel: () => void;
}

const PlayerContext = createContext<PlayerContextType>({
  player: { isVisible: false, url: '', title: '', returnTab: 'Home', channelList: [], currentIndex: 0 },
  playContent: () => {},
  closePlayer: () => {},
  nextChannel: () => {},
  prevChannel: () => {},
});

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [player, setPlayer] = useState<PlayerState>({
    isVisible: false,
    url: '',
    title: '',
    returnTab: 'Home',
    channelList: [],
    currentIndex: 0,
  });

  const playContent = (url: string, title: string, fromTab?: string, list?: ContentItem[], index?: number) => {
    if (!url || url === 'url' || url.length < 10) return;
    setPlayer({
      isVisible: true,
      url,
      title,
      returnTab: fromTab || 'Home',
      channelList: list || [],
      currentIndex: index ?? 0,
    });
  };

  const closePlayer = () => {
    setPlayer((prev) => ({ ...prev, isVisible: false, url: '', title: '' }));
  };

  const nextChannel = () => {
    setPlayer((prev) => {
      if (prev.channelList.length === 0) return prev;
      const nextIdx = (prev.currentIndex + 1) % prev.channelList.length;
      const next = prev.channelList[nextIdx];
      if (!next?.url) return prev;
      return { ...prev, url: next.url, title: next.title, currentIndex: nextIdx };
    });
  };

  const prevChannel = () => {
    setPlayer((prev) => {
      if (prev.channelList.length === 0) return prev;
      const prevIdx = (prev.currentIndex - 1 + prev.channelList.length) % prev.channelList.length;
      const prevItem = prev.channelList[prevIdx];
      if (!prevItem?.url) return prev;
      return { ...prev, url: prevItem.url, title: prevItem.title, currentIndex: prevIdx };
    });
  };

  return (
    <PlayerContext.Provider value={{ player, playContent, closePlayer, nextChannel, prevChannel }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}

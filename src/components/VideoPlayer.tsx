import React from 'react';
import { Platform, StyleSheet } from 'react-native';

interface Props {
  url: string;
  style?: any;
}

export function VideoPlayer({ url, style }: Props) {
  if (Platform.OS === 'web') {
    return (
      <video
        src={url}
        style={{ width: '100%', height: '100%', backgroundColor: '#000', objectFit: 'contain', ...style }}
        autoPlay
        controls
        playsInline
      />
    );
  }

  // Native: use expo-video
  const { useVideoPlayer, VideoView } = require('expo-video');
  const player = useVideoPlayer(url, (p: any) => {
    p.loop = false;
    p.play();
  });

  return (
    <VideoView
      player={player}
      style={[styles.video, style]}
      nativeControls={false}
      contentFit="contain"
    />
  );
}

const styles = StyleSheet.create({
  video: {
    ...StyleSheet.absoluteFillObject,
  },
});

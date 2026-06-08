import { M3UChannel, M3UPlaylist } from '../types';
import { Platform } from 'react-native';

function isValidUrl(url: string): boolean {
  if (!url || url.length < 10) return false;
  if (url === 'url' || url === 'http://0.0.0') return false;
  if (!url.startsWith('http://') && !url.startsWith('https://')) return false;
  return true;
}

function isPaidOrRestricted(name: string, url: string): boolean {
  const lower = `${name} ${url}`.toLowerCase();
  return (
    lower.includes('premium') ||
    lower.includes('pay per view') ||
    lower.includes('ppv') ||
    lower.includes('subscription') ||
    lower.includes('suscripcion') ||
    lower.includes('de pago')
  );
}

export function parseM3U(content: string): M3UPlaylist {
  const lines = content.split('\n');
  const channels: M3UChannel[] = [];
  const movies: M3UChannel[] = [];
  const series: M3UChannel[] = [];
  const live: M3UChannel[] = [];

  let currentChannel: Partial<M3UChannel> = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.startsWith('#EXTINF:')) {
      const nameMatch = line.match(/,(.+)$/);
      const logoMatch = line.match(/tvg-logo="([^"]*)"/);
      const posterMatch = line.match(/tvg-poster="([^"]*)"/);
      const groupMatch = line.match(/group-title="([^"]*)"/);
      const idMatch = line.match(/tvg-id="([^"]*)"/);

      const logo = logoMatch?.[1] || '';
      const poster = posterMatch?.[1] || '';
      const validLogo = logo && logo !== 'url tapa' && logo.startsWith('http') ? logo : '';
      const validPoster = poster && poster.startsWith('http') ? poster : '';

      currentChannel = {
        id: `ch_${i}`,
        name: nameMatch?.[1]?.trim() || 'Unknown',
        logo: validLogo,
        poster: validPoster,
        group: groupMatch?.[1] || '',
      };
    } else if (line.startsWith('#EXTVLCOPT:') && currentChannel.name) {
      // Parse #EXTVLCOPT:tvg-poster="url"
      const vlcPosterMatch = line.match(/tvg-poster="([^"]*)"/);
      if (vlcPosterMatch && vlcPosterMatch[1] && vlcPosterMatch[1].startsWith('http')) {
        currentChannel.poster = vlcPosterMatch[1];
      }
    } else if (line && !line.startsWith('#') && currentChannel.name) {
      // Skip invalid/placeholder URLs
      if (!isValidUrl(line)) {
        currentChannel = {};
        continue;
      }

      // Skip section headers (names starting with === or ---)
      if (currentChannel.name.startsWith('===') || currentChannel.name.startsWith('---')) {
        currentChannel = {};
        continue;
      }

      // Skip paid/restricted content
      if (isPaidOrRestricted(currentChannel.name, line)) {
        currentChannel = {};
        continue;
      }

      const channel: M3UChannel = {
        id: `ch_${i}_${Math.random().toString(36).slice(2, 8)}`,
        name: currentChannel.name,
        logo: currentChannel.logo || '',
        poster: currentChannel.poster || '',
        group: currentChannel.group || '',
        url: line,
      };

      const groupLower = channel.group.toLowerCase();
      const urlLower = channel.url.toLowerCase();

      // FIRST: classify by URL type (most reliable)
      const isStreamUrl = urlLower.includes('.m3u8') || urlLower.includes('/live/') || urlLower.includes('/hls/');
      const isVideoFile = urlLower.includes('.mp4') || urlLower.includes('.mkv') || urlLower.includes('.avi') || urlLower.includes('.flv');

      // SECOND: classify by group-title if present (group overrides URL detection)
      if (groupLower && (
        groupLower.includes('pelicul') ||
        groupLower.includes('movie') ||
        groupLower.includes('film') ||
        groupLower.includes('vod') ||
        groupLower.includes('mis pel') ||
        groupLower.includes('animacion')
      )) {
        movies.push(channel);
      } else if (groupLower && (
        groupLower.includes('estreno')
      )) {
        movies.push(channel);
      } else if (groupLower && (
        groupLower.includes('serie') ||
        groupLower.includes('show') ||
        groupLower.includes('episod') ||
        groupLower.includes('temporada')
      )) {
        series.push(channel);
      } else if (groupLower && (
        groupLower.includes('canal') ||
        groupLower.includes('channel') ||
        groupLower.includes('live') ||
        groupLower.includes('tv') ||
        groupLower.includes('tda') ||
        groupLower.includes('noticias') ||
        groupLower.includes('deporte') ||
        groupLower.includes('variedades') ||
        groupLower.includes('infantil') ||
        groupLower.includes('cine')
      )) {
        live.push(channel);
      } else if (groupLower && (
        groupLower.includes('acción') ||
        groupLower.includes('accion') ||
        groupLower.includes('terror') ||
        groupLower.includes('comedia') ||
        groupLower.includes('drama') ||
        groupLower.includes('ciencia')
      )) {
        movies.push(channel);
      } else if (isStreamUrl) {
        // No group but HLS stream = live TV
        live.push(channel);
      } else if (isVideoFile && urlLower.includes('archive.org')) {
        // archive.org mp4 = movie
        movies.push(channel);
      } else if (isVideoFile) {
        // Other mp4 without group = probably live channel streaming as mp4
        live.push(channel);
        movies.push(channel);
      } else {
        channels.push(channel);
      }

      currentChannel = {};
    }
  }

  return { channels, movies, series, live };
}

export async function fetchM3UPlaylist(url: string): Promise<M3UPlaylist> {
  try {
    // If it's a YouTube URL, create a single-channel playlist
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      return {
        channels: [], movies: [], series: [],
        live: [{
          id: `yt_${Date.now()}`, name: 'YouTube Channel',
          logo: 'https://www.youtube.com/s/desktop/f506bd45/img/favicon_144x144.png',
          poster: '', group: 'YouTube', url: url,
        }],
      };
    }

    // If it's a direct video/streaming site URL (not an m3u file)
    const lowerUrl = url.toLowerCase();
    const isStreamingSite = (
      lowerUrl.includes('voe.sx') || lowerUrl.includes('streamtape') ||
      lowerUrl.includes('doodstream') || lowerUrl.includes('mixdrop') ||
      lowerUrl.includes('fembed') || lowerUrl.includes('upstream')
    );
    const looksLikeM3U = lowerUrl.endsWith('.m3u') || lowerUrl.endsWith('.m3u8') || lowerUrl.includes('.m3u');

    if (isStreamingSite && !looksLikeM3U) {
      const pathParts = url.split('/').filter(Boolean);
      const name = decodeURIComponent(pathParts[pathParts.length - 1] || 'Video');
      return {
        channels: [], series: [], live: [],
        movies: [{
          id: `vid_${Date.now()}`, name: name, logo: '', poster: '',
          group: 'Mis Peliculas', url: url,
        }],
      };
    }

    let fetchUrl = url;
    if (Platform.OS !== 'web') {
      const separator = url.includes('?') ? '&' : '?';
      fetchUrl = `${url}${separator}_nocache=${Date.now()}`;
    }

    const response = await fetch(fetchUrl);
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }
    const content = await response.text();

    // Check if response is actually M3U content
    if (!content.trim().startsWith('#EXTM3U') && !content.trim().startsWith('#EXTINF')) {
      // Not an M3U file - treat as direct video link
      const pathParts = url.split('/').filter(Boolean);
      const name = decodeURIComponent(pathParts[pathParts.length - 1] || 'Video');
      return {
        channels: [], series: [], live: [],
        movies: [{
          id: `vid_${Date.now()}`, name: name, logo: '', poster: '',
          group: 'Mis Peliculas', url: url,
        }],
      };
    }

    return parseM3U(content);
  } catch (error) {
    console.error('Error fetching M3U:', error);
    throw error;
  }
}

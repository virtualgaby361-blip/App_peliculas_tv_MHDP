import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';

interface Props {
  url: string;
  style?: any;
}

function isHlsStream(url: string): boolean {
  return url.toLowerCase().includes('.m3u8');
}

function isDirectVideo(url: string): boolean {
  const lower = url.toLowerCase();
  return lower.endsWith('.mp4') || lower.endsWith('.mkv') || lower.endsWith('.avi') || lower.endsWith('.flv') || lower.includes('archive.org');
}

/**
 * Universal stream player:
 * - HLS .m3u8 → hls.js in WebView
 * - Direct MP4 → HTML5 video in WebView
 * - Everything else (YouTube, voe.sx, etc) → Full WebView like Chrome
 */
export function StreamPlayer({ url, style }: Props) {

  if (isHlsStream(url)) {
    if (Platform.OS === 'web') {
      const hlsHtml = `data:text/html,` + encodeURIComponent(`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{margin:0;padding:0}body{background:#000;overflow:hidden}video{width:100vw;height:100vh;object-fit:contain}</style></head><body><video id="v" autoplay controls></video><script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script><script>var v=document.getElementById('v'),u='${url.replace(/'/g, "\\'")}';if(Hls.isSupported()){var h=new Hls();h.loadSource(u);h.attachMedia(v);h.on(Hls.Events.MANIFEST_PARSED,function(){v.play()})}else{v.src=u;v.play()}</script></body></html>`);
      return (
        <View style={[styles.player, style]}>
          <iframe
            src={hlsHtml}
            style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#000' } as any}
            allow="autoplay"
          />
        </View>
      );
    }

    const hlsHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
        <style>
          * { margin: 0; padding: 0; }
          body { background: #000; overflow: hidden; }
          video { width: 100vw; height: 100vh; object-fit: contain; background: #000; }
        </style>
      </head>
      <body>
        <video id="video" autoplay playsinline controls></video>
        <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
        <script>
          var video = document.getElementById('video');
          video.volume = 1.0;
          video.muted = false;
          var url = '${url.replace(/'/g, "\\'")}';
          if (Hls.isSupported()) {
            var hls = new Hls({ enableWorker: true, lowLatencyMode: true });
            hls.loadSource(url);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, function() { video.play(); });
            hls.on(Hls.Events.ERROR, function(event, data) {
              if (data.fatal) {
                video.src = url;
                video.play();
              }
            });
          } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = url;
            video.play();
          } else {
            video.src = url;
            video.play();
          }
        </script>
      </body>
      </html>
    `;

    return (
      <WebView
        source={{ html: hlsHtml }}
        style={[styles.player, style]}
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mixedContentMode="compatibility"
      />
    );
  }

  if (isDirectVideo(url)) {
    if (Platform.OS === 'web') {
      return (
        <View style={[styles.player, style]}>
          <video
            src={url}
            autoPlay
            controls
            playsInline
            style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#000' } as any}
          />
        </View>
      );
    }

    const videoHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
        <style>
          * { margin: 0; padding: 0; }
          body { background: #000; overflow: hidden; }
          video { width: 100vw; height: 100vh; object-fit: contain; background: #000; }
        </style>
      </head>
      <body>
        <video src="${url}" autoplay playsinline controls style="volume:1"></video>
      <script>document.querySelector('video').volume=1;document.querySelector('video').muted=false;</script>
      </body>
      </html>
    `;

    return (
      <WebView
        source={{ html: videoHtml }}
        style={[styles.player, style]}
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
      />
    );
  }

  // Everything else: open as full webpage (like Chrome)
  // This handles YouTube, voe.sx, and any other streaming site
  if (Platform.OS === 'web') {
    return (
      <View style={[styles.player, style]}>
        <iframe
          src={url}
          style={{ width: '100%', height: '100%', border: 'none', backgroundColor: '#000' } as any}
          allow="autoplay; encrypted-media; fullscreen"
          allowFullScreen
        />
      </View>
    );
  }

  const volumeJS = `
    (function() {
      function setVol() {
        var videos = document.querySelectorAll('video');
        videos.forEach(function(v) { v.muted = false; v.volume = 1.0; });
        var audios = document.querySelectorAll('audio');
        audios.forEach(function(a) { a.muted = false; a.volume = 1.0; });
      }
      setVol();
      setInterval(setVol, 2000);
      var obs = new MutationObserver(setVol);
      obs.observe(document.body, {childList: true, subtree: true});
    })();
    true;
  `;

  return (
    <WebView
      source={{ uri: url }}
      style={[styles.player, style]}
      allowsFullscreenVideo
      mediaPlaybackRequiresUserAction={false}
      javaScriptEnabled
      domStorageEnabled
      allowsInlineMediaPlayback
      mixedContentMode="compatibility"
      setSupportMultipleWindows={false}
      injectedJavaScript={volumeJS}
      userAgent="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"
      onShouldStartLoadWithRequest={() => true}
    />
  );
}

const styles = StyleSheet.create({
  player: {
    flex: 1,
    backgroundColor: '#000',
  },
});

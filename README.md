# CineStream

App de streaming IPTV para Android Mobile, Android TV y Web.  
Lee listas M3U/M3U8 y reproduce películas, series y canales en vivo.

---

## Requisitos

- Node.js 18+
- Android Studio (con SDK y emuladores configurados)
- JDK 17+

---

## Instalación

```bash
cd CineStream
npm install
```

---

## Desarrollo (Web)

```bash
npx expo start --go --clear --web
```

Abre http://localhost:8081 en el navegador.

---

## Desarrollo (Mobile con Expo Go)

```bash
npx expo start --go --clear
```

Presioná `a` para abrir en emulador Android (celular).  
**NO usar Expo Go para TV** — siempre compilar APK release para TV.

---

## Compilar APK Release

### Requisitos previos

Tener la carpeta `android/` generada (ya está incluida en el proyecto).

### Compilar para Android Mobile + Android TV (mismo APK)

```bash
cd CineStream\android
.\gradlew assembleRelease
```

El APK se genera en:  
`android/app/build/outputs/apk/release/app-release.apk`

### Copiar APKs a las carpetas de salida

```bash
copy android\app\build\outputs\apk\release\app-release.apk apk\android\CineStream.apk
copy android\app\build\outputs\apk\release\app-release.apk apk\android-tv\CineStream-TV.apk
```

---

## Comando rápido: Compilar y copiar todo

Desde la carpeta `CineStream`:

```bash
cd android && .\gradlew assembleRelease && cd .. && copy android\app\build\outputs\apk\release\app-release.apk apk\android\CineStream.apk && copy android\app\build\outputs\apk\release\app-release.apk apk\android-tv\CineStream-TV.apk
```

---

## Instalar en emulador/dispositivo

### Mobile (celular)

```bash
adb install -r apk\android\CineStream.apk
adb shell am start -n com.cinestream.app/.MainActivity
```

### Android TV

```bash
adb install -r apk\android-tv\CineStream-TV.apk
adb shell am start -n com.cinestream.app/.MainActivity
```

Si tenés múltiples dispositivos conectados, usá `-s` para especificar:

```bash
adb -s emulator-5558 install -r apk\android-tv\CineStream-TV.apk
adb -s emulator-5556 install -r apk\android\CineStream.apk
```

---

## Estructura de salida APKs

```
CineStream/
├── apk/
│   ├── android/
│   │   └── CineStream.apk          ← Para celular/tablet
│   └── android-tv/
│       └── CineStream-TV.apk       ← Para Android TV / TV Box
```

---

## Notas importantes

- **Expo Go NO funciona en Android TV** — siempre usar APK release para TV.
- **El APK release no necesita servidor Metro** — funciona standalone.
- **La app descarga las listas M3U cada vez que se abre** para tener contenido actualizado.
- **Para agregar listas M3U**: ir a Config (⚙️) dentro de la app y pegar la URL.
- **Lista por defecto**: `https://raw.githubusercontent.com/virtualgaby361-blip/iptvArgentinaTDA/refs/heads/main/argenlist1.m3u`

---

## Clasificación de contenido

- **Películas** (Home): Solo archivos de video directo (.mp4, .mkv de archive.org)
- **TV en Vivo**: Todo lo que sea stream .m3u8 o tenga group-title de canal
- **El carrusel prioriza**: Estrenos > Acción > Drama > Películas con poster

---

## Formatos soportados

- MP4, MKV, AVI, FLV (películas)
- M3U8/HLS (canales en vivo)
- M3U (listas de canales)

---

## Carpeta de imágenes personalizadas

```
CineStream/assets/images/
```

Colocá tus imágenes ahí y referencia con:
```typescript
const img = require('../../assets/images/tu-imagen.png');
```

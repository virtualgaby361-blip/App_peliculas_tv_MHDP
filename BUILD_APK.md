# Cómo generar el APK para TV

Expo Go en Android TV NO funciona a pantalla completa (es una limitación de Expo Go).
Para que la app ocupe toda la pantalla de TV necesitás generar un APK.

## Opción 1: EAS Build (en la nube, sin necesitar Android Studio)

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login en Expo
eas login

# Generar APK
eas build --platform android --profile preview
```

Esto genera un APK en la nube y te da un link de descarga.

## Opción 2: Build local (necesita Android Studio + JDK)

```bash
# Generar proyecto nativo
npx expo prebuild --platform android

# Compilar APK debug
cd android
gradlew assembleDebug

# El APK está en:
# android/app/build/outputs/apk/debug/app-debug.apk
```

## Instalar en el emulador de TV

```bash
adb install path/to/app-debug.apk
```

## Instalar en TV física

Copiá el APK a un USB y usá un file manager en la TV para instalarlo.

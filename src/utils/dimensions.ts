import { Dimensions, Platform } from 'react-native';

/**
 * Always use 'screen' dimensions - 'window' in Expo Go on TV 
 * returns wrong small dimensions that cause the phone-sized layout.
 */
function getReal() {
  const screen = Dimensions.get('screen');
  const window = Dimensions.get('window');
  
  // Use the larger of screen/window to ensure fullscreen on TV
  return {
    width: Math.max(screen.width, window.width),
    height: Math.max(screen.height, window.height),
  };
}

const real = getReal();

export const SCREEN_WIDTH = real.width;
export const SCREEN_HEIGHT = real.height;
export const IS_LANDSCAPE = SCREEN_WIDTH > SCREEN_HEIGHT;
export const IS_TV = SCREEN_WIDTH >= 900 || (IS_LANDSCAPE && SCREEN_HEIGHT >= 500);
export const IS_TABLET = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) >= 600;

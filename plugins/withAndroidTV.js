const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withAndroidTV(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;

    // Add uses-feature for leanback (Android TV) - not required
    if (!manifest['uses-feature']) {
      manifest['uses-feature'] = [];
    }

    // Leanback not required (works on both TV and mobile)
    const hasLeanback = manifest['uses-feature'].some(
      (f) => f.$?.['android:name'] === 'android.software.leanback'
    );
    if (!hasLeanback) {
      manifest['uses-feature'].push({
        $: {
          'android:name': 'android.software.leanback',
          'android:required': 'false',
        },
      });
    }

    // Touchscreen not required (for TV remotes)
    const hasTouchscreen = manifest['uses-feature'].some(
      (f) => f.$?.['android:name'] === 'android.hardware.touchscreen'
    );
    if (!hasTouchscreen) {
      manifest['uses-feature'].push({
        $: {
          'android:name': 'android.hardware.touchscreen',
          'android:required': 'false',
        },
      });
    }

    // Set resizeableActivity to true on application
    const application = manifest.application?.[0];
    if (application) {
      application.$['android:resizeableActivity'] = 'true';

      // Add banner for TV launcher
      application.$['android:banner'] = '@mipmap/ic_launcher';

      // Find the main activity and add leanback launcher intent filter
      const mainActivity = application.activity?.find(
        (a) => a.$?.['android:name'] === '.MainActivity'
      );
      if (mainActivity) {
        mainActivity.$['android:resizeableActivity'] = 'true';
        mainActivity.$['android:supportsPictureInPicture'] = 'true';

        // Add LEANBACK_LAUNCHER category to main intent-filter
        if (mainActivity['intent-filter']) {
          const hasLeanbackLauncher = mainActivity['intent-filter'].some((filter) =>
            filter.category?.some((c) => c.$?.['android:name'] === 'android.intent.category.LEANBACK_LAUNCHER')
          );
          if (!hasLeanbackLauncher) {
            mainActivity['intent-filter'].push({
              action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
              category: [{ $: { 'android:name': 'android.intent.category.LEANBACK_LAUNCHER' } }],
            });
          }
        }
      }
    }

    return config;
  });
};

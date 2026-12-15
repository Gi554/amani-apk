const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');
const fs = require('node:fs');

module.exports = ({ config }) => {
  if (!fs.existsSync('./google-services.json')) return config;
  const configured = {
    ...config,
    android: { ...config.android, googleServicesFile: './google-services.json' },
    plugins: [...config.plugins, 'expo-notifications'],
  };
  return withAndroidManifest(configured, mod => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    for (const flag of ['firebase_messaging_auto_init_enabled','firebase_analytics_collection_enabled']) {
      AndroidConfig.Manifest.addMetaDataItemToMainApplication(app, flag, 'false');
    }
    return mod;
  });
};

const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');
const fs = require('node:fs');

const deployment = require('./deployment.cjs');

module.exports = ({ config }) => {
  const requested = process.env.AMANI_PATIENT_ENV ?? deployment.name;
  if (requested !== deployment.name) {
    throw new Error('Profil Patient indisponible. Seule la préversion est configurée.');
  }
  if (config.android?.package !== deployment.androidPackage || config.android?.allowBackup !== false) {
    throw new Error('Vérifier le paquet Android Patient et la désactivation des sauvegardes.');
  }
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

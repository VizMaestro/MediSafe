const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Override the transform profile at the Metro level as a belt-and-suspenders
// fix alongside the babel.config.js 'default' profile setting.
// Expo Go sends 'hermes-stable' in bundle requests which skips transpilation
// of private class fields — this forces Metro to ignore that and use 'default'.
config.transformer = {
  ...config.transformer,
  unstable_transformProfile: 'default',
};

module.exports = config;

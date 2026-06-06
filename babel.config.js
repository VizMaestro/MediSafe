module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      [
        'babel-preset-expo',
        {
          // Force 'default' profile so Babel transpiles private class fields
          // (#field) before the bundle reaches Hermes in Expo Go. Expo Go
          // sends 'hermes-stable' which normally skips this — but Expo Go's
          // Hermes does not support it natively, causing a runtime crash.
          unstable_transformProfile: 'default',
        },
      ],
    ],
  };
};

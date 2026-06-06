const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add polyfills for Node.js built-ins in React Native
config.resolver.mainFields = ['react-native', 'browser', 'main'];
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

// Add support for path aliases
config.resolver.alias = {
  '@': './src',
  '@/styles': './src/styles',
  '@/constants': './src/constants',
  '@/utils': './src/utils',
  '@/features': './src/features',
  '@/shared': './src/shared',
  '@/state': './src/state',
};

module.exports = config;

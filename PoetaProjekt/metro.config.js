// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Treat large data blobs (poems + semantic vectors) as bundled assets loaded at
// runtime, instead of inlining their JSON into the JS bundle.
config.resolver.assetExts.push('bin');

module.exports = config;

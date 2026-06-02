// Loads a bundled .bin asset (JSON text) at runtime, so the data is not inlined
// into the JS bundle. Works on web (fetch) and native (expo-file-system).
import { Platform } from 'react-native';
import { Asset } from 'expo-asset';

export async function loadJsonAsset(assetModule) {
  const asset = Asset.fromModule(assetModule);
  await asset.downloadAsync();
  const uri = asset.localUri || asset.uri;

  if (Platform.OS === 'web') {
    const res = await fetch(uri);
    return res.json();
  }
  // Native: read the file from disk and parse.
  const FileSystem = require('expo-file-system');
  const text = await FileSystem.readAsStringAsync(uri);
  return JSON.parse(text);
}

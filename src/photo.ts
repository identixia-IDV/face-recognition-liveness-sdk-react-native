import { launchImageLibrary } from 'react-native-image-picker';

/** Returns Base64 JPEG from the gallery picker. */
export async function pickPhotoBase64(): Promise<string | null> {
  const res = await launchImageLibrary({ mediaType: 'photo', includeBase64: true, quality: 0.85 });
  if (res.didCancel || !res.assets?.length) return null;
  const asset = res.assets[0];
  if (asset.base64) return asset.base64;
  return null;
}
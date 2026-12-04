import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

export type Picked = { base64: string; uri?: string };

async function pick(source: 'camera' | 'gallery'): Promise<Picked | null> {
  const opts = { mediaType: 'photo' as const, includeBase64: true, quality: 0.9 as const, maxWidth: 1600, maxHeight: 1600 };
  const res = source === 'camera' ? await launchCamera(opts) : await launchImageLibrary(opts);
  if (res.didCancel || !res.assets?.length) return null;
  const asset = res.assets[0];
  if (!asset.base64) return null;
  return { base64: asset.base64, uri: asset.uri };
}

export const pickFromCamera = () => pick('camera');
export const pickFromGallery = () => pick('gallery');

/** Back-compat helper returning just the base64 string from the gallery. */
export async function pickPhotoBase64(): Promise<string | null> {
  const p = await pickFromGallery();
  return p?.base64 ?? null;
}

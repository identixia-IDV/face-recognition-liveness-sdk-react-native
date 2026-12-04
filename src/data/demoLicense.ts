import { Platform } from 'react-native';

/** Same evaluation keys as the native Android / iOS New_APPs demos. */
export const DEMO_LICENSE_ANDROID =
  'pyyR2AEC1ukKXHPvFEJc7n3XQTxu7i15UMa0Gg65MyMORIwAAAAxVI/cg+5mpfT3l2VNs2wtpMKEmIu+' +
  '+Rly0Bym00AyS2NZCQnPaRLaCpgOy1ziXXohzz3JsNBJIXSl4kpdOiOo9v/Uxby6dr5WIeH9rVNBLnwo' +
  'UPpT0Xms40X1PvqGC5SUdrGE74IbBdL/z+ZXfE4SZBLjcwD0IxRhYn0inmQTyg3PhN+D5vXgeIZ78GcA' +
  'MGUCMBP9GZMSPInn9VidjWcnHcadmzJFoBaDExwLZzgRTbFShIN0Tz+IaI9tDhcLRzVDVgIxAKHjXdR2' +
  'cVMPvq/loBKsXP/IrzS2PhaT7S4R7hCIDhcencff0Cj/fWUsgp7pbg2Tjg==';

export const DEMO_LICENSE_IOS =
  'pyyR2AEC8FEeNzFBB98WBhqRqvWToDd3HHD2PoSetIJm1GIAAAAI7o/3Ewucd4XKy67lRTA91mRVI3cp' +
  'ix4BUUq/YrYoZQ22YiGAsS0yKHzb4MECyreKYYMoXILO5rIUuLgZUMbXEgXcz1JJVhZGr7QCwx6xYPQ9' +
  'anomyEWBa+rDmm/uUYdblGYAMGQCMHGW+tFv3f7YoOvCwjJTClDImYQeH7g2RGe8JSl3mn7ZctySxoQL' +
  '6l8wRwI0kQZ5MgIwclpcMP4qe6VeDr/3AiGiSgb9Jn0X9kXf+S52H7if5cR5zHnN0cQ7P98JOgIFBZhe';

const PLACEHOLDER = 'PASTE_YOUR_IDENTIXIA_FACE_SDK_LICENSE_HERE';

/** Android: com.identixia.facefullsdk · iOS: com.identixia.facefullsdk.app */
export const DEMO_LICENSE = Platform.OS === 'ios' ? DEMO_LICENSE_IOS : DEMO_LICENSE_ANDROID;

/**
 * Prefer a stored custom key, but never keep a placeholder or the other
 * platform's demo key (those leave the engine unlicensed and UI actions dead).
 */
export function resolveBootstrapLicense(saved: string | undefined | null): string {
  const s = (saved || '').trim();
  if (!s || s === PLACEHOLDER) return DEMO_LICENSE;
  if (s === DEMO_LICENSE_ANDROID || s === DEMO_LICENSE_IOS) return DEMO_LICENSE;
  return s;
}

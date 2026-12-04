import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Image, Pressable, Text, View } from 'react-native';
import RNFS from 'react-native-fs';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';

import { radius, useTheme } from '../theme';
import { Button } from './components';

export type Frame = { base64: string; width: number; height: number };
export type Size = { width: number; height: number };
export type CameraDisplay = 'preview' | 'frames';

/**
 * Live camera that grabs frames on an interval and hands each one to [onFrame]
 * as base64 (what the SDK consumes). Mirrors the Flutter `LiveCameraView`:
 * handles permission + device selection, lens flip, back-pressure (one frame
 * in flight) and two display modes — a smooth `preview`, or the last captured
 * `frames` so overlays painted in frame space line up (used by the tracker).
 */
export function LiveCamera({
  onFrame,
  active = true,
  intervalMs = 450,
  display = 'preview',
  initialLens = 'front',
  aspectRatio = 3 / 4,
  renderOverlay,
}: {
  onFrame: (f: Frame) => Promise<void> | void;
  active?: boolean;
  intervalMs?: number;
  display?: CameraDisplay;
  initialLens?: 'front' | 'back';
  aspectRatio?: number;
  renderOverlay?: (size: Size) => React.ReactNode;
}) {
  const { c } = useTheme();
  const [lens, setLens] = useState<'front' | 'back'>(initialLens);
  const device = useCameraDevice(lens);
  const { hasPermission, requestPermission } = useCameraPermission();
  const cameraRef = useRef<Camera>(null);
  const [lastFrame, setLastFrame] = useState<string | null>(null);
  const [containerSize, setContainerSize] = useState<Size>({ width: 0, height: 0 });
  const processing = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    if (!hasPermission) requestPermission();
    return () => {
      mounted.current = false;
    };
  }, [hasPermission, requestPermission]);

  const tick = useCallback(async () => {
    if (!mounted.current) return;
    const cam = cameraRef.current;
    if (!cam || !active || processing.current) return;
    processing.current = true;
    try {
      const photo = await cam.takePhoto({ enableShutterSound: false, flash: 'off' });
      const path = photo.path.replace('file://', '');
      const base64 = await RNFS.readFile(path, 'base64');
      try {
        await RNFS.unlink(path);
      } catch {
        /* ignore */
      }
      if (!mounted.current) return;
      setLastFrame(base64);
      await onFrame({ base64, width: photo.width, height: photo.height });
    } catch {
      /* transient — retry next tick */
    } finally {
      processing.current = false;
    }
  }, [active, onFrame]);

  useEffect(() => {
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [tick, intervalMs]);

  const onLayout = (e: LayoutChangeEvent) =>
    setContainerSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height });

  let body: React.ReactNode;
  if (!hasPermission) {
    body = (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <Text style={{ color: '#fff', marginBottom: 12, textAlign: 'center' }}>Camera permission is needed.</Text>
        <Button title="Grant access" onPress={requestPermission} />
      </View>
    );
  } else if (!device) {
    body = (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#fff' }}>No camera available.</Text>
      </View>
    );
  } else if (display === 'frames') {
    body = lastFrame ? (
      <Image source={{ uri: `data:image/jpeg;base64,${lastFrame}` }} style={{ flex: 1 }} resizeMode="contain" />
    ) : (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#fff' }}>Starting camera…</Text>
      </View>
    );
  } else {
    body = <Camera ref={cameraRef} device={device} isActive={active} photo style={{ flex: 1 }} />;
  }

  // In frames mode the <Camera> must still exist (hidden) to capture photos.
  const hiddenCamera =
    display === 'frames' && device && hasPermission ? (
      <Camera
        ref={cameraRef}
        device={device}
        isActive={active}
        photo
        style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
      />
    ) : null;

  return (
    <View
      onLayout={onLayout}
      style={{ width: '100%', aspectRatio, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: '#000' }}>
      {hiddenCamera}
      {body}
      {renderOverlay ? <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>{renderOverlay(containerSize)}</View> : null}
      <Pressable
        onPress={() => setLens((l) => (l === 'front' ? 'back' : 'front'))}
        style={{
          position: 'absolute',
          right: 12,
          bottom: 12,
          width: 42,
          height: 42,
          borderRadius: 21,
          backgroundColor: c.surface + 'DD',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text style={{ fontSize: 18 }}>🔄</Text>
      </Pressable>
    </View>
  );
}

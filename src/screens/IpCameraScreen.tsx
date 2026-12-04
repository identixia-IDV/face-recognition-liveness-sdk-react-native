import { IdentixiaFaceSdk } from '@identixia/facesdk';
import React, { useEffect, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';

import { asRecord, parseFace } from '../state/types';
import { radius, useTheme } from '../theme';
import { Button, Card, ImagePreview, KVRow, VerdictBanner } from '../ui/components';
import { DetailScreen } from '../ui/Screen';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const s = String(reader.result ?? '');
      const comma = s.indexOf(',');
      resolve(comma >= 0 ? s.slice(comma + 1) : s);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export default function IpCameraScreen() {
  const { c } = useTheme();
  const [url, setUrl] = useState('');
  const [running, setRunning] = useState(false);
  const [frame, setFrame] = useState<string | null>(null);
  const [faces, setFaces] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fetching = useRef(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const poll = async (target: string) => {
    if (fetching.current) return;
    fetching.current = true;
    try {
      const res = await fetch(target);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const base64 = await blobToBase64(blob);
      const detected = asRecord(await IdentixiaFaceSdk.detectLargest(base64, { wantQuality: true }));
      const has = Object.keys(detected).length > 0;
      setFrame(base64);
      setFaces(has ? 1 : 0);
      setConfidence(has ? parseFace(detected).detectionConfidence : 0);
      setError(null);
    } catch (e) {
      setError(String(e));
    } finally {
      fetching.current = false;
    }
  };

  const toggle = () => {
    if (running) {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      setRunning(false);
      return;
    }
    const target = url.trim();
    if (!/^https?:\/\//i.test(target)) {
      setError('Enter a valid http(s) snapshot URL.');
      return;
    }
    setError(null);
    setRunning(true);
    timer.current = setInterval(() => poll(target), 700);
  };

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  return (
    <DetailScreen title="IP camera" subtitle="Run detection on JPEG snapshots pulled from a network camera over HTTP(S).">
      <ImagePreview base64={frame} label="No frames yet" />
      <TextInput
        value={url}
        onChangeText={setUrl}
        placeholder="http://192.168.1.50/snapshot.jpg"
        placeholderTextColor={c.onSurfaceVariant}
        autoCapitalize="none"
        keyboardType="url"
        style={{ borderWidth: 1, borderColor: c.outlineVariant, borderRadius: radius.md, backgroundColor: c.surfaceLowest, color: c.onSurface, paddingHorizontal: 14, paddingVertical: 14 }}
      />
      <Button title={running ? 'Stop' : 'Start stream'} glyph={running ? 'frame' : 'identify'} onPress={toggle} />
      {error ? <VerdictBanner verdict="fail" title="Stream problem" detail={error} /> : null}
      {frame ? (
        <Card>
          <KVRow label="Faces in frame" value={`${faces}`} />
          <KVRow label="Detection confidence" value={confidence.toFixed(2)} />
        </Card>
      ) : null}
    </DetailScreen>
  );
}

import { IdentixiaFaceSdk } from '@identixia/facesdk';
import React, { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';

import { FaceObservation, parseFaces } from '../state/types';
import { Button, Card, KVRow, MetricTile, SectionHeader } from '../ui/components';
import { Frame, LiveCamera } from '../ui/LiveCamera';
import { DetailScreen } from '../ui/Screen';

function area(f: FaceObservation): number {
  return (f.bounds.right - f.bounds.left) * (f.bounds.bottom - f.bounds.top);
}

export default function FrameLabScreen() {
  const lastB64 = useRef('');
  const [count, setCount] = useState(0);
  const [largest, setLargest] = useState<FaceObservation | null>(null);
  const [templateBytes, setTemplateBytes] = useState(0);
  const [extracting, setExtracting] = useState(false);

  const onFrame = useCallback(async (frame: Frame) => {
    lastB64.current = frame.base64;
    try {
      const faces = parseFaces(await IdentixiaFaceSdk.detect(frame.base64, { wantQuality: true, wantPose: true }));
      setCount(faces.length);
      setLargest(faces.length === 0 ? null : faces.reduce((a, b) => (area(a) >= area(b) ? a : b)));
    } catch {
      /* ignore */
    }
  }, []);

  const extract = async () => {
    if (!lastB64.current) return;
    setExtracting(true);
    try {
      const tpl = await IdentixiaFaceSdk.extractTemplate(lastB64.current);
      setTemplateBytes(tpl.length);
    } catch {
      /* ignore */
    } finally {
      setExtracting(false);
    }
  };

  const f = largest;
  const i = (v: number) => Math.round(v).toString();

  return (
    <DetailScreen title="Frame operations" subtitle="Live detect, largest-face selection and template extraction on raw frames.">
      <LiveCamera onFrame={onFrame} />
      <Card>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1 }}><MetricTile label="Faces" value={`${count}`} /></View>
          <View style={{ flex: 1 }}><MetricTile label="Top conf." value={f ? f.detectionConfidence.toFixed(2) : '–'} /></View>
          <View style={{ flex: 1 }}><MetricTile label="Quality" value={f?.qualityScore != null ? f.qualityScore.toFixed(2) : '–'} /></View>
        </View>
      </Card>
      {f ? (
        <Card>
          <SectionHeader title="Largest face" eyebrow="detectLargest" />
          <View style={{ height: 8 }} />
          {f.yaw != null ? <KVRow label="Pose (yaw/pitch/roll)" value={`${f.yaw.toFixed(0)}° / ${f.pitch?.toFixed(0) ?? '–'}° / ${f.roll?.toFixed(0) ?? '–'}°`} /> : null}
          <KVRow label="Bounds" value={`${i(f.bounds.left)},${i(f.bounds.top)} · ${i(f.bounds.right)},${i(f.bounds.bottom)}`} />
          {templateBytes > 0 ? <KVRow label="Template" value={`${templateBytes} B (base64)`} /> : null}
        </Card>
      ) : null}
      <Button title="Extract template from frame" glyph="enroll" onPress={extract} loading={extracting} disabled={!lastB64.current} />
    </DetailScreen>
  );
}

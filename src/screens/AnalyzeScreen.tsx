import { IdentixiaFaceSdk } from '@identixia/facesdk';
import React, { useState } from 'react';
import { View } from 'react-native';

import { pickFromCamera, pickFromGallery, Picked } from '../data/photo';
import { asRecord, FaceObservation, parseFace } from '../state/types';
import { Button, Card, ImagePreview, KVRow, SectionHeader, VerdictBanner } from '../ui/components';
import { DetailScreen } from '../ui/Screen';

export default function AnalyzeScreen() {
  const [img, setImg] = useState<Picked | null>(null);
  const [face, setFace] = useState<FaceObservation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (source: 'camera' | 'gallery') => {
    const picked = source === 'camera' ? await pickFromCamera() : await pickFromGallery();
    if (!picked) return;
    setImg(picked);
    setFace(null);
    setError(null);
    setBusy(true);
    try {
      const detected = asRecord(
        await IdentixiaFaceSdk.detectLargest(picked.base64, {
          wantPose: true,
          wantDemographics: true,
          wantExpression: true,
          wantQuality: true,
          wantLandmarks: true,
          wantLiveness: true,
        }),
      );
      if (!detected || Object.keys(detected).length === 0) {
        setError('No face found.');
      } else {
        setFace(parseFace(detected));
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const i = (v: number) => Math.round(v).toString();

  return (
    <DetailScreen title="Analyze attributes" subtitle="Pose, age, gender, quality, liveness and landmarks from a single detection call.">
      <ImagePreview base64={img?.base64} label="No photo yet" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button title="Camera" glyph="camera" variant="outlined" onPress={() => run('camera')} disabled={busy} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title="Analyze" glyph="analyze" onPress={() => run('gallery')} disabled={busy} loading={busy} />
        </View>
      </View>

      {error ? <VerdictBanner verdict="fail" title="No result" detail={error} /> : null}

      {face ? (
        <>
          <Card>
            <SectionHeader title="Attributes" eyebrow="Largest face" />
            <View style={{ height: 8 }} />
            <KVRow label="Detection confidence" value={face.detectionConfidence.toFixed(2)} />
            {face.age >= 0 ? <KVRow label="Age (est.)" value={`${face.age}`} /> : null}
            {face.genderLabel ? <KVRow label="Gender" value={face.genderLabel} /> : null}
            {face.qualityScore != null ? <KVRow label="Quality" value={face.qualityScore.toFixed(2)} /> : null}
            {face.livenessScore != null ? <KVRow label="Liveness" value={face.livenessScore.toFixed(2)} /> : null}
          </Card>
          <Card>
            <SectionHeader title="Geometry" eyebrow="Pose & bounds" />
            <View style={{ height: 8 }} />
            {face.yaw != null ? <KVRow label="Yaw" value={`${face.yaw.toFixed(1)}°`} /> : null}
            {face.pitch != null ? <KVRow label="Pitch" value={`${face.pitch.toFixed(1)}°`} /> : null}
            {face.roll != null ? <KVRow label="Roll" value={`${face.roll.toFixed(1)}°`} /> : null}
            <KVRow label="Landmarks" value={`${face.landmarks.length} points`} />
            <KVRow label="Bounds" value={`${i(face.bounds.left)},${i(face.bounds.top)} · ${i(face.bounds.right)},${i(face.bounds.bottom)}`} />
          </Card>
        </>
      ) : null}
    </DetailScreen>
  );
}

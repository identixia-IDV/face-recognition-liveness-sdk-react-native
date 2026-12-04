import { IdentixiaFaceSdk } from '@identixia/facesdk';
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Candidate, identify } from '../data/faceOps';
import { pickFromCamera, pickFromGallery, Picked } from '../data/photo';
import { useNav } from '../nav/Nav';
import { useApp } from '../state/AppState';
import { asRecord, FaceObservation, parseFace } from '../state/types';
import { radius, useTheme } from '../theme';
import { Button, Card, ImagePreview, KVRow, SectionHeader, VerdictBanner } from '../ui/components';
import { DetailScreen } from '../ui/Screen';

export default function EnrollScreen() {
  const { c } = useTheme();
  const app = useApp();
  const nav = useNav();
  const [img, setImg] = useState<Picked | null>(null);
  const [face, setFace] = useState<FaceObservation | null>(null);
  const [template, setTemplate] = useState('');
  const [dup, setDup] = useState<Candidate | null>(null);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Capture with the SDK's own capture screen: the shutter stays disabled until the
   * engine sees exactly one face, so an empty or two-person frame cannot be sent.
   */
  const captureNative = async () => {
    const outcome = await IdentixiaFaceSdk.startCaptureFlow();
    if (outcome.status === 'cancelled') return;
    if (outcome.status === 'failure') {
      setError(`${outcome.error} · ${outcome.message}`);
      return;
    }
    if (!outcome.imageBase64) return;
    await runPipeline({ base64: outcome.imageBase64 });
  };

  const capture = async (source: 'camera' | 'gallery') => {
    const picked = source === 'camera' ? await pickFromCamera() : await pickFromGallery();
    if (!picked) return;
    await runPipeline(picked);
  };

  /** Detect, extract a template and check for duplicates. Shared by both capture paths. */
  const runPipeline = async (picked: Picked) => {
    setImg(picked);
    setFace(null);
    setTemplate('');
    setDup(null);
    setError(null);
    setBusy(true);
    try {
      const detected = asRecord(await IdentixiaFaceSdk.detectLargest(picked.base64, { wantQuality: true, wantPose: true }));
      if (!detected || Object.keys(detected).length === 0) {
        setError('No face found. Try a clearer, front-facing photo.');
        return;
      }
      const f = parseFace(detected);
      const tpl = await IdentixiaFaceSdk.extractTemplate(picked.base64);
      const candidates = await identify(picked.base64, app.people, app.settings.matchThreshold, 1);
      setFace(f);
      setTemplate(tpl);
      setDup(candidates[0] ?? null);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    app.addPerson({
      id: String(Date.now()),
      name: name.trim(),
      template,
      image: img?.base64,
      createdAt: Date.now(),
    });
    nav.pop();
  };

  const canSave = template.length > 0 && name.trim().length > 0 && !busy;

  return (
    <DetailScreen
      title="Enroll a face"
      subtitle="Detect a face, extract a template and check for duplicates before saving."
      bottomBar={<Button title="Save to roster" onPress={save} disabled={!canSave} />}>
      <ImagePreview base64={img?.base64} label="No photo yet" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button title="Camera" glyph="camera" variant="outlined" onPress={captureNative} disabled={busy} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title="Gallery" glyph="gallery" variant="outlined" onPress={() => capture('gallery')} disabled={busy} />
        </View>
      </View>

      {error ? <VerdictBanner verdict="fail" title="Could not enroll" detail={error} /> : null}

      {face ? (
        <>
          <Card>
            <SectionHeader title="Detected face" eyebrow="Quality" />
            <View style={{ height: 8 }} />
            <KVRow label="Detection confidence" value={face.detectionConfidence.toFixed(2)} />
            {face.qualityScore != null ? <KVRow label="Image quality" value={face.qualityScore.toFixed(2)} /> : null}
            {face.yaw != null ? <KVRow label="Pose (yaw / pitch)" value={`${face.yaw.toFixed(0)}° / ${face.pitch?.toFixed(0) ?? '–'}°`} /> : null}
            <KVRow label="Template" value={`${template.length} B (base64)`} />
          </Card>

          {dup ? (
            <VerdictBanner verdict="unknown" title="Possible duplicate" detail={`Looks like ${dup.tag} · ${dup.similarity.toFixed(2)}. You can still save.`} />
          ) : null}

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name (e.g. Jordan Reyes)"
            placeholderTextColor={c.onSurfaceVariant}
            style={{
              borderWidth: 1,
              borderColor: c.outlineVariant,
              borderRadius: radius.md,
              backgroundColor: c.surfaceLowest,
              color: c.onSurface,
              paddingHorizontal: 14,
              paddingVertical: 14,
              fontSize: 15,
            }}
          />
        </>
      ) : null}
    </DetailScreen>
  );
}

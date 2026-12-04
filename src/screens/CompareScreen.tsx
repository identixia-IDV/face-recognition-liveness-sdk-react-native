import { IdentixiaFaceSdk } from '@identixia/facesdk';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { pickFromGallery, Picked } from '../data/photo';
import { useApp } from '../state/AppState';
import { useTheme } from '../theme';
import { Button, Card, ImagePreview, KVRow, VerdictBanner } from '../ui/components';
import { DetailScreen } from '../ui/Screen';

export default function CompareScreen() {
  const { c } = useTheme();
  const app = useApp();
  const [a, setA] = useState<Picked | null>(null);
  const [b, setB] = useState<Picked | null>(null);
  const [tplA, setTplA] = useState('');
  const [tplB, setTplB] = useState('');
  const [sim, setSim] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const threshold = app.settings.matchThreshold;

  const pick = async (isA: boolean) => {
    const picked = await pickFromGallery();
    if (!picked) return;
    if (isA) { setA(picked); setTplA(''); } else { setB(picked); setTplB(''); }
    setSim(null);
    setError(null);
    setBusy(true);
    try {
      const tpl = await IdentixiaFaceSdk.extractTemplate(picked.base64);
      if (isA) setTplA(tpl); else setTplB(tpl);
      if (!tpl) setError(`No face found in ${isA ? 'face A' : 'face B'}.`);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const compare = async () => {
    setBusy(true);
    try {
      setSim(await IdentixiaFaceSdk.compare(tplA, tplB));
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const ready = tplA.length > 0 && tplB.length > 0 && !busy;
  const pass = sim != null && sim >= threshold;

  return (
    <DetailScreen
      title="Compare (1:1)"
      subtitle="Extract a template from each face and score their similarity against your threshold."
      bottomBar={<Button title="Compare faces" onPress={compare} disabled={!ready} loading={busy} />}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <FacePicker label="Face A" picked={a} hasTemplate={tplA.length > 0} onPress={() => pick(true)} />
        <FacePicker label="Face B" picked={b} hasTemplate={tplB.length > 0} onPress={() => pick(false)} />
      </View>

      {error ? <VerdictBanner verdict="fail" title="Problem" detail={error} /> : null}

      {sim != null ? (
        <>
          <VerdictBanner
            verdict={pass ? 'pass' : 'fail'}
            title={pass ? 'Same person' : 'Different person'}
            detail={`Similarity ${sim.toFixed(3)} · threshold ${threshold.toFixed(2)}`}
          />
          <Card>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: c.surfaceHighest }}>
              <View style={{ width: `${Math.max(0, Math.min(1, sim)) * 100}%`, height: 8, borderRadius: 4, backgroundColor: pass ? c.secondary : c.error }} />
            </View>
            <View style={{ height: 10 }} />
            <KVRow label="Similarity" value={sim.toFixed(4)} />
            <KVRow label="Match threshold" value={threshold.toFixed(2)} />
          </Card>
        </>
      ) : null}
    </DetailScreen>
  );
}

function FacePicker({ label, picked, hasTemplate, onPress }: { label: string; picked: Picked | null; hasTemplate: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Pressable onPress={onPress}>
        <ImagePreview base64={picked?.base64} label="Tap to pick" height={150} />
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
        <Text style={{ color: hasTemplate ? c.secondary : c.onSurfaceVariant, marginRight: 6 }}>{hasTemplate ? '●' : '○'}</Text>
        <Text style={{ fontWeight: '600', color: c.onSurface }}>{label}</Text>
      </View>
    </View>
  );
}

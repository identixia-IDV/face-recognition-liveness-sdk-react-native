import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { Candidate, identify } from '../data/faceOps';
import { pickFromCamera, pickFromGallery, Picked } from '../data/photo';
import { useApp } from '../state/AppState';
import { useTheme } from '../theme';
import { Button, Card, ImagePreview, SectionHeader, VerdictBanner } from '../ui/components';
import { ScrollScreen } from '../ui/Screen';

export default function IdentifyScreen() {
  const { c } = useTheme();
  const app = useApp();
  const [probe, setProbe] = useState<Picked | null>(null);
  const [candidates, setCandidates] = useState<Candidate[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const threshold = app.settings.matchThreshold;
  const hasRoster = app.people.length > 0;

  const run = async (source: 'camera' | 'gallery') => {
    const picked = source === 'camera' ? await pickFromCamera() : await pickFromGallery();
    if (!picked) return;
    setProbe(picked);
    setCandidates(null);
    setError(null);
    setBusy(true);
    try {
      setCandidates(await identify(picked.base64, app.people, threshold));
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const best = candidates && candidates.length > 0 ? candidates[0] : null;
  const pass = best != null && best.similarity >= threshold;

  return (
    <ScrollScreen
      eyebrow="1:N search"
      title="Identify"
      subtitle={hasRoster ? `Search a probe face against all ${app.people.length} enrolled templates.` : 'Enrol some faces first — Identify searches against the on-device roster.'}>
      <ImagePreview base64={probe?.base64} label="No probe yet" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Button title="Camera" glyph="camera" variant="outlined" onPress={() => run('camera')} disabled={!hasRoster || busy} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title="Identify" glyph="identify" onPress={() => run('gallery')} disabled={!hasRoster || busy} loading={busy} />
        </View>
      </View>

      {error ? <VerdictBanner verdict="fail" title="Identify failed" detail={error} /> : null}

      {candidates && candidates.length === 0 ? (
        <VerdictBanner verdict="fail" title="No match" detail="No enrolled face scored above the match threshold." />
      ) : null}

      {best ? (
        <>
          <VerdictBanner
            verdict={pass ? 'pass' : 'fail'}
            title={pass ? `Match: ${best.tag}` : 'Below threshold'}
            detail={`Best similarity ${best.similarity.toFixed(3)} · threshold ${threshold.toFixed(2)}`}
          />
          <Card>
            <SectionHeader title="Candidates" eyebrow="Ranked" />
            <View style={{ height: 10 }} />
            {candidates!.map((cand, i) => (
              <CandidateRow key={`${cand.subjectId}-${i}`} rank={i + 1} candidate={cand} pass={cand.similarity >= threshold} />
            ))}
          </Card>
        </>
      ) : null}
    </ScrollScreen>
  );
}

function CandidateRow({ rank, candidate, pass }: { rank: number; candidate: Candidate; pass: boolean }) {
  const { c } = useTheme();
  const pct = Math.max(0, Math.min(1, candidate.similarity)) * 100;
  return (
    <View style={{ paddingVertical: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ width: 20, color: c.onSurfaceVariant, fontWeight: '600' }}>{rank}</Text>
        <Text style={{ flex: 1, fontSize: 16, fontWeight: '600', color: c.onSurface }}>{candidate.tag || 'Unknown'}</Text>
        <Text style={{ fontSize: 16, fontWeight: '600', color: pass ? c.secondary : c.onSurfaceVariant }}>
          {candidate.similarity.toFixed(3)}
        </Text>
      </View>
      <View style={{ marginTop: 6, height: 6, borderRadius: 3, backgroundColor: c.surfaceHighest }}>
        <View style={{ width: `${pct}%`, height: 6, borderRadius: 3, backgroundColor: pass ? c.secondary : c.outline }} />
      </View>
    </View>
  );
}

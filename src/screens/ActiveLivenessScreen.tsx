import { IdentixiaFaceSdk, type FaceFlowResult } from '@identixia/facesdk';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { useApp } from '../state/AppState';
import { useTheme } from '../theme';
import { Button, Card, KVRow, SectionHeader, VerdictBanner } from '../ui/components';
import { DetailScreen } from '../ui/Screen';

/**
 * Active liveness, run by the SDK's own native screen.
 *
 * The challenge prompts, coaching and verdict come from facesdk-ui / IdentixiaFaceUI, so
 * this looks and behaves exactly like the Android and iOS samples — there is no second
 * implementation of the camera UX to drift.
 */
export default function ActiveLivenessScreen() {
  const { c } = useTheme();
  const app = useApp();
  const [result, setResult] = useState<FaceFlowResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(
        await IdentixiaFaceSdk.startActiveLivenessFlow({
          livenessThreshold: app.settings.livenessThreshold,
        }),
      );
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <DetailScreen
      title="Active liveness"
      subtitle="Blink, smile and turn on the SDK’s own challenge screen — the same UI the native apps use."
      bottomBar={
        <Button
          title={result ? 'Run again' : 'Start session'}
          glyph="active"
          onPress={run}
          loading={busy}
        />
      }>
      {error ? <VerdictBanner verdict="fail" title="Could not start" detail={error} /> : null}

      {result ? (
        <Outcome result={result} />
      ) : !error ? (
        <Card>
          <SectionHeader
            title="Challenge-response"
            eyebrow="Native flow"
            subtitle="The SDK asks for a short sequence of actions and scores passive liveness underneath."
          />
          <View style={{ height: 14 }} />
          {[
            'Prompts, coaching and the verdict are drawn by the SDK',
            'Backing out is reported as cancelled, not an error',
            'Thresholds follow your Settings',
          ].map(line => (
            <View key={line} style={{ flexDirection: 'row', marginBottom: 8 }}>
              <Text style={{ color: c.secondary, marginRight: 10 }}>✓</Text>
              <Text style={{ flex: 1, color: c.onSurface, lineHeight: 20 }}>{line}</Text>
            </View>
          ))}
        </Card>
      ) : null}
    </DetailScreen>
  );
}

function Outcome({ result }: { result: FaceFlowResult }) {
  if (result.status === 'cancelled') {
    return (
      <VerdictBanner
        verdict="unknown"
        title="Cancelled"
        detail="The session was closed before it finished."
      />
    );
  }
  if (result.status === 'failure') {
    return (
      <VerdictBanner
        verdict="fail"
        title="Active liveness failed"
        detail={`${result.error} · ${result.message}`}
      />
    );
  }

  const passed = result.passed === true;
  const passiveScore = result.value.passiveScore;
  return (
    <>
      <VerdictBanner
        verdict={passed ? 'pass' : 'fail'}
        title={passed ? 'Live person' : 'Not verified'}
        detail={`Failure: ${String(result.value.failure ?? '—')}`}
      />
      <Card>
        <KVRow label="Passed" value={passed ? 'Yes' : 'No'} />
        {typeof passiveScore === 'number' ? (
          <KVRow label="Passive score" value={passiveScore.toFixed(3)} />
        ) : null}
        <KVRow label="Passive gate" value={result.value.passivePassed === true ? 'Pass' : 'Fail'} />
        <KVRow label="Samples" value={String(result.value.passiveSamples ?? 0)} />
      </Card>
    </>
  );
}

import React from 'react';
import { Image, Text, View } from 'react-native';

import { useApp } from '../state/AppState';
import { useTheme } from '../theme';
import { Card, KVRow, SectionHeader } from '../ui/components';
import { DetailScreen } from '../ui/Screen';
import logo from '../assets/identixia_logo.png';

export default function AboutScreen() {
  const { c } = useTheme();
  const app = useApp();
  const v = app.version;

  return (
    <DetailScreen title="About">
      <Card>
        <Image source={logo} style={{ height: 26, width: 150 }} resizeMode="contain" />
        <Text style={{ marginTop: 14, fontSize: 20, fontWeight: '700', color: c.onSurface }}>Identixia Face SDK</Text>
        <Text style={{ marginTop: 6, fontSize: 14, lineHeight: 21, color: c.onSurfaceVariant }}>
          On-device face detection, recognition and liveness. This React Native sample calls the published @identixia/facesdk binder — the same engine as the native app.
        </Text>
      </Card>
      <Card>
        <SectionHeader title="Build" eyebrow="Version" />
        <View style={{ height: 8 }} />
        <KVRow label="SDK version" value={v?.sdkVersion || '–'} />
        <KVRow label="Model" value={v?.modelId || '–'} />
        <KVRow label="Template format" value={v ? `v${v.templateFormatVersion}` : '–'} />
        <KVRow label="Template size" value={v ? `${v.templateSizeBytes} B` : '–'} />
      </Card>
      <Card color={c.secondaryContainer}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 20, marginRight: 12 }}>🔒</Text>
          <Text style={{ flex: 1, fontSize: 14, lineHeight: 20, color: c.onSecondaryContainer }}>
            Every template, image and score stays on this device. Nothing is sent to Identixia.
          </Text>
        </View>
      </Card>
    </DetailScreen>
  );
}

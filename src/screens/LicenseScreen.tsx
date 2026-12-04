import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { useApp } from '../state/AppState';
import { radius, useTheme } from '../theme';
import { Button, Card, KVRow, SectionHeader, VerdictBanner } from '../ui/components';
import { DetailScreen } from '../ui/Screen';

export default function LicenseScreen() {
  const { c } = useTheme();
  const app = useApp();
  const [key, setKey] = useState(app.settings.licenseKey);
  const [applying, setApplying] = useState(false);
  const lic = app.license;
  const licensed = lic?.licensed ?? false;

  const apply = async () => {
    setApplying(true);
    await app.applyLicense(key.trim());
    setApplying(false);
  };

  return (
    <DetailScreen
      title="License"
      bottomBar={<Button title="Apply license & restart" onPress={apply} loading={applying} />}>
      <VerdictBanner
        verdict={licensed ? 'pass' : 'fail'}
        title={licensed ? 'Licensed' : 'Not licensed'}
        detail={lic?.label ? lic.label : 'Paste a key below to activate.'}
      />
      <Card>
        <SectionHeader title="Capabilities" eyebrow="Entitlements" />
        <View style={{ height: 8 }} />
        <KVRow label="Level" value={lic ? `${lic.levelName} (${lic.level})` : '–'} />
        <KVRow label="Recognition" value={lic?.recognition ? 'Enabled' : 'Off'} />
        <KVRow label="Liveness" value={lic?.liveness ? 'Enabled' : 'Off'} />
      </Card>
      <Card>
        <SectionHeader title="Machine code" eyebrow="This device" />
        <View style={{ height: 8 }} />
        <Text selectable style={{ fontFamily: 'monospace', color: c.onSurface, lineHeight: 20 }}>
          {app.machineCode || '…'}
        </Text>
      </Card>
      <TextInput
        value={key}
        onChangeText={setKey}
        multiline
        placeholder="License key"
        placeholderTextColor={c.onSurfaceVariant}
        style={{
          minHeight: 90,
          borderWidth: 1,
          borderColor: c.outlineVariant,
          borderRadius: radius.md,
          backgroundColor: c.surfaceLowest,
          color: c.onSurface,
          padding: 14,
          textAlignVertical: 'top',
        }}
      />
    </DetailScreen>
  );
}

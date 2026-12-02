import React, { useCallback, useEffect, useState } from 'react';
import { Button, ScrollView, Text, View } from 'react-native';
import { IdentixiaFaceSdk } from '@identixia/facesdk';
import { colors } from '../theme';

export default function OverviewScreen() {
  const [status, setStatus] = useState<string>('…');
  const [version, setVersion] = useState<string>('');

  const refresh = useCallback(async () => {
    const s = await IdentixiaFaceSdk.getStatus();
    const v = await IdentixiaFaceSdk.getVersionInfo();
    setStatus(String(s.status));
    setVersion(`${v.sdkVersion} · ${v.modelId}`);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.canvas, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: '600', color: colors.ink }}>Overview</Text>
      <View style={{ marginTop: 16, padding: 16, backgroundColor: '#fff', borderRadius: 12 }}>
        <Text>Engine: {status}</Text>
        <Text style={{ marginTop: 8, color: colors.muted }}>{version}</Text>
      </View>
      <View style={{ marginTop: 16 }}>
        <Button title="Refresh" color={colors.brand} onPress={refresh} />
      </View>
    </ScrollView>
  );
}
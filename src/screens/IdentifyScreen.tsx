import React, { useState } from 'react';
import { Button, Text, View } from 'react-native';
import { IdentixiaFaceSdk } from '@identixia/facesdk';
import { pickPhotoBase64 } from '../photo';
import { colors } from '../theme';

export default function IdentifyScreen() {
  const [log, setLog] = useState('Use People tab to enrol, then identify from a photo.');

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: '600' }}>Identify</Text>
      <View style={{ marginVertical: 12 }}>
        <Button
          title="Identify (in-memory gallery)"
          color={colors.brand}
          onPress={async () => {
            const b64 = await pickPhotoBase64();
            if (!b64) return;
            setLog('Pass enrolled templates via IdentixiaFaceSdk.identify — wire People store for full 1:N demo.');
            await IdentixiaFaceSdk.detect(b64);
          }}
        />
      </View>
      <Text style={{ color: colors.muted }}>{log}</Text>
    </View>
  );
}
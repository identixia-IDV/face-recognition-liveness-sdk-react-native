import React, { useState } from 'react';
import { Button, ScrollView, Text, View } from 'react-native';
import { IdentixiaFaceSdk } from '@identixia/facesdk';
import { pickPhotoBase64 } from '../photo';
import { colors } from '../theme';

export default function LabScreen() {
  const [output, setOutput] = useState('Detect / liveness on a still.');

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: '600' }}>Lab</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginVertical: 12 }}>
        <Button
          title="Detect"
          color={colors.brand}
          onPress={async () => {
            const b64 = await pickPhotoBase64();
            if (!b64) return;
            const faces = await IdentixiaFaceSdk.detect(b64, { wantPose: true, wantQuality: true });
            setOutput(JSON.stringify(faces, null, 2));
          }}
        />
        <Button
          title="Liveness"
          color={colors.brand}
          onPress={async () => {
            const b64 = await pickPhotoBase64();
            if (!b64) return;
            const r = await IdentixiaFaceSdk.checkLiveness(b64);
            setOutput(JSON.stringify(r, null, 2));
          }}
        />
      </View>
      <ScrollView>
        <Text selectable>{output}</Text>
      </ScrollView>
    </View>
  );
}
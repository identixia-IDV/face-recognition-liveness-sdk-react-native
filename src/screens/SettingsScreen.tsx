import React, { useEffect, useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';
import { IdentixiaFaceSdk } from '@identixia/facesdk';
import { colors } from '../theme';

const PLACEHOLDER = 'PASTE_YOUR_IDENTIXIA_FACE_SDK_LICENSE_HERE';

export default function SettingsScreen() {
  const [license, setLicense] = useState(PLACEHOLDER);
  const [machineCode, setMachineCode] = useState('');

  useEffect(() => {
    IdentixiaFaceSdk.getMachineCode().then(setMachineCode);
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: '600' }}>Settings</Text>
      <TextInput
        value={license}
        onChangeText={setLicense}
        multiline
        style={{
          marginTop: 16,
          borderWidth: 1,
          borderColor: '#C5CCD8',
          borderRadius: 8,
          padding: 12,
          minHeight: 100,
        }}
      />
      <View style={{ marginTop: 12 }}>
        <Button
          title="Apply license"
          color={colors.brand}
          onPress={async () => {
            await IdentixiaFaceSdk.close();
            await IdentixiaFaceSdk.initialize(license);
          }}
        />
      </View>
      <Text style={{ marginTop: 24, fontWeight: '600' }}>Machine code</Text>
      <Text selectable style={{ color: colors.muted, marginTop: 8 }}>
        {machineCode || '…'}
      </Text>
    </View>
  );
}
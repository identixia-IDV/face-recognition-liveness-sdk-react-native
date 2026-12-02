import React, { useState } from 'react';
import { Button, FlatList, Text, View } from 'react-native';
import { IdentixiaFaceSdk } from '@identixia/facesdk';
import { pickPhotoBase64 } from '../photo';
import { colors } from '../theme';

type Person = { id: string; name: string; template: string };

export default function PeopleScreen() {
  const [people, setPeople] = useState<Person[]>([]);

  const enroll = async () => {
    const b64 = await pickPhotoBase64();
    if (!b64) return;
    const template = await IdentixiaFaceSdk.extractTemplate(b64);
    setPeople((p) => [
      ...p,
      { id: String(Date.now()), name: `Person ${p.length + 1}`, template },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: '600' }}>People</Text>
      <View style={{ marginVertical: 12 }}>
        <Button title="Enrol photo" color={colors.brand} onPress={enroll} />
      </View>
      <FlatList
        data={people}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Text style={{ paddingVertical: 8 }}>
            {item.name} · {(item.template.length / 1024).toFixed(1)} KB
          </Text>
        )}
      />
    </View>
  );
}
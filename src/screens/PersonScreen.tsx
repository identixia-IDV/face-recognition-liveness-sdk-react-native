import React, { useState } from 'react';
import { Alert, Modal, Pressable, Text, TextInput, View } from 'react-native';

import { useNav } from '../nav/Nav';
import { useApp } from '../state/AppState';
import { radius, useTheme } from '../theme';
import { Button, Card, ImagePreview, KVRow, SectionHeader } from '../ui/components';
import { DetailScreen } from '../ui/Screen';

export default function PersonScreen({ personId }: { personId: string }) {
  const { c } = useTheme();
  const app = useApp();
  const nav = useNav();
  const person = app.personById(personId);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(person?.name ?? '');

  if (!person) {
    return (
      <DetailScreen title="Person">
        <Text style={{ color: c.onSurfaceVariant }}>This person is no longer in the roster.</Text>
      </DetailScreen>
    );
  }

  const saveName = () => {
    const n = draft.trim();
    if (n) app.renamePerson(personId, n);
    setEditing(false);
  };

  const remove = () => {
    Alert.alert(`Remove ${person.name}?`, 'This deletes the enrolled template from this device.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          app.removePerson(personId);
          nav.pop();
        },
      },
    ]);
  };

  const created = new Date(person.createdAt).toISOString().slice(0, 10);

  return (
    <DetailScreen
      title={person.name || 'Person'}
      right={
        <Pressable onPress={() => { setDraft(person.name); setEditing(true); }} style={{ padding: 10 }}>
          <Text style={{ fontSize: 18 }}>✏️</Text>
        </Pressable>
      }>
      <ImagePreview base64={person.image} label="No photo stored" height={260} />
      <Card>
        <SectionHeader title="Enrollment" eyebrow="Template" />
        <View style={{ height: 8 }} />
        <KVRow label="Name" value={person.name} />
        <KVRow label="Template size" value={`${person.template.length} B (base64)`} />
        <KVRow label="Enrolled" value={created} />
      </Card>
      <Button title="Remove from roster" glyph="delete" variant="outlined" danger onPress={remove} />

      <Modal transparent visible={editing} animationType="fade" onRequestClose={() => setEditing(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <View style={{ width: '100%', backgroundColor: c.surfaceLowest, borderRadius: radius.lg, padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: c.onSurface }}>Rename</Text>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              autoFocus
              placeholderTextColor={c.onSurfaceVariant}
              style={{
                marginTop: 14,
                borderWidth: 1,
                borderColor: c.outlineVariant,
                borderRadius: radius.md,
                color: c.onSurface,
                paddingHorizontal: 12,
                paddingVertical: 12,
              }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
              <Button title="Cancel" variant="text" onPress={() => setEditing(false)} style={{ paddingHorizontal: 14 }} />
              <Button title="Save" onPress={saveName} style={{ paddingHorizontal: 20 }} />
            </View>
          </View>
        </View>
      </Modal>
    </DetailScreen>
  );
}

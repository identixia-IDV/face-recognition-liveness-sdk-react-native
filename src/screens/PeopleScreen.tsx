import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { useNav } from '../nav/Nav';
import { useApp } from '../state/AppState';
import { Person } from '../state/types';
import { radius, useTheme } from '../theme';
import { Button, Card, Icon, ImagePreview } from '../ui/components';
import { ScrollScreen } from '../ui/Screen';
import EnrollScreen from './EnrollScreen';
import PersonScreen from './PersonScreen';

export default function PeopleScreen() {
  const { c } = useTheme();
  const app = useApp();
  const nav = useNav();
  const people = app.people;

  const enroll = () => nav.push(<EnrollScreen />);

  return (
    <View style={{ flex: 1 }}>
      <ScrollScreen
        eyebrow="On-device roster"
        title="People"
        subtitle={`${people.length} ${people.length === 1 ? 'face' : 'faces'} enrolled. Templates stay on this phone.`}>
        {people.length === 0 ? (
          <Card>
            <View style={{ alignItems: 'center', paddingVertical: 10 }}>
              <Icon name="people" size={36} />
              <Text style={{ marginTop: 12, fontSize: 16, fontWeight: '600', color: c.onSurface }}>No one enrolled yet</Text>
              <Text style={{ marginTop: 6, textAlign: 'center', color: c.onSurfaceVariant }}>
                Enroll a face to build the gallery that Identify searches against.
              </Text>
              <View style={{ height: 16 }} />
              <Button title="Enroll a face" glyph="enroll" onPress={enroll} />
            </View>
          </Card>
        ) : (
          people.map((p) => <PersonTile key={p.id} person={p} onPress={() => nav.push(<PersonScreen personId={p.id} />)} />)
        )}
        <View style={{ height: 64 }} />
      </ScrollScreen>

      <Pressable
        onPress={enroll}
        android_ripple={{ color: c.onPrimary }}
        style={{
          position: 'absolute',
          right: 20,
          bottom: 20,
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: c.primary,
          borderRadius: radius.pill,
          paddingHorizontal: 20,
          paddingVertical: 14,
          elevation: 4,
        }}>
        <Icon name="enroll" size={16} />
        <Text style={{ marginLeft: 8, color: c.onPrimary, fontWeight: '700' }}>Enroll</Text>
      </Pressable>
    </View>
  );
}

function PersonTile({ person, onPress }: { person: Person; onPress: () => void }) {
  const { c } = useTheme();
  const initials = person.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');
  return (
    <Card onPress={onPress} padding={12}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {person.image ? (
          <View style={{ width: 52, height: 52, borderRadius: 26, overflow: 'hidden' }}>
            <ImagePreview base64={person.image} height={52} />
          </View>
        ) : (
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.primaryContainer, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: c.onPrimaryContainer, fontWeight: '700' }}>{initials || '?'}</Text>
          </View>
        )}
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: c.onSurface }}>{person.name || 'Unnamed'}</Text>
          <Text style={{ marginTop: 2, fontSize: 12.5, color: c.onSurfaceVariant }}>{ago(person.createdAt)}</Text>
        </View>
        <Text style={{ fontSize: 22, color: c.onSurfaceVariant }}>{'›'}</Text>
      </View>
    </Card>
  );
}

function ago(ts: number): string {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} d ago`;
  return new Date(ts).toISOString().slice(0, 10);
}

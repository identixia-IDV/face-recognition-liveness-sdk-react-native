import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { useNav } from '../nav/Nav';
import { useApp } from '../state/AppState';
import { engineLabel } from '../state/types';
import { useTheme } from '../theme';
import { Card, Eyebrow, SectionHeader, Stepper, verdictColors } from '../ui/components';
import { ScrollScreen } from '../ui/Screen';
import AboutScreen from './AboutScreen';
import LicenseScreen from './LicenseScreen';

export default function SettingsScreen() {
  const { c } = useTheme();
  const app = useApp();
  const nav = useNav();
  const ready = app.status === 'ready';
  const v = verdictColors(c, ready ? 'pass' : 'fail');

  return (
    <ScrollScreen eyebrow="This device" title="Settings" subtitle="Thresholds apply to Identify, Compare and liveness across the app.">
      <Card color={ready ? c.surfaceLowest : c.errorContainer}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: v.dot, marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Eyebrow text="Engine" />
            <Text style={{ marginTop: 4, fontSize: 16, fontWeight: '600', color: c.onSurface }}>{engineLabel(app.status)}</Text>
          </View>
          <Text onPress={app.refreshEngine} style={{ color: c.primary, fontWeight: '600' }}>Refresh</Text>
        </View>
      </Card>

      <Card>
        <SectionHeader title="Thresholds" eyebrow="Tuning" />
        <View style={{ height: 12 }} />
        <Stepper label="Match threshold" value={app.settings.matchThreshold} min={0.5} max={0.99} onChange={app.setMatchThreshold} />
        <View style={{ height: 18 }} />
        <Stepper label="Liveness threshold" value={app.settings.livenessThreshold} min={0.1} max={0.95} onChange={app.setLivenessThreshold} />
      </Card>

      <Card padding={0}>
        <NavTile glyph="license" title="License" subtitle={app.license?.label || 'Manage key & capabilities'} onPress={() => nav.push(<LicenseScreen />)} />
        <View style={{ height: 1, backgroundColor: c.outlineVariant }} />
        <NavTile glyph="about" title="About" subtitle={app.version?.sdkVersion ? `SDK ${app.version.sdkVersion}` : 'SDK details'} onPress={() => nav.push(<AboutScreen />)} />
      </Card>
    </ScrollScreen>
  );
}

function NavTile({ glyph, title, subtitle, onPress }: { glyph: string; title: string; subtitle: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} android_ripple={{ color: c.outlineVariant }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16 }}>
        <Text style={{ fontSize: 18, marginRight: 12 }}>{glyph === 'license' ? '🪪' : 'ℹ️'}</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: c.onSurface }}>{title}</Text>
          <Text style={{ marginTop: 2, fontSize: 13, color: c.onSurfaceVariant }}>{subtitle}</Text>
        </View>
        <Text style={{ fontSize: 22, color: c.onSurfaceVariant }}>{'›'}</Text>
      </View>
    </Pressable>
  );
}

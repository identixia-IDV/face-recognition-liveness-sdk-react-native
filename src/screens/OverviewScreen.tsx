import React from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';

import { useApp } from '../state/AppState';
import { engineLabel } from '../state/types';
import { useNav } from '../nav/Nav';
import { radius, useTheme } from '../theme';
import { ActionRow, Button, Card, Eyebrow, MetricTile, SectionHeader, StatusPill, Tag, verdictColors } from '../ui/components';
import { ScrollScreen } from '../ui/Screen';
import EnrollScreen from './EnrollScreen';
import LivenessScreen from './LivenessScreen';
import ActiveLivenessScreen from './ActiveLivenessScreen';
import AnalyzeScreen from './AnalyzeScreen';
import CompareScreen from './CompareScreen';
import LicenseScreen from './LicenseScreen';
import logo from '../assets/identixia_logo.png';

export default function OverviewScreen() {
  const nav = useNav();
  const app = useApp();

  const requireReady = (action: () => void) => {
    if (app.status === 'ready') {
      action();
      return;
    }
    nav.push(<LicenseScreen />);
  };

  return (
    <ScrollScreen
      eyebrow="Identixia · on-device"
      title="Face recognition and liveness"
      subtitle="Every template, image and score in this app stays on the phone. Nothing is sent to Identixia."
      leading={<Image source={logo} style={{ height: 26, width: 150 }} resizeMode="contain" />}>
      <EngineCard onLicense={() => nav.push(<LicenseScreen />)} />

      <View style={{ height: 4 }} />
      <SectionHeader title="Start here" eyebrow="Actions" />

      <ActionRow glyph="enroll" title="Enroll a face" body="Detect, extract a template and check for duplicates before saving." onPress={() => requireReady(() => nav.push(<EnrollScreen />))} />
      <ActionRow glyph="identify" title="Identify (1:N)" body="Search every enrolled face, from the camera or from a photo." onPress={() => requireReady(() => nav.setTab('identify'))} />
      <ActionRow glyph="liveness" title="Passive liveness" body="Score a real face against a photo or a screen — with image quality." onPress={() => requireReady(() => nav.push(<LivenessScreen />))} />
      <ActionRow glyph="active" title="Active liveness" body="Blink, smile, turn — challenge and response, with passive scoring underneath." onPress={() => requireReady(() => nav.push(<ActiveLivenessScreen />))} />
      <ActionRow glyph="analyze" title="Analyze attributes" body="Pose, age, gender, expression, quality and landmarks in one call." onPress={() => requireReady(() => nav.push(<AnalyzeScreen />))} />
      <ActionRow glyph="compare" title="Compare two faces (1:1)" body="Two templates, one similarity score against your threshold." onPress={() => requireReady(() => nav.push(<CompareScreen />))} />

      <View style={{ height: 4 }} />
      <DeviceCard onChange={() => nav.setTab('settings')} />
      <LabCard onOpen={() => requireReady(() => nav.setTab('lab'))} />
    </ScrollScreen>
  );
}

function EngineCard({ onLicense }: { onLicense: () => void }) {
  const { c } = useTheme();
  const app = useApp();
  const ready = app.status === 'ready';
  const starting = app.status === 'initializing';
  const v = verdictColors(c, ready ? 'pass' : starting ? 'unknown' : 'fail');
  const lic = app.license;

  return (
    <Card color={ready || starting ? c.surfaceLowest : c.errorContainer}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: v.dot, marginRight: 10 }} />
        <View style={{ flex: 1 }}>
          <Eyebrow text="Engine" />
          <Text style={{ marginTop: 4, fontSize: 16, fontWeight: '600', color: c.onSurface }}>{engineLabel(app.status)}</Text>
        </View>
        {starting ? <ActivityIndicator /> : null}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
        <StatusPill text={lic?.recognition ? 'Recognition' : 'No recognition'} verdict={lic?.recognition ? 'pass' : 'fail'} />
        <StatusPill text={lic?.liveness ? 'Liveness' : 'No liveness'} verdict={lic?.liveness ? 'pass' : 'fail'} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
        <View style={{ flex: 1 }}>
          <Tag text={lic?.label ? lic.label : 'Unlicensed'} />
        </View>
        <Text onPress={onLicense} style={{ color: c.primary, fontWeight: '600' }}>
          {ready ? 'License' : 'Fix license'}
        </Text>
      </View>

      {!ready && !starting && app.lastError ? (
        <Text style={{ marginTop: 6, fontSize: 12.5, color: c.onErrorContainer }}>{app.lastError}</Text>
      ) : null}
    </Card>
  );
}

function DeviceCard({ onChange }: { onChange: () => void }) {
  const { c } = useTheme();
  const app = useApp();
  const n = app.people.length;
  return (
    <Card>
      <SectionHeader
        title="This device"
        eyebrow="Current settings"
        trailing={<Text onPress={onChange} style={{ color: c.primary, fontWeight: '600' }}>Change</Text>}
      />
      <View style={{ flexDirection: 'row', marginTop: 16 }}>
        <View style={{ flex: 1 }}>
          <MetricTile label="Enrolled" value={`${n}`} caption={n === 1 ? 'person' : 'people'} />
        </View>
        <View style={{ flex: 1 }}>
          <MetricTile label="Match at" value={app.settings.matchThreshold.toFixed(2)} caption="similarity" />
        </View>
        <View style={{ flex: 1 }}>
          <MetricTile label="Live at" value={app.settings.livenessThreshold.toFixed(2)} caption="threshold" />
        </View>
      </View>
    </Card>
  );
}

function LabCard({ onOpen }: { onOpen: () => void }) {
  return (
    <Card>
      <SectionHeader title="SDK lab" eyebrow="Every entry point" subtitle="Tracker, frame operations, IP camera and the raw license calls." />
      <View style={{ height: 14 }} />
      <Button title="Open the lab" glyph="lab" onPress={onOpen} style={{ alignSelf: 'flex-start', paddingHorizontal: 22 }} />
    </Card>
  );
}

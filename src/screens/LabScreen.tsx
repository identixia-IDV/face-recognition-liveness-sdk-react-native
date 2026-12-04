import React from 'react';

import { useNav } from '../nav/Nav';
import { ActionRow, Eyebrow } from '../ui/components';
import { ScrollScreen } from '../ui/Screen';
import AboutScreen from './AboutScreen';
import ActiveLivenessScreen from './ActiveLivenessScreen';
import AnalyzeScreen from './AnalyzeScreen';
import CompareScreen from './CompareScreen';
import FrameLabScreen from './FrameLabScreen';
import IpCameraScreen from './IpCameraScreen';
import LicenseScreen from './LicenseScreen';
import LivenessScreen from './LivenessScreen';
import TrackerScreen from './TrackerScreen';

export default function LabScreen() {
  const nav = useNav();
  const push = (node: React.ReactNode) => () => nav.push(node);

  return (
    <ScrollScreen eyebrow="Every entry point" title="SDK lab" subtitle="Each public call in the Identixia Face SDK, wired to a screen you can run.">
      <Eyebrow text="Recognition" />
      <ActionRow glyph="compare" title="Compare (1:1)" body="Two faces, one similarity score." onPress={push(<CompareScreen />)} />
      <ActionRow glyph="analyze" title="Analyze attributes" body="Pose, age, gender, quality, liveness, landmarks." onPress={push(<AnalyzeScreen />)} />

      <Eyebrow text="Liveness" />
      <ActionRow glyph="liveness" title="Passive liveness" body="Single-frame spoof check with quality." onPress={push(<LivenessScreen />)} />
      <ActionRow glyph="active" title="Active liveness" body="Challenge-response: blink, smile, turn." onPress={push(<ActiveLivenessScreen />)} />

      <Eyebrow text="Live camera" />
      <ActionRow glyph="tracker" title="Tracker" body="Multi-face tracking, naming and 1:N match on the stream." onPress={push(<TrackerScreen />)} />
      <ActionRow glyph="ipcamera" title="IP camera" body="Run detection on JPEG snapshots from a network camera." onPress={push(<IpCameraScreen />)} />
      <ActionRow glyph="frame" title="Frame operations" body="Detect, extract and template directly from a frame." onPress={push(<FrameLabScreen />)} />

      <Eyebrow text="SDK" />
      <ActionRow glyph="license" title="License" body="Capabilities, machine code and key." onPress={push(<LicenseScreen />)} />
      <ActionRow glyph="about" title="About" body="SDK version, model and template format." onPress={push(<AboutScreen />)} />
    </ScrollScreen>
  );
}

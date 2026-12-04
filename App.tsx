import React from 'react';
import { Pressable, SafeAreaView, StatusBar, Text, useColorScheme, View } from 'react-native';

import { DEMO_LICENSE } from './src/data/demoLicense';
import { NavProvider, TabKey, useNav } from './src/nav/Nav';
import { AppProvider } from './src/state/AppState';
import { darkScheme, lightScheme, radius } from './src/theme';
import OverviewScreen from './src/screens/OverviewScreen';
import PeopleScreen from './src/screens/PeopleScreen';
import IdentifyScreen from './src/screens/IdentifyScreen';
import LabScreen from './src/screens/LabScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const TABS: { key: TabKey; label: string; glyph: string; Screen: React.ComponentType }[] = [
  { key: 'overview', label: 'Overview', glyph: '🏠', Screen: OverviewScreen },
  { key: 'people', label: 'People', glyph: '👥', Screen: PeopleScreen },
  { key: 'identify', label: 'Identify', glyph: '🔎', Screen: IdentifyScreen },
  { key: 'lab', label: 'SDK lab', glyph: '🧪', Screen: LabScreen },
  { key: 'settings', label: 'Settings', glyph: '⚙️', Screen: SettingsScreen },
];

export default function App() {
  const dark = useColorScheme() === 'dark';
  const c = dark ? darkScheme : lightScheme;
  return (
    <AppProvider fallbackLicense={DEMO_LICENSE}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.surface }}>
        <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} backgroundColor={c.surface} />
        <NavProvider>{(args) => <Shell {...args} />}</NavProvider>
      </SafeAreaView>
    </AppProvider>
  );
}

function Shell({ tab, top, showTabBar }: { tab: TabKey; top: React.ReactNode | null; showTabBar: boolean }) {
  const dark = useColorScheme() === 'dark';
  const c = dark ? darkScheme : lightScheme;
  const nav = useNav();
  const Active = TABS.find((t) => t.key === tab)?.Screen ?? OverviewScreen;

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <View style={{ flex: 1 }}>{top ?? <Active />}</View>
      {showTabBar ? (
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: c.surfaceLow,
            borderTopWidth: 1,
            borderTopColor: c.outlineVariant,
            paddingVertical: 8,
          }}>
          {TABS.map((t) => {
            const selected = t.key === tab;
            return (
              <Pressable key={t.key} onPress={() => nav.setTab(t.key)} style={{ flex: 1, alignItems: 'center' }}>
                <View
                  style={{
                    paddingHorizontal: 18,
                    paddingVertical: 4,
                    borderRadius: radius.pill,
                    backgroundColor: selected ? c.primaryContainer : 'transparent',
                  }}>
                  <Text style={{ fontSize: 18, opacity: selected ? 1 : 0.6 }}>{t.glyph}</Text>
                </View>
                <Text
                  style={{
                    marginTop: 3,
                    fontSize: 11,
                    fontWeight: selected ? '700' : '500',
                    color: selected ? c.onSurface : c.onSurfaceVariant,
                  }}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { useNav } from '../nav/Nav';
import { gutter, useTheme } from '../theme';

/** A top-level tab screen: large inline header, then scrolling content. */
export function ScrollScreen({
  title,
  eyebrow,
  subtitle,
  leading,
  children,
}: {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  leading?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { c } = useTheme();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.surface }}
      contentContainerStyle={{ paddingTop: 16, paddingBottom: 40 }}>
      <View style={{ paddingHorizontal: gutter }}>
        {leading ? <View style={{ marginBottom: 16 }}>{leading}</View> : null}
        {eyebrow ? (
          <Text style={{ fontSize: 11.5, fontWeight: '700', letterSpacing: 1.1, color: c.primary, marginBottom: 8 }}>
            {eyebrow.toUpperCase()}
          </Text>
        ) : null}
        <Text style={{ fontSize: 28, fontWeight: '800', color: c.onSurface, letterSpacing: -0.5 }}>{title}</Text>
        {subtitle ? (
          <Text style={{ marginTop: 10, fontSize: 14, lineHeight: 20, color: c.onSurfaceVariant }}>{subtitle}</Text>
        ) : null}
      </View>
      <View style={{ height: 22 }} />
      <View style={{ paddingHorizontal: gutter, gap: 14 }}>{children}</View>
    </ScrollView>
  );
}

/** A pushed detail screen with a back header and optional bottom action bar. */
export function DetailScreen({
  title,
  subtitle,
  children,
  right,
  bottomBar,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  right?: React.ReactNode;
  bottomBar?: React.ReactNode;
}) {
  const { c } = useTheme();
  const nav = useNav();
  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 8,
          paddingVertical: 8,
          minHeight: 52,
        }}>
        <Pressable
          onPress={nav.pop}
          android_ripple={{ color: c.outlineVariant, borderless: true }}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 30, color: c.onSurface, marginTop: -4 }}>{'‹'}</Text>
        </Pressable>
        <Text style={{ flex: 1, fontSize: 20, fontWeight: '700', color: c.onSurface }} numberOfLines={1}>
          {title}
        </Text>
        {right}
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: gutter, paddingTop: 8, paddingBottom: 32, gap: 14 }}>
        {subtitle ? (
          <Text style={{ fontSize: 14, lineHeight: 20, color: c.onSurfaceVariant }}>{subtitle}</Text>
        ) : null}
        {children}
      </ScrollView>
      {bottomBar ? (
        <View style={{ paddingHorizontal: gutter, paddingTop: 10, paddingBottom: 14, backgroundColor: c.surface }}>
          {bottomBar}
        </View>
      ) : null}
    </View>
  );
}

import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleProp,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { radius, Scheme, useTheme } from '../theme';

export type Verdict = 'pass' | 'fail' | 'unknown';

export function verdictColors(c: Scheme, v: Verdict) {
  switch (v) {
    case 'pass':
      return { bg: c.secondaryContainer, fg: c.onSecondaryContainer, dot: c.secondary };
    case 'fail':
      return { bg: c.errorContainer, fg: c.onErrorContainer, dot: c.error };
    default:
      return { bg: c.surfaceHigh, fg: c.onSurfaceVariant, dot: c.onSurfaceVariant };
  }
}

/** Dependency-free glyphs. Swap for react-native-vector-icons for exact Material parity. */
const GLYPH: Record<string, string> = {
  overview: '🏠',
  people: '👥',
  identify: '🔎',
  lab: '🧪',
  settings: '⚙️',
  enroll: '➕',
  liveness: '📡',
  active: '🙂',
  analyze: '✨',
  compare: '🔀',
  tracker: '🎯',
  ipcamera: '📹',
  frame: '🔲',
  license: '🪪',
  about: 'ℹ️',
  camera: '📷',
  gallery: '🖼️',
  delete: '🗑️',
  edit: '✏️',
  refresh: '🔄',
  copy: '📄',
  match: '🧑‍🤝‍🧑',
  arrow: '›',
  check: '✓',
  flip: '🔄',
  link: '🔗',
  back: '‹',
};

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <Text style={{ fontSize: size, lineHeight: size * 1.25 }}>{GLYPH[name] ?? '•'}</Text>;
}

export function Eyebrow({ text, color }: { text: string; color?: string }) {
  const { c } = useTheme();
  return (
    <Text
      style={{
        fontSize: 11.5,
        fontWeight: '700',
        letterSpacing: 1.1,
        color: color ?? c.onSurfaceVariant,
      }}>
      {text.toUpperCase()}
    </Text>
  );
}

export function SectionHeader({
  title,
  eyebrow,
  subtitle,
  trailing,
}: {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  trailing?: React.ReactNode;
}) {
  const { c } = useTheme();
  return (
    <View>
      {eyebrow ? (
        <View style={{ marginBottom: 6 }}>
          <Eyebrow text={eyebrow} />
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, fontSize: 20, fontWeight: '700', color: c.onSurface, letterSpacing: -0.2 }}>
          {title}
        </Text>
        {trailing}
      </View>
      {subtitle ? (
        <Text style={{ marginTop: 6, fontSize: 14, lineHeight: 20, color: c.onSurfaceVariant }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function Card({
  children,
  color,
  onPress,
  style,
  padding = 18,
}: {
  children: React.ReactNode;
  color?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padding?: number;
}) {
  const { c } = useTheme();
  const body = (
    <View
      style={[
        {
          backgroundColor: color ?? c.surfaceLowest,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: c.outlineVariant,
          padding,
        },
        style,
      ]}>
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} android_ripple={{ color: c.outlineVariant }}>
      {body}
    </Pressable>
  );
}

export function MetricTile({ label, value, caption }: { label: string; value: string; caption?: string }) {
  const { c } = useTheme();
  return (
    <View>
      <Eyebrow text={label} />
      <Text style={{ marginTop: 6, fontSize: 24, fontWeight: '700', color: c.onSurface }} numberOfLines={1}>
        {value}
      </Text>
      {caption ? <Text style={{ marginTop: 2, fontSize: 12, color: c.onSurfaceVariant }}>{caption}</Text> : null}
    </View>
  );
}

export function StatusPill({ text, verdict }: { text: string; verdict: Verdict }) {
  const { c } = useTheme();
  const v = verdictColors(c, verdict);
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: v.bg,
        borderRadius: radius.pill,
        paddingHorizontal: 11,
        paddingVertical: 7,
      }}>
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: v.dot, marginRight: 7 }} />
      <Text style={{ fontSize: 12.5, fontWeight: '600', color: v.fg }}>{text}</Text>
    </View>
  );
}

export function Tag({ text, glyph }: { text: string; glyph?: string }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: c.surfaceHigh,
        borderRadius: radius.pill,
        paddingHorizontal: 11,
        paddingVertical: 6,
      }}>
      {glyph ? (
        <View style={{ marginRight: 5 }}>
          <Icon name={glyph} size={12} />
        </View>
      ) : null}
      <Text style={{ fontSize: 12.5, fontWeight: '600', color: c.onSurfaceVariant }}>{text}</Text>
    </View>
  );
}

export function ActionRow({
  glyph,
  title,
  body,
  onPress,
}: {
  glyph: string;
  title: string;
  body: string;
  onPress: () => void;
}) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} android_ripple={{ color: c.outlineVariant }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: c.surfaceLowest,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: c.outlineVariant,
          padding: 14,
        }}>
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: radius.md,
            backgroundColor: c.primaryContainer,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Icon name={glyph} size={20} />
        </View>
        <View style={{ flex: 1, marginHorizontal: 13 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: c.onSurface }}>{title}</Text>
          <Text style={{ marginTop: 2, fontSize: 13, lineHeight: 18, color: c.onSurfaceVariant }}>{body}</Text>
        </View>
        <Text style={{ fontSize: 22, color: c.onSurfaceVariant }}>{'›'}</Text>
      </View>
    </Pressable>
  );
}

export function VerdictBanner({ verdict, title, detail }: { verdict: Verdict; title: string; detail?: string }) {
  const { c } = useTheme();
  const v = verdictColors(c, verdict);
  const mark = verdict === 'pass' ? '✓' : verdict === 'fail' ? '✕' : '?';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: v.bg,
        borderRadius: radius.lg,
        padding: 16,
      }}>
      <Text style={{ fontSize: 26, color: v.dot, marginRight: 14, fontWeight: '800' }}>{mark}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: v.fg }}>{title}</Text>
        {detail ? <Text style={{ marginTop: 2, fontSize: 12.5, color: v.fg }}>{detail}</Text> : null}
      </View>
    </View>
  );
}

export function ImagePreview({ base64, uri, label, height = 220 }: { base64?: string | null; uri?: string | null; label?: string; height?: number }) {
  const { c } = useTheme();
  const source = uri ? { uri } : base64 ? { uri: `data:image/jpeg;base64,${base64}` } : null;
  return (
    <View
      style={{
        height,
        borderRadius: radius.lg,
        overflow: 'hidden',
        backgroundColor: c.surfaceHigh,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {source ? (
        <Image source={source} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      ) : (
        <Text style={{ color: c.onSurfaceVariant }}>{label ?? 'No image'}</Text>
      )}
    </View>
  );
}

export function KVRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', paddingVertical: 7, alignItems: 'flex-start' }}>
      <Text style={{ flex: 1, fontSize: 14, color: c.onSurfaceVariant }}>{label}</Text>
      <Text style={{ fontSize: 14, fontWeight: '600', color: valueColor ?? c.onSurface, textAlign: 'right' }}>
        {value}
      </Text>
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = 'filled',
  glyph,
  disabled,
  loading,
  danger,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'filled' | 'outlined' | 'text';
  glyph?: string;
  disabled?: boolean;
  loading?: boolean;
  danger?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const base = danger ? c.error : c.primary;
  const isDisabled = disabled || loading;
  const bg = variant === 'filled' ? base : 'transparent';
  const fg = variant === 'filled' ? (danger ? c.onError : c.onPrimary) : base;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      android_ripple={{ color: c.outlineVariant }}
      style={[
        {
          minHeight: 50,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: radius.md,
          paddingHorizontal: 18,
          backgroundColor: bg,
          borderWidth: variant === 'outlined' ? 1 : 0,
          borderColor: c.outline,
          opacity: isDisabled ? 0.5 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {glyph ? (
            <View style={{ marginRight: 8 }}>
              <Icon name={glyph} size={16} />
            </View>
          ) : null}
          <Text style={{ fontSize: 15, fontWeight: '600', color: fg }}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  const { c } = useTheme();
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 100) / 100));
  const pct = (value - min) / (max - min);
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, fontSize: 16, fontWeight: '600', color: c.onSurface }}>{label}</Text>
        <Text style={{ fontSize: 16, fontWeight: '700', color: c.primary }}>{value.toFixed(2)}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
        <Round glyph="–" onPress={() => onChange(clamp(value - step))} />
        <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: c.surfaceHighest, marginHorizontal: 12 }}>
          <View style={{ width: `${Math.max(0, Math.min(1, pct)) * 100}%`, height: 6, borderRadius: 3, backgroundColor: c.primary }} />
        </View>
        <Round glyph="+" onPress={() => onChange(clamp(value + step))} />
      </View>
    </View>
  );
}

function Round({ glyph, onPress }: { glyph: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: c.outlineVariant, borderless: true }}
      style={{
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: c.outline,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{ fontSize: 20, fontWeight: '700', color: c.onSurface, marginTop: -2 }}>{glyph}</Text>
    </Pressable>
  );
}

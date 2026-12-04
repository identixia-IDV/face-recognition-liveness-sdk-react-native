import { useColorScheme } from 'react-native';

/**
 * Design tokens for the Identixia Face SDK demo, matching the native app's
 * published `facesdk-ui` look: Identixia blue, an off-white canvas, flat
 * outlined cards and a green "ready" accent. Light and dark schemes follow
 * the system setting via [useTheme].
 */
export type Scheme = {
  brand: string;
  surface: string;
  surfaceLowest: string;
  surfaceLow: string;
  surfaceHigh: string;
  surfaceHighest: string;
  onSurface: string;
  onSurfaceVariant: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  outline: string;
  outlineVariant: string;
  overlay: string;
};

export const lightScheme: Scheme = {
  brand: '#2456EE',
  surface: '#FAFAF7',
  surfaceLowest: '#FFFFFF',
  surfaceLow: '#F3F3EE',
  surfaceHigh: '#E6E6DF',
  surfaceHighest: '#E0E0D9',
  onSurface: '#141A22',
  onSurfaceVariant: '#5A6472',
  primary: '#2456EE',
  onPrimary: '#FFFFFF',
  primaryContainer: '#DDE6FF',
  onPrimaryContainer: '#0A2A7A',
  secondary: '#1E9E6A',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#CFF3E2',
  onSecondaryContainer: '#0A3D28',
  error: '#C0362C',
  onError: '#FFFFFF',
  errorContainer: '#FBE0DC',
  onErrorContainer: '#5A140E',
  outline: '#C3C7CE',
  outlineVariant: '#E2E4E2',
  overlay: 'rgba(0,0,0,0.55)',
};

export const darkScheme: Scheme = {
  brand: '#A9C0FF',
  surface: '#101815',
  surfaceLowest: '#0B120F',
  surfaceLow: '#161E1A',
  surfaceHigh: '#212B26',
  surfaceHighest: '#2A352F',
  onSurface: '#E6EAE8',
  onSurfaceVariant: '#A8B2AE',
  primary: '#A9C0FF',
  onPrimary: '#092466',
  primaryContainer: '#1B3C9E',
  onPrimaryContainer: '#DCE6FF',
  secondary: '#6FD3A6',
  onSecondary: '#06331F',
  secondaryContainer: '#0F5236',
  onSecondaryContainer: '#CFF3E2',
  error: '#FFB4A9',
  onError: '#5A140E',
  errorContainer: '#7A241C',
  onErrorContainer: '#FBE0DC',
  outline: '#3A443F',
  outlineVariant: '#2A332E',
  overlay: 'rgba(0,0,0,0.6)',
};

export const radius = { sm: 10, md: 14, lg: 20, pill: 999 };
export const gutter = 20;

export type Theme = { c: Scheme; dark: boolean };

export function useTheme(): Theme {
  const dark = useColorScheme() === 'dark';
  return { c: dark ? darkScheme : lightScheme, dark };
}

/** Back-compat shim for any code importing the old flat palette. */
export const colors = {
  brand: lightScheme.brand,
  canvas: lightScheme.surface,
  ink: lightScheme.onSurface,
  muted: lightScheme.onSurfaceVariant,
};

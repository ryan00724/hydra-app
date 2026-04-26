// Frosted glass card — uses expo-blur for the backdrop blur.
// Floats above the water on the Home + Celebration screens.

import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';

import { Palette } from '../theme';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intense?: boolean;
  palette: Palette;
  // tint override — Celebration uses a brighter on-water tint.
  tint?: string;
};

export function GlassCard({ children, style, intense = false, palette, tint }: Props) {
  // expo-blur tint is platform-friendly; we still overlay an actual color
  // to match the design's white-62% / dark-60% feel exactly.
  const overlay = tint ?? (intense ? palette.glassBgIntense : palette.glassBg);
  const isDark = palette.bg === '#0B1318';
  return (
    <View style={[styles.container, { borderColor: palette.glassBorder }, style]}>
      <BlurView
        intensity={50}
        tint={isDark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: overlay }]} />
      <View style={{ position: 'relative' }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});

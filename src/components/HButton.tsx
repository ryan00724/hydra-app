import React, { useRef } from 'react';
import { Pressable, Text, Animated, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { View } from 'react-native';

import { Palette } from '../theme';

type Variant = 'primary' | 'ghost' | 'onwater' | 'glass';

type Props = {
  children: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  palette: Palette;
  style?: ViewStyle;
};

export function HButton({ children, onPress, variant = 'primary', disabled, palette, style }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const variantStyles: Record<Variant, { bg: string; fg: string; borderColor?: string; borderWidth?: number }> = {
    primary: { bg: palette.ink, fg: palette.bg === '#0B1318' ? '#0B1318' : '#fff' },
    ghost: { bg: 'transparent', fg: palette.ink, borderColor: palette.hairline, borderWidth: 1 },
    onwater: { bg: 'rgba(255,255,255,0.90)', fg: palette.ink },
    glass: { bg: 'rgba(255,255,255,0.55)', fg: palette.ink },
  };
  const v = variantStyles[variant];

  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => Animated.spring(scale, { toValue: 0.98, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
      onPress={onPress}
      style={style}
    >
      <Animated.View
        style={[
          styles.btn,
          {
            backgroundColor: v.bg,
            borderColor: v.borderColor,
            borderWidth: v.borderWidth ?? 0,
            opacity: disabled ? 0.4 : 1,
            transform: [{ scale }],
          },
        ]}
      >
        <Text style={[styles.label, { color: v.fg }]}>{children}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontWeight: '700', fontSize: 17, letterSpacing: -0.2 },
});

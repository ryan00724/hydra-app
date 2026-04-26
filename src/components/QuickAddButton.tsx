import React, { useRef } from 'react';
import { Pressable, View, Text, StyleSheet, Animated } from 'react-native';
import { BlurView } from 'expo-blur';

import { Palette } from '../theme';
import { VesselIcon } from './icons';

type Kind = 'glass' | 'bottle' | 'shaker';

type Props = {
  kind: Kind;
  label: string;
  ml: number;
  onPress: (event: { pageX: number; pageY: number }) => void;
  onWater: boolean;
  palette: Palette;
};

export function QuickAddButton({ kind, label, ml, onPress, onWater, palette }: Props) {
  const fg = onWater ? '#fff' : palette.ink;
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Pressable
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
      onPress={(e) => onPress({ pageX: e.nativeEvent.pageX, pageY: e.nativeEvent.pageY })}
      style={{ flex: 1 }}
    >
      <Animated.View
        style={[
          styles.btn,
          {
            transform: [{ scale }],
            borderColor: onWater ? 'rgba(255,255,255,0.45)' : palette.hairline,
          },
        ]}
      >
        {/* Background: blur + tint */}
        {onWater ? (
          <View style={StyleSheet.absoluteFillObject}>
            <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.18)' }]} />
          </View>
        ) : (
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: palette.chipBgStrong }]} />
        )}

        <View style={styles.inner}>
          <VesselIcon kind={kind} size={36} color={fg} />
          <Text style={[styles.label, { color: fg }]}>{label}</Text>
          <Text style={[styles.ml, { color: fg, opacity: 0.65 }]}>{ml} ml</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 116,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: { fontWeight: '700', fontSize: 13 },
  ml: { fontWeight: '500', fontSize: 11, marginTop: -4 },
});

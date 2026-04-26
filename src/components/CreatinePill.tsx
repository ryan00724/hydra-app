import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';

import { Palette } from '../theme';
import { Check } from './icons';

type Props = {
  taken: boolean;
  dose: number;
  onWater: boolean;
  onPress: () => void;
  palette: Palette;
};

export function CreatinePill({ taken, dose, onWater, onPress, palette }: Props) {
  const isDark = palette.bg === '#0B1318';
  const fg = onWater ? '#fff' : palette.ink;
  const bg = taken
    ? onWater
      ? 'rgba(255,255,255,0.32)'
      : isDark
        ? 'rgba(79,179,232,0.18)'
        : 'rgba(30,136,199,0.12)'
    : onWater
      ? 'rgba(255,255,255,0.18)'
      : palette.chipBg;

  return (
    <Pressable onPress={onPress} style={styles.btn}>
      {onWater && (
        <BlurView intensity={20} tint="light" style={[StyleSheet.absoluteFill, { borderRadius: 999 }]} />
      )}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: bg, borderRadius: 999 }]} />
      <View style={styles.row}>
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: taken ? palette.blue : 'transparent',
              borderColor: taken ? 'transparent' : (onWater ? 'rgba(255,255,255,0.6)' : palette.inkMute),
              borderWidth: taken ? 0 : 1.2,
            },
          ]}
        >
          {taken && <Check size={10} color="#fff" />}
        </View>
        <Text style={[styles.label, { color: fg }]}>
          Creatine {taken ? '✓' : `${dose}g`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 38,
    paddingHorizontal: 16,
    paddingLeft: 10,
    borderRadius: 999,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontWeight: '700', fontSize: 14 },
});

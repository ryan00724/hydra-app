import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';

import { Palette } from '../theme';
import { WaveGlyph, Snowflake } from './icons';

type Props = {
  streak: number;
  onWater: boolean;
  freezeUsed: boolean;
  milestone: boolean;
  onPress: () => void;
  palette: Palette;
};

export function StreakPill({ streak, onWater, freezeUsed, milestone, onPress, palette }: Props) {
  const fg = onWater ? '#fff' : palette.ink;
  const ember = '#F4A340';
  return (
    <Pressable onPress={onPress} style={styles.btn}>
      {onWater ? (
        <View style={styles.bgWrap}>
          <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.22)' }]} />
        </View>
      ) : (
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: palette.chipBg, borderRadius: 999 }]} />
      )}
      <View style={styles.row}>
        {freezeUsed ? (
          <Snowflake size={16} color={onWater ? '#fff' : palette.blue} />
        ) : milestone ? (
          <View style={[styles.emberDot, { backgroundColor: ember }]} />
        ) : (
          <WaveGlyph width={18} color={onWater ? '#fff' : palette.blue} strokeWidth={1.6} />
        )}
        <Text style={[styles.label, { color: fg }]}>
          {streak}{' '}
          <Text style={[styles.labelLight, { color: fg, opacity: 0.75 }]}>
            {freezeUsed ? 'frozen' : 'day streak'}
          </Text>
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 36,
    paddingHorizontal: 14,
    paddingLeft: 10,
    borderRadius: 999,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  bgWrap: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  emberDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  label: { fontWeight: '700', fontSize: 14 },
  labelLight: { fontWeight: '500', fontSize: 14 },
});

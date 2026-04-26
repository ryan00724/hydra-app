import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';

import { Palette } from '../theme';
import { AppState } from '../state';
import { Close, ShareIcon, Check } from '../components/icons';
import { GlassCard } from '../components/GlassCard';

type Props = {
  state: AppState;
  openScreen: (s: string) => void;
  palette: Palette;
};

export function CelebrationScreen({ state, openScreen, palette }: Props) {
  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Top bar */}
      <View style={styles.topRow}>
        <Pressable onPress={() => openScreen('home')} style={styles.iconBtn}>
          <BlurView intensity={20} tint="light" style={[StyleSheet.absoluteFill, { borderRadius: 18 }]} />
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 18 }]} />
          <Close color="#fff" size={12} />
        </Pressable>
        <Pressable style={styles.shareBtn}>
          <BlurView intensity={20} tint="light" style={[StyleSheet.absoluteFill, { borderRadius: 18 }]} />
          <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 18 }]} />
          <ShareIcon color="#fff" />
          <Text style={styles.shareText}>Share</Text>
        </Pressable>
      </View>

      {/* Mascot zone — placeholder */}
      <View style={styles.mascot}>
        <View style={styles.mascotCircle}>
          <Text style={styles.mascotText}>mascot{'\n'}illustration</Text>
        </View>
      </View>

      {/* Headline */}
      <View style={styles.headline}>
        <Text style={styles.headlineCap}>{(state.drankMl / 1000).toFixed(1)} L done</Text>
        <Text style={styles.headlineBig}>Hydrated.</Text>
        <Text style={styles.headlineSub}>Day {state.streak} of your streak.</Text>
      </View>

      {/* Bottom — week ticker */}
      <View style={styles.bottom}>
        <GlassCard palette={palette} tint="rgba(255,255,255,0.18)" style={{ padding: 16 }}>
          <View style={styles.weekRow}>
            {state.weekly.map((d, i) => (
              <View key={i} style={styles.weekItem}>
                <View
                  style={[
                    styles.weekCircle,
                    { backgroundColor: d.hit ? '#fff' : 'rgba(255,255,255,0.20)' },
                  ]}
                >
                  {d.hit && <Check size={10} color={palette.blue} />}
                </View>
                <Text style={styles.weekDay}>{d.day}</Text>
              </View>
            ))}
          </View>
        </GlassCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    position: 'absolute',
    top: 62, left: 20, right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 5,
  },
  iconBtn: {
    width: 36, height: 36, borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
  },
  shareBtn: {
    height: 36, borderRadius: 18,
    paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    overflow: 'hidden',
  },
  shareText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  mascot: {
    position: 'absolute',
    top: 150, left: 0, right: 0,
    alignItems: 'center', justifyContent: 'center',
    zIndex: 4,
  },
  mascotCircle: {
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)',
    borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center',
  },
  mascotText: {
    fontFamily: 'Menlo',
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  headline: {
    position: 'absolute',
    top: 360, left: 24, right: 24,
    alignItems: 'center',
    zIndex: 4,
  },
  headlineCap: { color: 'rgba(255,255,255,0.78)', fontSize: 14, fontWeight: '500' },
  headlineBig: { color: '#fff', fontSize: 56, fontWeight: '700', letterSpacing: -2, marginTop: 8, lineHeight: 56 },
  headlineSub: { color: 'rgba(255,255,255,0.78)', fontSize: 15, fontWeight: '500', marginTop: 12 },
  bottom: {
    position: 'absolute',
    bottom: 60, left: 16, right: 16,
    zIndex: 4,
  },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekItem: { alignItems: 'center', gap: 6 },
  weekCircle: {
    width: 24, height: 24, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  weekDay: { color: 'rgba(255,255,255,0.85)', fontSize: 10, fontWeight: '700' },
});

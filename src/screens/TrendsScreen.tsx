import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Line, Circle, Text as SvgText } from 'react-native-svg';

import { Palette } from '../theme';
import { AppState } from '../state';
import { ChevronLeft, Check } from '../components/icons';
import { WaveGlyph } from '../components/icons';

type Props = {
  state: AppState;
  openScreen: (s: string) => void;
  palette: Palette;
};

export function TrendsScreen({ state, openScreen, palette }: Props) {
  const max = Math.max(state.targetMl * 1.1, ...state.weekly.map((d) => d.ml));
  const todayIdx = state.weekly.length - 1;
  const totalL = (state.weekly.reduce((a, b) => a + b.ml, 0) / 1000).toFixed(1);
  const hits = state.weekly.filter((d) => d.hit).length;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: 62 }]}>
          <Pressable
            onPress={() => openScreen('home')}
            style={[styles.backBtn, { backgroundColor: palette.chipBg }]}
          >
            <ChevronLeft color={palette.ink} />
          </Pressable>
          <Text style={[styles.title, { color: palette.ink }]}>Trends</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Title block */}
        <View style={{ paddingHorizontal: 24, paddingTop: 16 }}>
          <Text style={[styles.cap, { color: palette.inkSoft }]}>This week</Text>
          <Text style={[styles.h1, { color: palette.ink }]}>{totalL} L</Text>
          <Text style={[styles.cap, { color: palette.inkSoft, marginTop: 2 }]}>
            {hits} of 7 days hydrated
          </Text>
        </View>

        {/* Chart card */}
        <View style={[styles.card, { backgroundColor: palette.bgCard, borderColor: palette.hairline }]}>
          <WeeklyChart weekly={state.weekly} max={max} target={state.targetMl} palette={palette} />
          <View style={styles.dayStrip}>
            {state.weekly.map((d, i) => (
              <View key={i} style={styles.dayItem}>
                <View
                  style={[
                    styles.dayCircle,
                    {
                      backgroundColor: d.hit ? palette.blue : (i === todayIdx ? palette.ink : palette.chipBg),
                    },
                  ]}
                >
                  {d.hit && <Check size={12} color="#fff" />}
                  {!d.hit && i === todayIdx && (
                    <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: '#fff' }} />
                  )}
                </View>
                <Text
                  style={[
                    styles.dayLabel,
                    {
                      color: i === todayIdx ? palette.ink : palette.inkMute,
                      fontWeight: i === todayIdx ? '700' : '500',
                    },
                  ]}
                >
                  {d.day}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Streak hero */}
        <View
          style={[
            styles.streakCard,
            { backgroundColor: palette.ink },
          ]}
        >
          <Svg width={180} height={60} viewBox="0 0 180 60" style={styles.streakWatermark}>
            <Path
              d="M0 40 Q22 20 45 40 T 90 40 T 135 40 T 180 40"
              stroke={palette.blue}
              strokeWidth={1.2}
              fill="none"
              opacity={0.4}
            />
            <Path
              d="M0 50 Q22 30 45 50 T 90 50 T 135 50 T 180 50"
              stroke={palette.blueDeep}
              strokeWidth={1.2}
              fill="none"
              opacity={0.4}
            />
          </Svg>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <Text style={[styles.streakNum, { color: palette.bg === '#0B1318' ? '#0B1318' : '#fff' }]}>
              {state.streak}
            </Text>
            <Text style={[styles.streakLbl, { color: palette.bg === '#0B1318' ? 'rgba(11,19,24,0.7)' : 'rgba(255,255,255,0.7)' }]}>
              day streak
            </Text>
          </View>
          <Text style={[styles.streakSub, { color: palette.bg === '#0B1318' ? 'rgba(11,19,24,0.7)' : 'rgba(255,255,255,0.7)' }]}>
            Personal best — {state.personalBest} days
          </Text>
          <View
            style={[
              styles.streakBadge,
              {
                backgroundColor: state.freezeUsed
                  ? 'rgba(255,255,255,0.06)'
                  : 'rgba(30,136,199,0.18)',
              },
            ]}
          >
            <Text
              style={[
                styles.streakBadgeText,
                { color: state.freezeUsed ? 'rgba(255,255,255,0.4)' : palette.blue },
              ]}
            >
              {state.freezeUsed ? 'FREEZE USED' : 'FREEZE AVAILABLE'}
            </Text>
          </View>
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <StatCard palette={palette} label="Daily avg"
            value={`${(state.weekly.reduce((a, b) => a + b.ml, 0) / 7 / 1000).toFixed(1)} L`}
            sub="last 7 days" />
          <StatCard palette={palette} label="Goal hits"
            value={`${hits}/7`} sub="this week" />
          <StatCard palette={palette} label="Best day"
            value={`${(Math.max(...state.weekly.map((d) => d.ml)) / 1000).toFixed(1)} L`}
            sub="this week" />
          <StatCard palette={palette} label="Creatine"
            value="6/7" sub="days taken" />
        </View>
      </ScrollView>
    </View>
  );
}

function WeeklyChart({
  weekly, max, target, palette,
}: { weekly: AppState['weekly']; max: number; target: number; palette: Palette }) {
  const W = 320, H = 120, pad = 4;
  const n = weekly.length;
  const stepX = (W - pad * 2) / (n - 1);
  const points = weekly.map((d, i) => {
    const x = pad + i * stepX;
    const y = H - (d.ml / max) * H;
    return [x, y] as [number, number];
  });
  const path = points.reduce((acc, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = points[i - 1];
    const cx = (px + x) / 2;
    return `${acc} C${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
  }, '');
  const fillPath = `${path} L${pad + (n - 1) * stepX} ${H} L${pad} ${H} Z`;
  const targetY = H - (target / max) * H;

  return (
    <Svg viewBox={`0 0 ${W} ${H + 4}`} width="100%" height={130}>
      <Defs>
        <LinearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.blue} stopOpacity={0.28} />
          <Stop offset="1" stopColor={palette.blue} stopOpacity={0.04} />
        </LinearGradient>
        <LinearGradient id="trendStroke" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={palette.blue} />
          <Stop offset="1" stopColor={palette.blueDeep} />
        </LinearGradient>
      </Defs>
      <Line x1={pad} y1={targetY} x2={W - pad} y2={targetY}
        stroke={palette.inkMute} strokeWidth={1} strokeDasharray="3,4" opacity={0.4} />
      <SvgText x={W - pad} y={targetY - 4} textAnchor="end"
        fontSize={10} fontWeight="500" fill={palette.inkMute}>
        target
      </SvgText>
      <Path d={fillPath} fill="url(#trendFill)" />
      <Path d={path} stroke="url(#trendStroke)" strokeWidth={2} fill="none"
        strokeLinecap="round" strokeLinejoin="round" />
      {points.map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={i === n - 1 ? 4 : 2.5}
          fill={i === n - 1 ? palette.ink : '#fff'}
          stroke={i === n - 1 ? palette.ink : palette.blue}
          strokeWidth={1.5} />
      ))}
    </Svg>
  );
}

function StatCard({ palette, label, value, sub }: {
  palette: Palette; label: string; value: string; sub: string;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: palette.bgCard, borderColor: palette.hairline }]}>
      <Text style={[styles.statLbl, { color: palette.inkSoft }]}>{label}</Text>
      <Text style={[styles.statVal, { color: palette.ink }]}>{value}</Text>
      <Text style={[styles.statSub, { color: palette.inkMute }]}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20, paddingBottom: 8,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  title: { fontWeight: '700', fontSize: 15, letterSpacing: -0.1 },
  cap: { fontWeight: '500', fontSize: 14, letterSpacing: -0.05 },
  h1: { fontWeight: '700', fontSize: 34, letterSpacing: -1.2, marginTop: 4 },
  card: {
    margin: 16, marginTop: 16,
    paddingVertical: 20, paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dayStrip: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: 14, paddingHorizontal: 4,
  },
  dayItem: { alignItems: 'center', gap: 6 },
  dayCircle: {
    width: 26, height: 26, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
  },
  dayLabel: { fontSize: 11 },
  streakCard: {
    margin: 16, marginTop: 12,
    padding: 20, borderRadius: 22,
    overflow: 'hidden',
  },
  streakWatermark: { position: 'absolute', right: -10, bottom: -10, opacity: 0.18 },
  streakNum: { fontSize: 56, fontWeight: '700', letterSpacing: -2.5, lineHeight: 56 },
  streakLbl: { fontSize: 14, fontWeight: '500' },
  streakSub: { fontSize: 13, fontWeight: '500', marginTop: 4 },
  streakBadge: {
    alignSelf: 'flex-start', marginTop: 14,
    paddingVertical: 5, paddingHorizontal: 10,
    borderRadius: 8,
  },
  streakBadgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  statsGrid: {
    margin: 16, marginTop: 12,
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
  },
  statCard: {
    flexBasis: '48%', flexGrow: 1,
    padding: 14, borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  statLbl: { fontWeight: '500', fontSize: 12, letterSpacing: -0.05 },
  statVal: { fontWeight: '700', fontSize: 22, letterSpacing: -0.6, marginTop: 4 },
  statSub: { fontWeight: '500', fontSize: 11, marginTop: 2 },
});

import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, LayoutChangeEvent, useWindowDimensions,
} from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle, useSharedValue, withRepeat, withTiming, withSequence, Easing, runOnJS,
} from 'react-native-reanimated';

import { Palette } from '../theme';
import { AppState, Action } from '../state';
import { GlassCard } from '../components/GlassCard';
import { StreakPill } from '../components/StreakPill';
import { CreatinePill } from '../components/CreatinePill';
import { QuickAddButton } from '../components/QuickAddButton';
import { NumericTick } from '../components/NumericTick';
import { useTally } from '../components/useTally';
import { ChevronUp, MoreDots } from '../components/icons';
import type { Ripple } from '../components/WaterBackground';

type Props = {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  openScreen: (s: string) => void;
  emitRipple: (x: number, y: number, ml: number) => void;
  ticks: { id: number; amount: number; x: number; y: number }[];
  palette: Palette;
};

export function HomeScreen({ state, dispatch, openScreen, emitRipple, ticks, palette }: Props) {
  const { height: screenH } = useWindowDimensions();
  const [layout, setLayout] = useState({ w: 0, h: 0 });

  const pct = Math.min(1, state.drankMl / state.targetMl);
  const rawPct = state.drankMl / state.targetMl;
  const over = rawPct > 1;
  const goalHit = pct >= 0.9 && !over;
  const tallyMl = useTally(state.drankMl);
  const tallyRemainMl = useTally(Math.max(0, state.targetMl - state.drankMl));
  const drankL = (tallyMl / 1000).toFixed(1);
  const remainL = (tallyRemainMl / 1000).toFixed(1);
  const overByL = (Math.max(0, state.drankMl - state.targetMl) / 1000).toFixed(1);
  const targetL = (state.targetMl / 1000).toFixed(1);

  const surfaceY = layout.h * (1 - pct);
  const headerOnWater = surfaceY < 90;
  const greetingOnWater = surfaceY < 230;
  const numberOnWater = surfaceY < 350;

  // Drag-to-pour. Pan vertical; distance maps to ml proportional to height.
  // We commit live (state.drankMl updates as you drag) and emit a ripple on
  // release. Read mutable JS state via shared values so the worklet doesn't
  // capture stale closures across renders that fire mid-gesture.
  const startMl = useSharedValue(0);
  const lastMl = useSharedValue(0);
  const moved = useSharedValue(false);
  const drankMlSV = useSharedValue(state.drankMl);
  const targetMlSV = useSharedValue(state.targetMl);
  const heightSV = useSharedValue(layout.h);
  useEffect(() => { drankMlSV.value = state.drankMl; }, [state.drankMl]);
  useEffect(() => { targetMlSV.value = state.targetMl; }, [state.targetMl]);
  useEffect(() => { heightSV.value = layout.h; }, [layout.h]);

  const pan = Gesture.Pan()
    .onStart(() => {
      'worklet';
      startMl.value = drankMlSV.value;
      lastMl.value = drankMlSV.value;
      moved.value = false;
    })
    .onUpdate((e) => {
      'worklet';
      const dy = -e.translationY; // up is positive
      if (!moved.value && Math.abs(dy) < 6) return;
      moved.value = true;
      const h = Math.max(1, heightSV.value);
      const dragRatio = dy / h;
      const dml = dragRatio * targetMlSV.value;
      const next = Math.max(0, Math.min(targetMlSV.value * 1.2, startMl.value + dml));
      const rounded = Math.round(next / 10) * 10;
      if (rounded !== lastMl.value) {
        lastMl.value = rounded;
        runOnJS(dispatch)({ type: 'setDrank', ml: rounded });
      }
    })
    .onEnd((e) => {
      'worklet';
      if (!moved.value) return;
      const delta = lastMl.value - startMl.value;
      if (Math.abs(delta) >= 30) {
        runOnJS(emitRipple)(e.absoluteX, e.absoluteY, delta);
      }
    });

  const [hint, setHint] = useState(true);
  useEffect(() => {
    if (state.drankMl > 100) setHint(false);
  }, [state.drankMl]);

  const handleQuickAdd = (ml: number, e: { pageX: number; pageY: number }) => {
    emitRipple(e.pageX, e.pageY, ml);
    dispatch({ type: 'log', ml });
  };

  const greet = () => {
    const h = new Date().getHours();
    if (h < 11) return 'Good morning';
    if (h < 17) return 'Hydrate steady';
    return 'Evening flow';
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== layout.w || height !== layout.h) setLayout({ w: width, h: height });
  };

  const heroColor = over ? palette.warn : (numberOnWater ? '#fff' : palette.ink);
  const heroMute = over ? palette.warn : (numberOnWater ? 'rgba(255,255,255,0.75)' : palette.inkSoft);

  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout}>
      {/* Drag layer — full-screen, sits below interactive UI (zIndex: 2). */}
      <GestureDetector gesture={pan}>
        <Animated.View style={[StyleSheet.absoluteFill, { zIndex: 2 }]} />
      </GestureDetector>

      {/* Drag hint */}
      {hint && state.drankMl < 100 && (
        <DragHint palette={palette} />
      )}

      {/* Top row */}
      <View style={[styles.topRow, { top: 62 }]}>
        <StreakPill
          streak={state.streak}
          freezeUsed={state.freezeUsed}
          milestone={state.streak > 0 && state.streak % 7 === 0 && !state.freezeUsed}
          onWater={headerOnWater}
          onPress={() => openScreen('trends')}
          palette={palette}
        />
        <Pressable
          onPress={() => openScreen('settings')}
          style={[styles.menuBtn, {
            backgroundColor: headerOnWater ? 'rgba(255,255,255,0.22)' : palette.chipBg,
          }]}
        >
          <MoreDots color={headerOnWater ? '#fff' : palette.ink} />
        </Pressable>
      </View>

      {/* Hero block — greeting + big number */}
      <View pointerEvents="none" style={styles.hero}>
        <Text style={[styles.greet, { color: greetingOnWater ? 'rgba(255,255,255,0.82)' : palette.inkSoft }]}>
          {greet()}
        </Text>

        <View style={styles.heroRow}>
          <Text style={[styles.heroBig, { color: heroColor }]}>{drankL}</Text>
          <Text style={[styles.heroUnit, { color: heroColor }]}>L</Text>
        </View>

        <Text style={[styles.heroSub, {
          color: heroMute,
          fontWeight: over ? '700' : '500',
        }]}>
          {over
            ? `Over by ${overByL} L — ease up`
            : (goalHit ? 'Hydrated.' : `${remainL} L to ${targetL} L`)}
        </Text>
      </View>

      {/* Creatine pill */}
      <View style={styles.creatineWrap} pointerEvents="box-none">
        <CreatinePill
          taken={state.creatineTaken}
          dose={state.creatineDose}
          onWater={surfaceY < 336}
          onPress={() => dispatch({ type: 'toggleCreatine' })}
          palette={palette}
        />
      </View>

      {/* Goal hit ribbon */}
      {goalHit && (
        <View style={styles.goalRibbon} pointerEvents="box-none">
          <Pressable
            onPress={() => openScreen('celebration')}
            style={[styles.ribbonBtn, { backgroundColor: 'rgba(255,255,255,0.92)' }]}
          >
            <View style={[styles.ribbonDot, { backgroundColor: palette.blue }]} />
            <Text style={[styles.ribbonText, { color: palette.ink }]}>Today's goal hit</Text>
          </Pressable>
        </View>
      )}

      {/* Frosted card + quick-add buttons */}
      <View style={styles.quickWrap} pointerEvents="box-none">
        <GlassCard palette={palette} style={{ padding: 16 }}>
          <View style={styles.quickHeader}>
            <Text style={[styles.quickTitle, { color: palette.ink }]}>Quick add</Text>
            <Pressable onPress={() => {}}>
              <Text style={[styles.quickCustom, { color: palette.blue }]}>Custom</Text>
            </Pressable>
          </View>
          <View style={styles.quickRow}>
            <QuickAddButton kind="glass" label="Glass" ml={250}
              onPress={(e) => handleQuickAdd(250, e)} onWater={false} palette={palette} />
            <QuickAddButton kind="bottle" label="Bottle" ml={500}
              onPress={(e) => handleQuickAdd(500, e)} onWater={false} palette={palette} />
            <QuickAddButton kind="shaker" label="Shaker" ml={700}
              onPress={(e) => handleQuickAdd(700, e)} onWater={false} palette={palette} />
          </View>
        </GlassCard>
      </View>

      {/* Numeric ticks */}
      {ticks.map((t) => (
        <NumericTick key={t.id} amount={t.amount} x={t.x} y={t.y} />
      ))}
    </View>
  );
}

function DragHint({ palette }: { palette: Palette }) {
  const offset = useSharedValue(0);
  useEffect(() => {
    offset.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, []);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
    opacity: 0.55 + Math.abs(offset.value) / 10 * 0.45,
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.hint, style]}
    >
      <ChevronUp color={palette.ink} opacity={0.55} />
      <Text style={[styles.hintLabel, { color: palette.inkSoft }]}>Drag up to pour</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    position: 'absolute',
    left: 20, right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  menuBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  hero: {
    position: 'absolute',
    top: 140, left: 24, right: 24,
    alignItems: 'center',
    zIndex: 5,
  },
  heroRow: { flexDirection: 'row', alignItems: 'flex-end' },
  greet: { fontWeight: '500', fontSize: 17, letterSpacing: -0.1, marginBottom: 8 },
  heroBig: { fontWeight: '700', fontSize: 84, letterSpacing: -2.6, lineHeight: 84 },
  heroUnit: { fontWeight: '700', fontSize: 42, marginLeft: 4, marginBottom: 8 },
  heroSub: { fontSize: 18, marginTop: 12, letterSpacing: -0.1 },
  creatineWrap: {
    position: 'absolute',
    top: 320, left: 0, right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  goalRibbon: {
    position: 'absolute',
    top: 360, left: 0, right: 0,
    alignItems: 'center',
    zIndex: 4,
  },
  ribbonBtn: {
    paddingVertical: 8, paddingHorizontal: 16,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ribbonDot: { width: 6, height: 6, borderRadius: 3 },
  ribbonText: { fontWeight: '700', fontSize: 13 },
  quickWrap: {
    position: 'absolute',
    left: 16, right: 16, bottom: 60,
    zIndex: 6,
  },
  quickHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: 12,
  },
  quickTitle: { fontWeight: '700', fontSize: 13, letterSpacing: -0.1 },
  quickCustom: { fontWeight: '700', fontSize: 13 },
  quickRow: { flexDirection: 'row', gap: 10 },
  hint: {
    position: 'absolute',
    left: 0, right: 0, bottom: 220,
    alignItems: 'center',
    zIndex: 3,
  },
  hintLabel: {
    fontWeight: '500', fontSize: 13, marginTop: 6,
    letterSpacing: 0.1,
  },
});

import React, { useEffect, useReducer, useRef, useState } from 'react';
import { View, StyleSheet, StatusBar, Pressable, Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { DeviceMotion } from 'expo-sensors';
import { useColorScheme } from 'react-native';

import { usePalette } from './src/theme';
import { reducer, makeInitialState } from './src/state';
import { WaterBackground, Ripple } from './src/components/WaterBackground';
import { HomeScreen } from './src/screens/HomeScreen';
import { TrendsScreen } from './src/screens/TrendsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { CelebrationScreen } from './src/screens/CelebrationScreen';

type Screen = 'home' | 'trends' | 'settings' | 'celebration';

export default function App() {
  const sysScheme = useColorScheme();
  const [dark, setDark] = useState(sysScheme === 'dark');
  const palette = usePalette(dark);

  const [state, dispatch] = useReducer(reducer, undefined, () => makeInitialState({}));
  const [screen, setScreen] = useState<Screen>('home');
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [ticks, setTicks] = useState<{ id: number; amount: number; x: number; y: number }[]>([]);
  const rippleId = useRef(0);

  // Device tilt — gamma axis (rotation around screen Y).
  // expo-sensors DeviceMotion gives rotation in radians; clamp to ±15°.
  const [tiltDeg, setTiltDeg] = useState(0);
  useEffect(() => {
    let sub: { remove: () => void } | undefined;
    let active = true;
    (async () => {
      try {
        const ok = await DeviceMotion.isAvailableAsync();
        if (!ok || !active) return;
        await DeviceMotion.setUpdateInterval(16);
        sub = DeviceMotion.addListener((data) => {
          if (!active) return;
          const gamma = data.rotation?.gamma ?? 0; // radians, left/right
          const deg = gamma * (180 / Math.PI);
          const clamped = Math.max(-15, Math.min(15, deg * 1.2));
          setTiltDeg(clamped);
        });
      } catch (_) {
        // sensor not available — leave tilt at 0
      }
    })();
    return () => { active = false; sub?.remove(); };
  }, []);

  const emitRipple = (x: number, y: number, ml: number) => {
    const id = ++rippleId.current;
    setRipples((rs) => [...rs, { id, x, y, t: Date.now() }]);
    setTimeout(() => setRipples((rs) => rs.filter((r) => r.id !== id)), 1000);
    setTicks((ts) => [...ts, { id, amount: ml, x, y }]);
    setTimeout(() => setTicks((ts) => ts.filter((tt) => tt.id !== id)), 1500);
  };

  const showWater = screen === 'home' || screen === 'celebration';
  const waterFill = screen === 'celebration'
    ? 1
    : screen === 'home'
      ? Math.min(1, state.drankMl / state.targetMl)
      : 0;

  // Milestone glow: every 7-day streak. Always on for Celebration.
  const milestoneActive =
    screen === 'celebration' || (state.streak > 0 && state.streak % 7 === 0);

  const openScreen = (s: string) => setScreen(s as Screen);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={[styles.root, { backgroundColor: palette.bg }]}>
        <StatusBar
          barStyle={
            // Status bar text color — white when water sits high (covers the
            // top), or follows scheme otherwise.
            (showWater && waterFill > 0.85) || (showWater && screen === 'celebration')
              ? 'light-content'
              : (dark ? 'light-content' : 'dark-content')
          }
        />

        {/* Background layer — water on supported screens, plain bg otherwise. */}
        {showWater ? (
          <WaterBackground
            levelPct={waterFill}
            ripples={ripples}
            frozen={state.freezeUsed}
            tiltDeg={tiltDeg}
            milestone={milestoneActive}
            palette={palette}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }]} />
        )}

        {/* Screen content */}
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {screen === 'home' && (
            <HomeScreen
              state={state} dispatch={dispatch} openScreen={openScreen}
              emitRipple={emitRipple} ticks={ticks} palette={palette}
            />
          )}
          {screen === 'trends' && (
            <TrendsScreen state={state} openScreen={openScreen} palette={palette} />
          )}
          {screen === 'settings' && (
            <SettingsScreen state={state} dispatch={dispatch} openScreen={openScreen} palette={palette} />
          )}
          {screen === 'celebration' && (
            <CelebrationScreen state={state} openScreen={openScreen} palette={palette} />
          )}
        </View>

        {/* Dev: dark mode toggle floating in the corner. Tap to flip. */}
        <Pressable
          onPress={() => setDark((d) => !d)}
          style={[styles.devToggle, {
            backgroundColor: dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
          }]}
        >
          <Text style={[styles.devToggleText, { color: palette.ink }]}>{dark ? '☾' : '☀'}</Text>
        </Pressable>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  devToggle: {
    position: 'absolute',
    bottom: 24, right: 16,
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    zIndex: 100,
  },
  devToggleText: { fontWeight: '700', fontSize: 16 },
});

// Hydra's signature: phone-as-glass water with calm sine waves.
// Ported from water.jsx — uses react-native-svg + reanimated instead of
// HTML canvas. Path strings rebuild on every UI-thread frame via
// `useAnimatedProps`, so wave motion stays at 60fps without crossing the
// bridge.

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, LayoutChangeEvent } from 'react-native';
import Svg, {
  Path, Defs, LinearGradient, Stop, Circle, G, Rect,
} from 'react-native-svg';
import Animated, {
  useSharedValue, useAnimatedProps, useFrameCallback,
} from 'react-native-reanimated';

import { Palette } from '../theme';

const APath = Animated.createAnimatedComponent(Path);
const AG = Animated.createAnimatedComponent(G);

export type Ripple = { id: number; x: number; y: number; t: number };

type Props = {
  levelPct: number;
  ripples: Ripple[];
  frozen?: boolean;
  tiltDeg?: number;
  milestone?: boolean;
  palette: Palette;
};

// Mix two RGB hex bytes by t∈[0,1].
function mix(a: number, b: number, t: number) { return Math.round(a + (b - a) * t); }

// Compute the gradient stops based on freeze + milestone amounts.
// liquid: #1E88C7 → #0E5A8A   ice: #BFE3F2 → #6FAFD1   ember: #F4A340 → #C2541E
function gradientStops(fz: number, ms: number) {
  const baseTopR = mix(0x1E, 0xBF, fz), baseTopG = mix(0x88, 0xE3, fz), baseTopB = mix(0xC7, 0xF2, fz);
  const baseBotR = mix(0x0E, 0x6F, fz), baseBotG = mix(0x5A, 0xAF, fz), baseBotB = mix(0x8A, 0xD1, fz);
  const topR = mix(baseTopR, 0xF4, ms), topG = mix(baseTopG, 0xA3, ms), topB = mix(baseTopB, 0x40, ms);
  const botR = mix(baseBotR, 0xC2, ms), botG = mix(baseBotG, 0x54, ms), botB = mix(baseBotB, 0x1E, ms);
  return {
    top: `rgb(${topR},${topG},${topB})`,
    bot: `rgb(${botR},${botG},${botB})`,
  };
}

export function WaterBackground({
  levelPct,
  ripples,
  frozen = false,
  tiltDeg = 0,
  milestone = false,
  palette,
}: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width !== size.w || height !== size.h) setSize({ w: width, h: height });
  };

  // Targets and rendered values. Targets follow props; rendered eases each frame.
  const levelT = useSharedValue(levelPct);
  const frozenT = useSharedValue(frozen ? 1 : 0);
  const milestoneT = useSharedValue(milestone ? 1 : 0);
  const tiltT = useSharedValue(tiltDeg);

  const levelR = useSharedValue(levelPct);
  const frozenR = useSharedValue(frozen ? 1 : 0);
  const milestoneR = useSharedValue(milestone ? 1 : 0);
  const tiltR = useSharedValue(tiltDeg);

  const time = useSharedValue(0);

  useEffect(() => { levelT.value = levelPct; }, [levelPct]);
  useEffect(() => { frozenT.value = frozen ? 1 : 0; }, [frozen]);
  useEffect(() => { milestoneT.value = milestone ? 1 : 0; }, [milestone]);
  useEffect(() => { tiltT.value = tiltDeg; }, [tiltDeg]);

  useFrameCallback((info) => {
    'worklet';
    const dt = (info.timeSincePreviousFrame ?? 16) / 1000;
    time.value += dt;
    levelR.value += (levelT.value - levelR.value) * 0.08;
    frozenR.value += (frozenT.value - frozenR.value) * 0.06;
    milestoneR.value += (milestoneT.value - milestoneR.value) * 0.04;
    tiltR.value += (tiltT.value - tiltR.value) * 0.12;
  }, true);

  const W = size.w, H = size.h;

  // Gradient changes infrequently (only on freeze/milestone toggle).
  // Drive it from React state, not the reanimated frame loop, so we can
  // use plain SVG `Stop`s without animated-prop gymnastics.
  const fzTarget = frozen ? 1 : 0;
  const msTarget = milestone && !frozen ? 1 : 0;
  // We don't ease the gradient's color — mode swap is rare enough that a
  // hard cut works; the wave gradient is set against the much-slower
  // dispatched freeze tween, which is dominated by the wave motion anyway.
  const stops = gradientStops(fzTarget, msTarget);

  const backWaveProps = useAnimatedProps(() => {
    'worklet';
    if (W === 0 || H === 0) return { d: '' } as any;
    const fz = frozenR.value;
    const fillH = levelR.value * H;
    const surfaceY = H - fillH;
    const tiltRad = (tiltR.value * Math.PI / 180) * (1 - fz * 0.9);
    const slope = Math.tan(tiltRad);
    const cx = W / 2;
    const atOrOver = levelT.value >= 1;
    const motionFactor = atOrOver ? 0 : 1;
    const stillness = (1 - fz * 0.92) * motionFactor;

    const bA = 6 * stillness;
    const bL = 1.7;
    const bS = 0.35 * stillness;
    const t = time.value;

    let d = `M0 ${H}`;
    d += ` L0 ${surfaceY + bA + (0 - cx) * slope}`;
    const step = 8;
    for (let x = 0; x <= W; x += step) {
      const y = surfaceY + Math.sin(x / (W / bL) * Math.PI * 2 + t * bS) * bA + (x - cx) * slope;
      d += ` L${x} ${y}`;
    }
    d += ` L${W} ${H} Z`;
    return { d } as any;
  }, [W, H]);

  const frontWaveProps = useAnimatedProps(() => {
    'worklet';
    if (W === 0 || H === 0) return { d: '', opacity: 0 } as any;
    const fz = frozenR.value;
    const fillH = levelR.value * H;
    const surfaceY = H - fillH;
    const tiltRad = (tiltR.value * Math.PI / 180) * (1 - fz * 0.9);
    const slope = Math.tan(tiltRad);
    const cx = W / 2;
    const atOrOver = levelT.value >= 1;
    const motionFactor = atOrOver ? 0 : 1;
    const stillness = (1 - fz * 0.92) * motionFactor;
    if (stillness < 0.15) return { d: '', opacity: 0 } as any;

    const fA = 4 * stillness;
    const fL = 2.4;
    const fS = 0.55 * stillness;
    const t = time.value;

    let d = `M0 ${H}`;
    const step = 8;
    for (let x = 0; x <= W; x += step) {
      const y = surfaceY + Math.sin(x / (W / fL) * Math.PI * 2 + t * fS + 1.2) * fA - 2 + (x - cx) * slope;
      d += ` L${x} ${y}`;
    }
    d += ` L${W} ${H} Z`;
    return { d, opacity: 0.10 * stillness } as any;
  }, [W, H]);

  const surfaceStrokeProps = useAnimatedProps(() => {
    'worklet';
    if (W === 0 || H === 0) return { d: '', opacity: 0, strokeWidth: 1 } as any;
    const fz = frozenR.value;
    const fillH = levelR.value * H;
    const surfaceY = H - fillH;
    const tiltRad = (tiltR.value * Math.PI / 180) * (1 - fz * 0.9);
    const slope = Math.tan(tiltRad);
    const cx = W / 2;
    const atOrOver = levelT.value >= 1;
    const motionFactor = atOrOver ? 0 : 1;
    const stillness = (1 - fz * 0.92) * motionFactor;

    const bA = 6 * stillness;
    const bL = 1.7;
    const bS = 0.35 * stillness;
    const t = time.value;

    let d = '';
    const step = 8;
    for (let x = 0; x <= W; x += step) {
      const y = surfaceY + Math.sin(x / (W / bL) * Math.PI * 2 + t * bS) * bA + (x - cx) * slope;
      d += (x === 0 ? `M${x} ${y}` : ` L${x} ${y}`);
    }
    return {
      d,
      opacity: 0.45 * stillness + 0.55 * fz,
      strokeWidth: 1 + fz * 0.8,
    } as any;
  }, [W, H]);

  // Milestone bloom — pulsing opacity on a static bloom shape.
  const bloomGroupProps = useAnimatedProps(() => {
    'worklet';
    const fz = frozenR.value;
    const ms = milestoneR.value * (1 - fz);
    const pulse = 0.75 + 0.25 * Math.sin(time.value * 1.2);
    return { opacity: ms * pulse } as any;
  });

  if (W === 0 || H === 0) {
    return (
      <View
        style={[StyleSheet.absoluteFillObject, { backgroundColor: palette.bg }]}
        onLayout={onLayout}
      />
    );
  }

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFillObject, { backgroundColor: palette.bg, overflow: 'hidden' }]}
      onLayout={onLayout}
    >
      <Svg width={W} height={H}>
        <Defs>
          <LinearGradient id="hydraWater" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={stops.top} stopOpacity={1} />
            <Stop offset="1" stopColor={stops.bot} stopOpacity={1} />
          </LinearGradient>
          {/* Bloom uses three concentric circles with decreasing opacity to
              simulate a radial gradient — react-native-svg's RadialGradient
              fill-bbox quirks make a manually composed bloom more reliable. */}
        </Defs>

        <APath animatedProps={backWaveProps} fill="url(#hydraWater)" />
        <APath animatedProps={frontWaveProps} fill="#ffffff" />
        <APath animatedProps={surfaceStrokeProps} stroke="#ffffff" fill="none" />

        {/* Milestone bloom — three stacked circles approximate the radial. */}
        <AG animatedProps={bloomGroupProps}>
          <BloomShape W={W} H={H} levelR={levelR} />
        </AG>

        {/* Ripples on top */}
        {ripples.map((r) => <RippleCircles key={r.id} ripple={r} />)}
      </Svg>
    </View>
  );
}

// The bloom is three concentric semi-transparent circles whose center
// follows the waterline. We can't do a radial-gradient fill that rebuilds
// each frame, so we animate the cy of three plain circles. Approximation
// of the canvas radial bloom — close enough for the calm pulse.
const ACircle = Animated.createAnimatedComponent(Circle);
function BloomShape({ W, H, levelR }: { W: number; H: number; levelR: any }) {
  const r1 = Math.min(W * 0.9, 320);
  const cyProps1 = useAnimatedProps(() => {
    'worklet';
    return { cy: H - levelR.value * H } as any;
  }, [H]);
  const cyProps2 = useAnimatedProps(() => {
    'worklet';
    return { cy: H - levelR.value * H } as any;
  }, [H]);
  const cyProps3 = useAnimatedProps(() => {
    'worklet';
    return { cy: H - levelR.value * H } as any;
  }, [H]);
  return (
    <>
      <ACircle cx={W / 2} r={r1} fill="rgba(244,140,60,0.05)" animatedProps={cyProps1} />
      <ACircle cx={W / 2} r={r1 * 0.6} fill="rgba(255,176,90,0.16)" animatedProps={cyProps2} />
      <ACircle cx={W / 2} r={r1 * 0.3} fill="rgba(255,176,90,0.40)" animatedProps={cyProps3} />
    </>
  );
}

// Ripples — JS-thread RAF; short-lived (under 1s).
function RippleCircles({ ripple }: { ripple: Ripple }) {
  const [age, setAge] = useState(0);
  useEffect(() => {
    let raf = 0;
    let cancelled = false;
    const tick = () => {
      const a = (Date.now() - ripple.t) / 900;
      if (cancelled) return;
      setAge(a);
      if (a < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelled = true; cancelAnimationFrame(raf); };
  }, [ripple.t]);
  if (age >= 1) return null;
  const r = 8 + age * 90;
  const op = (1 - age) * 0.55;
  return (
    <G opacity={op}>
      <Circle cx={ripple.x} cy={ripple.y} r={r} stroke="#fff" strokeWidth={1.2} fill="none" />
      <Circle cx={ripple.x} cy={ripple.y} r={r * 0.6} stroke="rgba(255,255,255,0.7)" strokeWidth={1} fill="none" />
    </G>
  );
}

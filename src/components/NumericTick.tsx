// Drifts up + fades after a quick-add or release. Lives at z-index over the
// water layer.

import React, { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';

type Props = { amount: number; x: number; y: number };

export function NumericTick({ amount, x, y }: Props) {
  const age = useSharedValue(0);
  useEffect(() => {
    age.value = withTiming(1, { duration: 1400, easing: Easing.out(Easing.cubic) });
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: (1 - age.value) * 0.95,
    transform: [{ translateY: -age.value * 32 }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.tick,
        { left: x - 30, top: y - 20 },
        style,
      ]}
    >
      <Text style={styles.text}>+{amount}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tick: {
    position: 'absolute',
    width: 60,
    alignItems: 'center',
    zIndex: 50,
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 22,
    textShadowColor: 'rgba(15,40,60,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
    letterSpacing: -0.3,
  },
});

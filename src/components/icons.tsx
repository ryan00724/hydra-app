// Hydra icons — drawn as react-native-svg primitives. Ported from shared.jsx.

import React from 'react';
import Svg, { Path, Circle, Line } from 'react-native-svg';

type VesselKind = 'glass' | 'bottle' | 'shaker' | 'creatine';

export function VesselIcon({
  kind,
  size = 32,
  color = '#0F1417',
  fill = false,
}: {
  kind: VesselKind;
  size?: number;
  color?: string;
  fill?: boolean;
}) {
  const stroke = color;
  const sw = 1.6;
  const fillTrans = fill ? color + '33' : 'none';
  if (kind === 'glass') {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Path
          d="M9 6 h14 l-1.5 20 a3 3 0 0 1 -3 2.6 h-5 a3 3 0 0 1 -3 -2.6 z"
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={fillTrans}
        />
        {fill && (
          <Path
            d="M10.4 14 h11.2 l-1.1 12 a2 2 0 0 1 -2 1.6 h-5 a2 2 0 0 1 -2 -1.6 z"
            fill={color}
            opacity={0.85}
          />
        )}
      </Svg>
    );
  }
  if (kind === 'bottle') {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Path d="M13 3 h6 v3 h-6 z" stroke={stroke} strokeWidth={sw} fill="none" />
        <Path
          d="M12 6 h8 l1 4 a4 4 0 0 1 1 2.6 V25 a4 4 0 0 1 -4 4 h-4 a4 4 0 0 1 -4 -4 V12.6 a4 4 0 0 1 1 -2.6 z"
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={fillTrans}
        />
        {fill && (
          <Path
            d="M11.2 14 h9.6 V25 a3 3 0 0 1 -3 3 h-3.6 a3 3 0 0 1 -3 -3 z"
            fill={color}
            opacity={0.85}
          />
        )}
      </Svg>
    );
  }
  if (kind === 'shaker') {
    return (
      <Svg width={size} height={size} viewBox="0 0 32 32">
        <Path d="M11 4 h10 v3 h-10 z" stroke={stroke} strokeWidth={sw} fill="none" />
        <Path d="M10 7 h12 v3 h-12 z" stroke={stroke} strokeWidth={sw} fill="none" />
        <Path
          d="M11 10 h10 v17 a3 3 0 0 1 -3 3 h-4 a3 3 0 0 1 -3 -3 z"
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={fillTrans}
        />
        {fill && (
          <Path
            d="M11 17 h10 v10 a3 3 0 0 1 -3 3 h-4 a3 3 0 0 1 -3 -3 z"
            fill={color}
            opacity={0.85}
          />
        )}
        <Path d="M13 13 h6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
      </Svg>
    );
  }
  // creatine — small plus inside circle
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Circle cx={16} cy={16} r={11} stroke={stroke} strokeWidth={sw} fill="none" />
      <Line x1={11} y1={16} x2={21} y2={16} stroke={stroke} strokeWidth={1.6} strokeLinecap="round" />
      <Line x1={16} y1={11} x2={16} y2={21} stroke={stroke} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

export function WaveGlyph({
  width = 22,
  color = '#1E88C7',
  strokeWidth = 1.4,
}: { width?: number; color?: string; strokeWidth?: number }) {
  return (
    <Svg width={width} height={width * 0.5} viewBox="0 0 22 11" fill="none">
      <Path
        d="M1 6 Q4 2 7 6 T13 6 T19 6 T21 6"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

export function Drop({
  size = 16,
  color = '#1E88C7',
  filled = true,
}: { size?: number; color?: string; filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Path
        d="M8 1.5 C 4 6.5, 2.5 9, 2.5 11 a 5.5 5.5 0 0 0 11 0 c 0 -2 -1.5 -4.5 -5.5 -9.5 z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.2}
      />
    </Svg>
  );
}

export function Snowflake({
  size = 16,
  color = '#1E88C7',
}: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <Path
        d="M8 1 V15 M1 8 H15 M3 3 L13 13 M13 3 L3 13"
        stroke={color}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
      <Circle cx={8} cy={8} r={1.4} fill={color} />
    </Svg>
  );
}

export function Check({
  size = 10,
  color = '#fff',
}: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 10 10">
      <Path
        d="M2 5 L4.2 7.2 L8 3"
        stroke={color}
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronLeft({
  color = '#0F1417',
}: { color?: string }) {
  return (
    <Svg width={10} height={16} viewBox="0 0 10 16">
      <Path
        d="M8 2 L2 8 L8 14"
        stroke={color}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronRight({
  color = 'rgba(15,20,23,0.4)',
}: { color?: string }) {
  return (
    <Svg width={6} height={10} viewBox="0 0 6 10">
      <Path
        d="M1 1 L5 5 L1 9"
        stroke={color}
        strokeWidth={1.5}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MoreDots({
  color = '#0F1417',
}: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18">
      <Circle cx={9} cy={4} r={1.6} fill={color} />
      <Circle cx={9} cy={9} r={1.6} fill={color} />
      <Circle cx={9} cy={14} r={1.6} fill={color} />
    </Svg>
  );
}

export function Close({
  color = '#fff',
  size = 12,
}: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 12 12">
      <Path d="M2 2 L10 10 M10 2 L2 10" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function ChevronUp({
  color = '#0F1417',
  opacity = 0.55,
}: { color?: string; opacity?: number }) {
  return (
    <Svg width={22} height={14} viewBox="0 0 22 14" fill="none">
      <Path
        d="M2 11 L11 3 L20 11"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={opacity}
      />
    </Svg>
  );
}

export function ShareIcon({ color = '#fff' }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
      <Path
        d="M7 1 V9 M4 4 L7 1 L10 4 M2 9 V12 a1 1 0 0 0 1 1 h8 a1 1 0 0 0 1 -1 V9"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// Hydra theme tokens — ported from shared.jsx HC palettes.

export type Palette = {
  ink: string;
  inkSoft: string;
  inkMute: string;
  bg: string;
  bgCard: string;
  blue: string;
  blueDeep: string;
  warn: string;
  hairline: string;
  onWater: string;
  onWaterSoft: string;
  onWaterMute: string;
  glassBg: string;
  glassBgIntense: string;
  glassBorder: string;
  chipBg: string;
  chipBgStrong: string;
};

export const H_LIGHT: Palette = {
  ink: '#0F1417',
  inkSoft: 'rgba(15,20,23,0.62)',
  inkMute: 'rgba(15,20,23,0.40)',
  bg: '#FAF9F7',
  bgCard: '#FFFFFF',
  blue: '#1E88C7',
  blueDeep: '#0E5A8A',
  warn: '#D9434E',
  hairline: 'rgba(15,20,23,0.08)',
  onWater: 'rgba(255,255,255,0.96)',
  onWaterSoft: 'rgba(255,255,255,0.72)',
  onWaterMute: 'rgba(255,255,255,0.50)',
  glassBg: 'rgba(255,255,255,0.62)',
  glassBgIntense: 'rgba(255,255,255,0.78)',
  glassBorder: 'rgba(255,255,255,0.85)',
  chipBg: 'rgba(15,20,23,0.05)',
  chipBgStrong: 'rgba(255,255,255,0.85)',
};

export const H_DARK: Palette = {
  ink: '#F2F4F6',
  inkSoft: 'rgba(242,244,246,0.66)',
  inkMute: 'rgba(242,244,246,0.42)',
  bg: '#0B1318',
  bgCard: '#141C22',
  blue: '#4FB3E8',
  blueDeep: '#0E5A8A',
  warn: '#FF6B73',
  hairline: 'rgba(242,244,246,0.10)',
  onWater: 'rgba(255,255,255,0.96)',
  onWaterSoft: 'rgba(255,255,255,0.72)',
  onWaterMute: 'rgba(255,255,255,0.50)',
  glassBg: 'rgba(20,28,34,0.60)',
  glassBgIntense: 'rgba(20,28,34,0.78)',
  glassBorder: 'rgba(255,255,255,0.10)',
  chipBg: 'rgba(255,255,255,0.07)',
  chipBgStrong: 'rgba(255,255,255,0.10)',
};

export const Font = {
  // Nunito isn't bundled by default — we fall back to the iOS rounded system
  // font (San Francisco Rounded). Both are friendly + geometric.
  family: 'System',
};

import { useMemo } from 'react';
export function usePalette(dark: boolean): Palette {
  return useMemo(() => (dark ? H_DARK : H_LIGHT), [dark]);
}

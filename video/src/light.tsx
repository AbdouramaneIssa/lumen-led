import {interpolate} from 'remotion';
import art from '../../art.js';

export const A = art as unknown as {
  L: Record<string, (c?: string) => string>; at: (x: number, y: number, s: number, g: string) => string;
  sofa: (x: number, y: number, s: number) => string; plant: (x: number, y: number, s: number) => string;
  lamp: (k: string, b: string) => string;
};
export const C = {o: '#ff390c', n: '#002366', g: '#edf0f3', b: '#1f45e4', nuit: '#000d2b'};
export const MONO = '"JetBrains Mono", monospace';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* Un néon qui démarre : deux hésitations, puis plein feu. */
export const allume = (f: number, at: number) => interpolate(f - at, [0, 1, 3, 5, 7, 9, 13], [0, 0.9, 0.15, 1, 0.45, 0.8, 1], clamp);
export const eteint = (f: number, at: number) => interpolate(f - at, [0, 4], [1, 0], clamp);

const stops = (id: string, a: string, b: string, x2 = 1, y2 = 1) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
);
export const Defs = () => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <style>{'.li{opacity:var(--lit,1)}'}</style>
    <defs>
      <radialGradient id="glow"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".35" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      {stops('or', '#ff6a45', '#c92600', 1, 0)}{stops('nv', '#1b4390', '#00143c', 1, 0)}{stops('wh', '#ffffff', '#c4cdd9', 1, 0)}
      {stops('bgn', '#0b3a94', '#001a4d')}{stops('bgb', '#3d61f2', '#1836bd')}{stops('bgl', '#edf0f3', '#d5dce5', 0)}
    </defs>
  </svg>
);
/* Un groupe SVG dessiné par le site, avec sa propre intensité lumineuse */
export const G = ({html, lit = 1, rot = 0, ox = 0, oy = 0, y = 0}: {html: string; lit?: number; rot?: number; ox?: number; oy?: number; y?: number}) => (
  <g transform={`translate(0 ${y}) rotate(${rot} ${ox} ${oy})`} style={{'--lit': lit} as React.CSSProperties} dangerouslySetInnerHTML={{__html: html}} />
);

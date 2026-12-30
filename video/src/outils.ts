import {Easing, interpolate} from 'remotion';
export const C = {o: '#ff390c', n: '#002366', b: '#1f45e4', g: '#edf0f3', nuit: '#000d2b'};
export const MONO = '"JetBrains Mono", monospace';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** Une LED qui démarre : deux hésitations, puis la pleine lumière */
export const allume = (f: number, at: number) => interpolate(f - at, [0, 1, 3, 5, 7, 9, 14], [0, 0.8, 0.15, 0.9, 0.4, 0.85, 1], clamp);
export const out = Easing.bezier(0.16, 1, 0.3, 1), io = Easing.bezier(0.65, 0, 0.35, 1);
export const ramp = (f: number, a: number, b: number, from: number, to: number, easing = out) => interpolate(f, [a, b], [from, to], {...clamp, easing});

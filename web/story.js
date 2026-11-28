// Shot plan for "Why Is the Sky Blue, Not Green?" (#8) — timed to voice.mp3 (88.19 s, 30 fps).
// Narration: Brian v1 take cut at sentence boundaries (rainbow list, "something strange happens",
// "Three reasons." removed). Phrases: 0 "Look up." 0.00-0.41 | 1 "The sky is blue." 0.94-1.83 |
// 2 "But why blue, and not green?" 2.40-3.85 | 3 "Sunlight looks white." 4.38-5.50 |
// 4 "But white light is a crowd." 6.05-7.52 | 5 "It is every colour," 7.97-9.00 |
// 6 "travelling together." 9.45-10.35 | 7 "And the air is full of tiny molecules," 11.06-12.94 |
// 8 "far too small to see." 13.29-14.60 | 9 "Nitrogen," 15.15-15.86 | 10 "oxygen," 16.00-16.70 |
// 11 "billions of them," 16.88-17.72 | 12 "floating above your head." 18.01-19.14 |
// 13 "When sunlight hits them," 19.64-21.09 | 14 "the molecules scatter the light," 21.39-22.88 |
// 15 "bouncing it in every direction." 23.20-24.52 | 16 "But they do not scatter every colour equally." 25.10-27.18 |
// 17 "Blue light is scattered about four and a half times more strongly than red." 27.85-31.33 |
// 18 "Think of it like waves hitting a crowd." 31.90-33.77 | 19 "The short," 34.27-34.74 |
// 20 "fast waves trip and tumble everywhere." 34.87-37.21 | 21 "The long, slow waves slip straight through." 37.76-40.12 |
// 22 "So blue light bounces around the sky," 40.66-43.19 | 23 "and reaches your eyes from every direction." 43.54-45.46 |
// 24 "That is why the sky looks blue." 46.15-47.59 | 25 "But wait." 48.13-48.49 |
// 26 "Violet scatters even more than blue." 49.10-51.13 | 27 "So why is the sky not violet?" 51.93-53.54 |
// 28 "The Sun gives off less violet light." 54.27-56.19 | 29 "Your eyes are less sensitive to violet." 56.88-58.59 |
// 30 "And some violet is absorbed, high in the air." 59.17-61.54 |
// 31 "Near the horizon, the sky looks pale," 62.33-64.30 | 32 "almost white." 64.67-65.44 |
// 33 "That light has crossed much more air," 66.06-67.92 | 34 "so most of the blue has already been scattered away." 68.28-70.60 |
// 35 "At sunset, the same trick runs in reverse." 71.48-73.86 |
// 36 "The Sun sits low, and its light crosses up to thirty eight times more air." 74.39-77.95 |
// 37 "The blue is scattered out of the beam," 78.48-80.08 | 38 "and only orange and red are left." 80.48-81.95 |
// 39 "So the sky is not really blue." 82.40-84.10 | 40 "It is sunlight, taking a detour," 84.61-86.48 |
// 41 "on its way to your eyes." 86.71-87.86
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2646, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 55, light: 'day' },
  { id: 'whygreen', a: 56, b: 116, light: 'day' },
  { id: 'whitelight', a: 117, b: 165, light: 'lab' },
  { id: 'crowd', a: 166, b: 226, light: 'lab' },
  { id: 'prism', a: 227, b: 310, light: 'lab' },
  { id: 'molecules', a: 311, b: 388, light: 'day' },
  { id: 'toosmall', a: 389, b: 438, light: 'day' },
  { id: 'nitrogen', a: 439, b: 501, light: 'day' },
  { id: 'billions', a: 502, b: 574, light: 'day' },
  { id: 'hits', a: 575, b: 633, light: 'lab' },
  { id: 'scatter', a: 634, b: 686, light: 'lab' },
  { id: 'bounce', a: 687, b: 735, light: 'lab' },
  { id: 'notequal', a: 736, b: 816, light: 'lab' },
  { id: 'blue45a', a: 817, b: 880, light: 'lab' },
  { id: 'blue45b', a: 881, b: 940, light: 'lab' },
  { id: 'waves', a: 941, b: 990, light: 'lab' },
  { id: 'crowd2', a: 991, b: 1042, light: 'lab' },
  { id: 'shortwaves', a: 1043, b: 1116, light: 'lab' },
  { id: 'longwaves', a: 1117, b: 1203, light: 'lab' },
  { id: 'bluebounces', a: 1204, b: 1296, light: 'day' },
  { id: 'reaches', a: 1297, b: 1364, light: 'day' },
  { id: 'whyblue', a: 1365, b: 1428, light: 'day' },
  { id: 'butwait', a: 1429, b: 1472, light: 'lab' },
  { id: 'violetmore', a: 1473, b: 1534, light: 'lab' },
  { id: 'notviolet', a: 1535, b: 1606, light: 'lab' },
  { id: 'sunless', a: 1607, b: 1686, light: 'lab' },
  { id: 'eyes', a: 1687, b: 1758, light: 'lab' },
  { id: 'absorbed', a: 1759, b: 1846, light: 'lab' },
  { id: 'horizon', a: 1847, b: 1929, light: 'day' },
  { id: 'almostwhite', a: 1930, b: 1963, light: 'day' },
  { id: 'crossed', a: 1964, b: 2038, light: 'day' },
  { id: 'scatteredaway', a: 2039, b: 2118, light: 'day' },
  { id: 'sunset', a: 2119, b: 2165, light: 'sunset' },
  { id: 'reverse', a: 2166, b: 2216, light: 'sunset' },
  { id: 'sunlow', a: 2217, b: 2285, light: 'sunset' },
  { id: 'thirtyeight', a: 2286, b: 2339, light: 'sunset' },
  { id: 'blueout', a: 2340, b: 2402, light: 'sunset' },
  { id: 'orangered', a: 2403, b: 2459, light: 'sunset' },
  { id: 'notblue', a: 2460, b: 2523, light: 'sunset' },
  { id: 'detour', a: 2524, b: 2594, light: 'sunset' },
  { id: 'eyes2', a: 2595, b: 2645, light: 'sunset' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------- lights (sat 1.0 + S-curve/split-tone grade, per RicksClips upgrade 2026-11-28) ----------
export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.0, contrast: 1.08, glint: '#effaff', vig: 0.2, shadowExt: 18 },
  lamp: { az: 200, el: 30, sky: '#2a2438', ground: '#3a2f28', hemi: 0.85, sun: '#ffb46c', sunI: 1.9, fog: '#2a2438', fogNear: 40, fogFar: 500,
    skyTop: '#1e1830', skyHor: '#4a3a5a', sat: 1.0, contrast: 1.08, glint: '#ffd9a0', vig: 0.3, shadowExt: 14 },
  lab: { az: 120, el: 55, sky: '#d8e4f0', ground: '#7a8a9a', hemi: 1.2, sun: '#ffffff', sunI: 2.6, fog: '#d8e4f0', fogNear: 70, fogFar: 900,
    skyTop: '#6a9ac8', skyHor: '#dceaf4', sat: 1.0, contrast: 1.08, glint: '#ffffff', vig: 0.18, shadowExt: 18 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.0, contrast: 1.1, gain: '#fff2e2',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  night: { az: 30, el: 32, sky: '#3a4a7e', ground: '#3a3a4a', hemi: 1.15, sun: '#ffb46c', sunI: 2.0, fog: '#3a4a6e', fogNear: 50, fogFar: 700,
    skyTop: '#1a2a4a', skyHor: '#4a5a8a', sunDisc: '#fff2c8', sunSize: 0.006, sat: 1.0, contrast: 1.06, lift: '#0a0a12', warm: '#ffe0b0', cool: '#dfe8ff',
    glint: '#bcd0ff', vig: 0.28, shadowExt: 14 },
  sunset: { az: 262, el: 7, sky: '#7a6ab0', ground: '#5a4038', hemi: 0.95, sun: '#ff9a4c', sunI: 3.1, fog: '#f0a878', fogNear: 55, fogFar: 650,
    skyTop: '#4a4a8a', skyHor: '#ffb27e', sunDisc: '#fff0c8', sunSize: 0.005, sat: 1.02, contrast: 1.1, gain: '#ffe8d2', warm: '#ffe8c8', cool: '#e8e4ff',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook' || S.id === 'sunset') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.6-4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.6 m @ fov 30 (face 80%+), WS ~8.8 m @ fov 42.
// FIELD (0,0,0): hero (0,0,0.5), pale horizon band (0,2.5,-25), trees (-7,0,-8) (7,0,-10) (-8,0,6), hills z -25.
// LAB (-45,0,0): scientist (-45,0,0.5), prism bench (-45,0,-2.0), prism (-45,1.30,-2.0), board (-45,1.9,-2.6), book table (-42.5,0,-2.5).
// SUNSET (45,0,0): hero (45,0,0.5), low sun disc in the west sky.
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, 0, 0.5, 7.8, 2.2, 2.0, -2.0, 42), K(55, 0, 0.5, 7.6, 2.2, 2.0, -2.0, 42)],
  whygreen: [K(56, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(116, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  whitelight: [K(117, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(165, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  crowd: [K(166, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(226, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  prism: [K(227, -45, -2.0, 3.6, 1.30, 1.30, -2.0, 30), K(310, -45, -2.0, 3.4, 1.30, 1.30, -2.0, 30)],
  molecules: [K(311, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(388, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  toosmall: [K(389, 0, -0.5, 3.6, 1.6, 1.6, -0.5, 30), K(438, 0, -0.5, 3.4, 1.6, 1.6, -0.5, 30)],
  nitrogen: [K(439, 0, 0.5, 1.2, 4.8, 0.0, 0.5, 40), K(501, 0, 0.5, 1.2, 4.6, 0.0, 0.5, 40)],
  billions: [K(502, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(574, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  hits: [K(575, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(633, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  scatter: [K(634, -45, -2.0, 3.6, 1.3, 1.3, -2.0, 30), K(686, -45, -2.0, 3.4, 1.3, 1.3, -2.0, 30)],
  bounce: [K(687, -45, -2.0, 3.6, 1.3, 1.3, -2.0, 30), K(735, -45, -2.0, 3.4, 1.3, 1.3, -2.0, 30)],
  notequal: [K(736, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(816, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  blue45a: [K(817, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(880, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  blue45b: [K(881, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30), K(940, -45, -2.6, 3.2, 1.9, 1.9, -2.6, 30)],
  waves: [K(941, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(990, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  crowd2: [K(991, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1042, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  shortwaves: [K(1043, -45, -1.9, 3.6, 1.5, 1.5, -1.9, 30), K(1116, -45, -1.9, 3.4, 1.5, 1.5, -1.9, 30)],
  longwaves: [K(1117, -45, -1.9, 3.6, 1.5, 1.5, -1.9, 30), K(1203, -45, -1.9, 3.4, 1.5, 1.5, -1.9, 30)],
  bluebounces: [K(1204, 0, 0.5, 8.8, 2.0, 1.8, -2.0, 42), K(1296, 0, 0.5, 8.6, 2.0, 1.8, -2.0, 42)],
  reaches: [K(1297, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1364, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  whyblue: [K(1365, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1428, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  butwait: [K(1429, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1472, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  violetmore: [K(1473, -45, -2.0, 3.6, 1.3, 1.3, -2.0, 30), K(1534, -45, -2.0, 3.4, 1.3, 1.3, -2.0, 30)],
  notviolet: [K(1535, -45, 0.5, 3.2, 1.6, 1.55, 0.5, 28), K(1606, -45, 0.5, 3.0, 1.6, 1.55, 0.5, 28)],
  sunless: [K(1607, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(1686, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  eyes: [K(1687, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(1758, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  absorbed: [K(1759, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1846, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  horizon: [K(1847, 0, 0.5, 8.8, 2.0, 1.8, -2.0, 42), K(1929, 0, 0.5, 8.6, 2.0, 1.8, -2.0, 42)],
  almostwhite: [K(1930, 0, -6.0, 3.6, 2.0, 2.0, -6.0, 30), K(1963, 0, -6.0, 3.4, 2.0, 2.0, -6.0, 30)],
  crossed: [K(1964, 0, 0.5, 4.8, 0.6, 1.8, 0.5, 34), K(2038, 0, 0.5, 4.6, 0.6, 1.8, 0.5, 34)],
  scatteredaway: [K(2039, 0, -4.0, 3.6, 2.5, 2.5, -4.0, 30), K(2118, 0, -4.0, 3.4, 2.5, 2.5, -4.0, 30)],
  sunset: [K(2119, 45, 0.5, 8.8, 0.8, 1.6, -2.0, 42), K(2165, 45, 0.5, 8.6, 0.8, 1.6, -2.0, 42)],
  reverse: [K(2166, 45, 0.5, 8.8, 0.8, 1.6, -2.0, 42), K(2216, 45, 0.5, 8.6, 0.8, 1.6, -2.0, 42)],
  sunlow: [K(2217, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2285, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  thirtyeight: [K(2286, 45, -4.0, 3.6, 2.5, 2.5, -4.0, 30), K(2339, 45, -4.0, 3.4, 2.5, 2.5, -4.0, 30)],
  blueout: [K(2340, 45, -4.0, 3.6, 2.5, 2.5, -4.0, 30), K(2402, 45, -4.0, 3.4, 2.5, 2.5, -4.0, 30)],
  orangered: [K(2403, 45, -6.0, 3.6, 2.2, 2.2, -6.0, 30), K(2459, 45, -6.0, 3.4, 2.2, 2.2, -6.0, 30)],
  notblue: [K(2460, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2523, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  detour: [K(2524, 45, 0.5, 3.6, 1.6, 1.5, 0.5, 30), K(2594, 45, 0.5, 3.4, 1.6, 1.5, 0.5, 30)],
  eyes2: [K(2595, 45, 0.5, 3.6, 1.6, 1.5, 0.5, 30), K(2645, 45, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
};
const KICKS = [{ f: 2472, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'notblue' ? KICKS : [] });
  // white flashes for the place jumps
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(117), flash(311), flash(575), flash(1204), flash(1429), flash(1847), flash(2119));
  if (['hook', 'whygreen', 'molecules', 'toosmall', 'nitrogen', 'billions', 'bluebounces', 'reaches', 'whyblue', 'horizon', 'almostwhite', 'crossed', 'scatteredaway'].includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (['whitelight', 'crowd', 'prism', 'hits', 'scatter', 'bounce', 'notequal', 'blue45a', 'blue45b', 'waves', 'crowd2', 'shortwaves', 'longwaves', 'butwait', 'violetmore', 'notviolet', 'sunless', 'eyes', 'absorbed'].includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (['sunset', 'reverse', 'sunlow', 'thirtyeight', 'blueout', 'orangered', 'notblue', 'detour', 'eyes2'].includes(S.id)) c.shadowAt = [45, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = (S.id === 'hook' || S.id === 'sunset') ? 9 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// scatterK: 0..1 blue-dot burst in the lab. wavesK: 0..1 wave FX. beamK: 0..1 long-beam FX.
export const worldAt = (f) => {
  const S = shotAt(f);
  let scatterK = 0, wavesK = 0, beamK = 0;
  if (S.id === 'scatter') scatterK = smooth(ramp(f, 634, 686));
  if (S.id === 'bounce') scatterK = 1;
  if (S.id === 'violetmore') scatterK = smooth(ramp(f, 1473, 1534));
  if (S.id === 'shortwaves' || S.id === 'longwaves') wavesK = smooth(ramp(f, S.a, S.b));
  if (['crossed', 'scatteredaway', 'thirtyeight', 'blueout'].includes(S.id)) beamK = smooth(ramp(f, S.a, S.a + 30));
  return { scatterK, wavesK, beamK, flag: Math.sin(f * 0.06) };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'night' ? '#c8d4ff' : S.light === 'lamp' ? '#ffd9a0' : S.light === 'sunset' ? '#ffd9a8' : '#ffffff';
  const watcher = (o, pos = [0, 0, 0.5], extra = {}) => out.push(R(T, 'watcher', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const scientist = (o, pos = [-45, 0, 0.5], extra = {}) => out.push(R(T, 'scientist', { seed: 5, blink: blinkAt(f, 5), ...idle(f, 5), ...o }, pos, { tint, ...extra }));
  const sunWatcher = (o, pos = [45, 0, 0.5], extra = {}) => out.push(R(T, 'watcher', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': {
      // looking up at the sky, hand shading his eyes
      watcher({ expr: 'smile', R: 'up', L: 'hang', look: 0.6, headTilt: -4 });
      break;
    }
    case 'whygreen': {
      // puzzled: why blue, not green?
      watcher({ expr: 'squint', R: 'belly', L: 'hang', look: 0.5, headTilt: -3 });
      break;
    }
    case 'whitelight': {
      // scientist points at the sunbeam
      scientist({ expr: 'neutral', R: 'point', L: 'hang', look: 0.3 });
      break;
    }
    case 'crowd': {
      // scientist opens his arms wide: a crowd of colours
      scientist({ expr: 'smile', R: 'up', L: 'wave', look: 0.2, wv: f * 0.2 });
      break;
    }
    case 'prism': break; // prop only: the 3D prism + spectrum
    case 'molecules': {
      // watcher reaches up at the floating molecules
      watcher({ expr: 'smile', R: 'reach', L: 'hang', look: 0.6, headTilt: -4 });
      break;
    }
    case 'toosmall': break; // prop only: molecule dots CU
    case 'nitrogen': {
      // top-down: watcher from above, arms out
      watcher({ expr: 'smile', R: 'hang', L: 'hang', look: 0.2 });
      break;
    }
    case 'billions': {
      // watcher looks up, amazed
      watcher({ expr: 'grin', R: 'up', L: 'hang', look: 0.6, headTilt: -4 });
      break;
    }
    case 'hits': {
      // scientist points at the prism
      scientist({ expr: 'neutral', R: 'point', L: 'hang', look: 0.3 });
      break;
    }
    case 'scatter': break; // prop only: blue dots burst
    case 'bounce': break; // prop only: dots fly everywhere
    case 'notequal': {
      // scientist holds up two hands: blue vs red
      scientist({ expr: 'neutral', R: 'up', L: 'up', look: 0.3 });
      break;
    }
    case 'blue45a': break; // prop only: the x4.5 chart
    case 'blue45b': break; // prop only: chart push-in
    case 'waves': {
      // scientist gestures rolling waves
      scientist({ expr: 'smile', R: 'wave', L: 'wave', look: 0.2, wv: f * 0.25 });
      break;
    }
    case 'crowd2': {
      // scientist cups his hands: the crowd the waves hit
      scientist({ expr: 'smile', R: 'belly', L: 'hang', look: 0.3 });
      break;
    }
    case 'shortwaves': break; // prop only: short waves FX
    case 'longwaves': break; // prop only: long waves FX
    case 'bluebounces': {
      // watcher under the big sky, arms out
      watcher({ expr: 'grin', R: 'wave', L: 'wave', look: 0.5, headTilt: -3, wv: f * 0.2 });
      break;
    }
    case 'reaches': {
      // watcher points at his own eyes, smiling
      watcher({ expr: 'smile', R: 'point', L: 'hang', look: 0.4 });
      break;
    }
    case 'whyblue': {
      // watcher points up at the sky, grinning
      watcher({ expr: 'grin', R: 'up', L: 'hang', look: 0.6, headTilt: -4 });
      break;
    }
    case 'butwait': {
      // scientist finger up: but wait
      scientist({ expr: 'neutral', R: 'up', L: 'hang', look: 0.4 });
      break;
    }
    case 'violetmore': break; // prop only: violet dots burst
    case 'notviolet': {
      // face fills the frame, puzzled
      scientist({ expr: 'squint', R: 'hang', L: 'hang', look: 0.4, headTilt: 3 });
      break;
    }
    case 'sunless': break; // prop only: sun diagram
    case 'eyes': break; // prop only: eye diagram
    case 'absorbed': {
      // scientist points up, violet dots fade
      scientist({ expr: 'neutral', R: 'up', L: 'hang', look: 0.5, headTilt: -3 });
      break;
    }
    case 'horizon': {
      // watcher at the horizon, pale band behind
      watcher({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3, headTilt: -2 });
      break;
    }
    case 'almostwhite': break; // prop only: pale band CU
    case 'crossed': {
      // watcher looks along the long beam (low angle)
      watcher({ expr: 'squint', R: 'up', L: 'hang', look: 0.5, headTilt: -4 });
      break;
    }
    case 'scatteredaway': break; // prop only: beam CU
    case 'sunset': {
      // watcher silhouette against the low sun
      sunWatcher({ expr: 'smile', R: 'hang', L: 'hang', look: 0.2 });
      break;
    }
    case 'reverse': {
      // watcher turns, the sky behind him turning orange
      sunWatcher({ expr: 'smile', R: 'up', L: 'hang', look: 0.3 });
      break;
    }
    case 'sunlow': {
      // watcher shades his eyes at the low sun
      sunWatcher({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: -3 });
      break;
    }
    case 'thirtyeight': break; // prop only: x38 beam
    case 'blueout': break; // prop only: beam CU
    case 'orangered': break; // prop only: orange sky CU
    case 'notblue': {
      // watcher turns to camera
      sunWatcher({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 });
      break;
    }
    case 'detour': {
      // watcher smiles, sun behind
      sunWatcher({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3, headTilt: 2 });
      break;
    }
    case 'eyes2': {
      // thumbs up, sun flare behind
      sunWatcher({ expr: 'grin', R: 'thumb', L: 'hang', look: 0.2 });
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const W_ = worldAt(f);
  if (S.id === 'prism') {
    out.push(FX('prismbeam', (p) => T.fxPrism(p), [-45, 0.55, -1.55], 0.7));
  }
  if (S.id === 'toosmall') {
    out.push(FX('dots', (p) => T.fxScatter(p, 0.6, '#3f80d4'), [0, 0.75, -0.5], 0.8));
  }
  if (S.id === 'scatter') {
    const k = W_.scatterK;
    out.push(FX('scatter' + q(k, 2), (p) => T.fxScatter(p, k, '#3f80d4'), [-45, 0.34, -1.6], 0.9));
  }
  if (S.id === 'bounce') {
    out.push(FX('bounce', (p) => T.fxScatter(p, 1, '#3f80d4'), [-45, 0.34, -1.6], 0.9));
  }
  if (S.id === 'notequal') {
    out.push(FX('bluered', (p) => T.fxBlueRed(p), [-44.5, 0.57, 0.9], 0.5));
  }
  if (S.id === 'blue45a' || S.id === 'blue45b') {
    const k = S.id === 'blue45a' ? smooth(ramp(f, 817, 880)) : 1;
    out.push(FX('blue45' + q(k, 2), (p) => T.fxBlueRed(p, k), [-45, 1.05, -2.45], 0.8));
  }
  if (S.id === 'shortwaves') {
    const k = W_.wavesK;
    out.push(FX('shortw' + q(k, 2), (p) => T.fxWaves(p, k, 0), [-45, 0.59, -1.9], 0.85));
  }
  if (S.id === 'longwaves') {
    const k = W_.wavesK;
    out.push(FX('longw' + q(k, 2), (p) => T.fxWaves(p, k, 1), [-45, 0.59, -1.9], 0.85));
  }
  if (S.id === 'violetmore') {
    const k = W_.scatterK;
    out.push(FX('violet' + q(k, 2), (p) => T.fxScatter(p, k, '#a06ae8'), [-45, 0.34, -1.6], 0.9));
  }
  if (S.id === 'sunless') {
    out.push(FX('sundiag', (p) => T.fxSunDiagram(p), [-45, 1.05, -2.45], 0.8));
  }
  if (S.id === 'eyes') {
    out.push(FX('eyediag', (p) => T.fxEyeDiagram(p), [-45, 1.05, -2.45], 0.8));
  }
  if (S.id === 'almostwhite') {
    out.push(FX('horizoncu', (p) => T.fxHorizon(p), [0, 0.93, -6.0], 1.0));
  }
  if (S.id === 'crossed') {
    const k = W_.beamK;
    out.push(FX('beam' + q(k, 2), (p) => T.fxLongBeam(p, k, 'MUCH MORE AIR'), [1.1, 1.54, -4.0], 0.9));
  }
  if (S.id === 'scatteredaway') {
    out.push(FX('beamout', (p) => T.fxLongBeam(p, 1, 'BLUE GONE'), [0, 1.43, -4.0], 1.0));
  }
  if (S.id === 'thirtyeight') {
    const k = W_.beamK;
    out.push(FX('beam38' + q(k, 2), (p) => T.fxLongBeam(p, k, 'x38 MORE AIR'), [45, 1.43, -4.0], 1.0));
  }
  if (S.id === 'blueout') {
    out.push(FX('beamblueout', (p) => T.fxLongBeam(p, 1, 'BLUE OUT'), [45, 1.43, -4.0], 1.0));
  }
  if (S.id === 'orangered') {
    out.push(FX('orangesky', (p) => T.fxHorizon(p, 1), [45, 1.13, -6.0], 1.0));
  }
  return out;
};

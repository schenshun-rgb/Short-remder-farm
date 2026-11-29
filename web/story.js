// Shot plan for "Why Do Countries Have Flags That Look Alike?" (#12) — timed to voice.mp3 (80.527 s, 30 fps).
// Narration: Brian, 194 words, 43 phrases, TOTAL = 2416 frames (30 fps).
// Phrases: 0 "Two countries." 0.00-0.66 | 1 "One flag." 0.82-1.44 | 2 "And neither one is copying the other." 1.85-3.65 |
// 3 "Chad and Romania fly the same flag." 4.06-6.08 | 4 "Blue, yellow, red," 6.59-7.66 | 5 "in three vertical stripes." 8.00-9.34 |
// 6 "Side by side, almost nobody can tell them apart." 9.83-12.15 | 7 "Only the shade of blue differs." 12.73-14.34 |
// 8 "Chad's is darker." 14.82-15.80 | 9 "And it is pure coincidence." 16.30-17.73 | 10 "Romania's is from 1848." 18.23-20.24 |
// 11 "Chad's, from 1959." 20.73-22.37 | 12 "Chad even complained to the United Nations, in 2004." 23.08-26.07 |
// 13 "Romania said no." 26.49-27.54 | 14 "Indonesia and Monaco," 28.02-29.37 | 15 "same story." 29.51-30.30 |
// 16 "Red over white." 30.68-31.43 | 17 "Only the shape differs." 31.85-32.98 | 18 "Ireland and Ivory Coast," 33.39-34.75 |
// 19 "same colours." 34.96-35.68 | 20 "Just flipped." 36.53-37.24 | 21 "So why does this keep happening?" 38.10-39.43 |
// 22 "Three reasons." 39.78-40.48 | 23 "First, only so many colours work on a flag." 41.02-43.45 |
// 24 "Only so many shapes." 44.06-45.33 | 25 "Three stripes," 45.82-46.57 | 26 "a cross," 46.91-47.58 |
// 27 "a star." 47.78-48.33 | 28 "Sooner or later, two countries land on the same one." 49.00-51.76 |
// 29 "Second, flags come in families." 52.39-54.15 | 30 "The red, gold, and green of Africa." 54.63-56.65 |
// 31 "The white, blue, and red of the Slavic nations." 57.29-59.74 | 32 "Join the family," 60.28-61.15 |
// 33 "wear the family colours." 61.50-62.61 | 34 "Third, history." 63.22-64.12 | 35 "The French tricolour, from 1794," 64.64-67.16 |
// 36 "became the model for republics." 67.53-69.10 | 37 "So next time two flags look the same..." 69.63-71.70 |
// 38 "do not call it a copy." 72.43-73.69 | 39 "It is a clue." 74.03-74.79 | 40 "A shared revolution." 75.34-76.43 |
// 41 "A shared family." 76.82-77.74 | 42 "Or just a very old coincidence." 78.23-80.19
// FLAG COLOURS (exact — a wrong colour/order is a factual error):
// Chad = navy #002654 + yellow #FECB00 + red #C60C30 (vertical). Romania = cobalt #002B7F + yellow #FCD116 + red #CE1126 (vertical).
// Indonesia = red #FF0000 over white (long 2:3). Monaco = red #CE1126 over white (squarer 4:5).
// Ireland = green #169B62 + white + orange #FF883E (vertical). Ivory Coast = orange #F77F00 + white + green #009E60 (vertical, flipped).
// Pan-African = red #CE1126 / gold #FCD116 / green #009E60. Pan-Slavic = white / blue #0039A6 / red #CE1126. France = blue #002654 / white / red #ED2939.
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2416, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 109, light: 'day' },
  { id: 'chadrom', a: 121, b: 182, light: 'day' },
  { id: 'stripes', a: 197, b: 280, light: 'day' },
  { id: 'sidebyside', a: 294, b: 364, light: 'day' },
  { id: 'shade', a: 381, b: 474, light: 'day' },
  { id: 'coincidence', a: 488, b: 607, light: 'day' },
  { id: 'chad1959', a: 621, b: 671, light: 'golden' },
  { id: 'un', a: 692, b: 782, light: 'day' },
  { id: 'romaniano', a: 794, b: 826, light: 'day' },
  { id: 'indomon', a: 840, b: 942, light: 'day' },
  { id: 'shape', a: 955, b: 989, light: 'day' },
  { id: 'ireland', a: 1001, b: 1117, light: 'day' },
  { id: 'why', a: 1142, b: 1214, light: 'museum' },
  { id: 'first', a: 1230, b: 1303, light: 'museum' },
  { id: 'shapes', a: 1321, b: 1396, light: 'museum' },
  { id: 'crossstar', a: 1407, b: 1449, light: 'museum' },
  { id: 'sooner', a: 1470, b: 1552, light: 'museum' },
  { id: 'families', a: 1571, b: 1624, light: 'museum' },
  { id: 'panafrican', a: 1638, b: 1699, light: 'museum' },
  { id: 'slavic', a: 1718, b: 1792, light: 'museum' },
  { id: 'join', a: 1808, b: 1878, light: 'museum' },
  { id: 'french', a: 1896, b: 2014, light: 'museum' },
  { id: 'model', a: 2025, b: 2073, light: 'museum' },
  { id: 'twist', a: 2088, b: 2150, light: 'day' },
  { id: 'copy', a: 2172, b: 2210, light: 'day' },
  { id: 'clue', a: 2220, b: 2243, light: 'day' },
  { id: 'revolution', a: 2260, b: 2292, light: 'museum' },
  { id: 'family', a: 2304, b: 2332, light: 'museum' },
  { id: 'payoff', a: 2347, b: 2415, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.0, contrast: 1.08, glint: '#effaff', vig: 0.2, shadowExt: 18 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.0, contrast: 1.1, gain: '#fff2e2',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  evening: { az: 160, el: 22, sky: '#8a7a9a', ground: '#6a4c3a', hemi: 1.35, sun: '#ffb46c', sunI: 2.6, fog: '#e8b088', fogNear: 55, fogFar: 700,
    skyTop: '#5a4a7a', skyHor: '#ffbe8e', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.0, contrast: 1.09, gain: '#ffead2',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  torch: { az: 200, el: 30, sky: '#7a6a8a', ground: '#6a5a4a', hemi: 1.9, sun: '#ffb46c', sunI: 2.7, fog: '#2a2438', fogNear: 40, fogFar: 500,
    skyTop: '#2a2440', skyHor: '#5a4a6a', sat: 1.0, contrast: 1.08, glint: '#ffd9a0', vig: 0.3, shadowExt: 14 },
  night: { az: 30, el: 32, sky: '#5a6a9a', ground: '#4a4a5a', hemi: 1.5, sun: '#ffb46c', sunI: 2.6, fog: '#4a5a7e', fogNear: 50, fogFar: 700,
    skyTop: '#2a3a5a', skyHor: '#5a6a9a', sunDisc: '#fff2c8', sunSize: 0.006, sat: 1.0, contrast: 1.06, lift: '#0a0a12', warm: '#ffe0b0', cool: '#dfe8ff',
    glint: '#bcd0ff', vig: 0.28, shadowExt: 14 },
  sunset: { az: 120, el: 7, sky: '#7a6ab0', ground: '#5a4038', hemi: 1.1, sun: '#ff9a4c', sunI: 3.1, fog: '#f0a878', fogNear: 55, fogFar: 650,
    skyTop: '#4a4a8a', skyHor: '#ffb27e', sunDisc: '#fff0c8', sunSize: 0.005, sat: 1.02, contrast: 1.1, gain: '#ffe8d2', warm: '#ffe8c8', cool: '#e8e4ff',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  museum: { az: 140, el: 38, sky: '#7a86b0', ground: '#5a5478', hemi: 2.2, sun: '#ffe8c8', sunI: 2.8, fog: '#4a5478', fogNear: 45, fogFar: 600,
    skyTop: '#3a4468', skyHor: '#7a86b0', sat: 1.0, contrast: 1.08, glint: '#ffe2a8', vig: 0.26, shadowExt: 14 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook' || S.id === 'families' || S.id === 'payoff') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.6 m @ fov 30 (face 80%+), WS ~8.8 m @ fov 42.
// Flag-pair shots need d 8.5-10.5 @ fov 42 (flags span ~4 m wide; narrow frame!).
// QUIZ (0,0,0): traveller (0,0,0.5), Chad pole (-1.6,0,-2.5), Romania pole (1.6,0,-2.5),
//   flags 1.5w x 1.0h centre y 2.9 flying INWARD, quiz easel (0,0,-4.2), shade boards (+-0.55,1.2,-1.5, 'shade' only).
// DESERT (-45,0,0): traveller (-45,0,0.5), Chad pole (-43.7,0,-2.5), 1959 easel (-46.3,0,-2.2), palm (-48,0,-6).
// STREET (45,0,0): traveller (45,0,0.5), Romania pole (46.3,0,-2.5), 1848 easel (44.3,0,-2.2), houses (42..48,0,-7).
// BEACH (-90,0,0): traveller (-90,0,0.5), Indonesia pole (-91.7,0,-2.5) flag 2.0x1.33, Monaco pole (-88.3,0,-2.5) flag 1.4x1.75, sea z -12..-30.
// FIELDS (90,0,0): traveller (90,0,0.5), Ireland pole (88.4,0,-2.5), Ivory Coast pole (91.6,0,-2.5), flags 1.5w x 1.0h.
// MUSEUM (-135,0,0): traveller (-135,0,0.5), chart board (-135,0,-4) centre y 2.0, palette board (-136.5,0,-2.5),
//   cross easel (-135.6,0,-2.8) + star easel (-134.4,0,-2.8) visible in 'crossstar' ONLY,
//   French tricolour (world -131.5,0,-3) centre y 2.6, mini tricolours (world -132.8/-131.5/-130.2,0,-3.5),
//   1794 label FX at (-130.3,1.15,-2.3) — no easel (it would occlude the flag).
// UNHALL (135,0,0): traveller (134.5,0,0.5), diplomat (135.5,0,0.5), table (135,0,-1.5),
//   Chad pole (133.4,0,-3), Romania pole (136.6,0,-3), document (135,1.18,-1.3).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, 0, 0.5, 8.8, 2.6, 2.2, -3.5, 44), K(109, 0, 0.5, 8.4, 2.6, 2.2, -3.5, 44)],
  chadrom: [K(121, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(182, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  stripes: [K(197, 0, -2.5, 12.0, 2.9, 2.9, -2.5, 44), K(280, 0, -2.5, 11.8, 2.9, 2.9, -2.5, 44)],
  sidebyside: [K(294, 0, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(364, 0, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  shade: [K(381, 0, -1.5, 5.4, 1.7, 1.3, -1.5, 38), K(474, 0, -1.5, 5.2, 1.7, 1.3, -1.5, 38)],
  coincidence: [
    { f: 488, pos: [44.9, 1.6, 5.0], look: [44.9, 2.4, -2.5], fov: 34 },
    { f: 607, pos: [44.9, 1.6, 4.8], look: [44.9, 2.4, -2.5], fov: 34 },
  ],
  chad1959: [K(621, -45, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(671, -45, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  un: [K(692, 135, 0.5, 6.5, 1.7, 1.3, 0.5, 40), K(782, 135, 0.5, 6.3, 1.7, 1.3, 0.5, 40)],
  romaniano: [K(794, 136, 0.5, 3.2, 1.6, 1.55, 0.5, 28), K(826, 136, 0.5, 3.0, 1.6, 1.55, 0.5, 28)],
  indomon: [K(840, -90, 0.5, 6.5, 1.8, 1.6, 0.5, 40), K(942, -90, 0.5, 6.3, 1.8, 1.6, 0.5, 40)],
  shape: [
    { f: 955, pos: [-90, 8, 5], look: [-90, 3.1, -2.5], fov: 44 },
    { f: 989, pos: [-90, 7.8, 4.8], look: [-90, 3.1, -2.5], fov: 44 },
  ],
  ireland: [K(1001, 90, 0.5, 6.5, 1.8, 1.5, 0.5, 40), K(1117, 90, -2.5, 9.5, 2.9, 2.9, -2.5, 42)],
  why: [K(1142, -135, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1214, -135, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  first: [K(1230, -135.5, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1303, -135.5, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  shapes: [K(1321, -136.5, -2.5, 4.5, 1.7, 1.6, -2.5, 34), K(1396, -136.5, -2.5, 4.3, 1.7, 1.6, -2.5, 34)],
  crossstar: [K(1407, -135, -2.8, 5.0, 1.7, 1.5, -2.8, 34), K(1449, -135, -2.8, 4.8, 1.7, 1.5, -2.8, 34)],
  sooner: [K(1470, -135, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1552, -135, 0.5, 5.2, 1.7, 1.3, 0.5, 38)],
  families: [K(1571, -135, -4, 8.8, 2.4, 2.0, -4, 42), K(1624, -135, -4, 8.4, 2.4, 2.0, -4, 42)],
  panafrican: [K(1638, -135, -4, 4.6, 2.6, 2.6, -4, 32), K(1699, -135, -4, 4.4, 2.6, 2.6, -4, 32)],
  slavic: [K(1718, -135, -4, 4.6, 1.4, 1.4, -4, 32), K(1792, -135, -4, 4.4, 1.4, 1.4, -4, 32)],
  join: [K(1808, -135, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1878, -135, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  french: [K(1896, -131.0, -2.0, 5.6, 1.7, 1.5, -2.0, 38), K(2014, -131.0, -2.0, 4.4, 1.7, 1.5, -2.0, 38)],
  model: [K(2025, -131.5, -3.5, 7.8, 2.2, 1.8, -3.5, 42), K(2073, -131.5, -3.5, 7.4, 2.2, 1.8, -3.5, 42)],
  twist: [K(2088, 135, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2150, 135, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  copy: [K(2172, 135, 0.5, 3.2, 1.6, 1.55, 0.5, 28), K(2210, 135, 0.5, 3.0, 1.6, 1.55, 0.5, 28)],
  clue: [K(2220, 135, 0.5, 3.6, 1.6, 1.55, 0.5, 30), K(2243, 135, 0.5, 3.4, 1.6, 1.55, 0.5, 30)],
  revolution: [K(2260, -130.75, -3, 4.6, 2.6, 2.6, -3, 34), K(2292, -130.75, -3, 4.4, 2.6, 2.6, -3, 34)],
  family: [K(2304, -135, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(2332, -135, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  payoff: [K(2347, 135, -2, 8.8, 2.4, 2.0, -2, 44), K(2415, 135, -2, 8.4, 2.4, 2.0, -2, 44)],
};
const KICKS = [{ f: 2088, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'twist' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(488), flash(621), flash(692), flash(840), flash(1001), flash(1142), flash(2088), flash(2260), flash(2347));
  const QZ = ['hook', 'chadrom', 'stripes', 'sidebyside', 'shade'];
  const DS = ['chad1959'];
  const ST = ['coincidence'];
  const BC = ['indomon', 'shape'];
  const FL = ['ireland'];
  const MU = ['why', 'first', 'shapes', 'crossstar', 'sooner', 'families', 'panafrican', 'slavic', 'join', 'french', 'model', 'revolution', 'family'];
  const UN = ['un', 'romaniano', 'twist', 'copy', 'clue', 'payoff'];
  if (QZ.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (DS.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (ST.includes(S.id)) c.shadowAt = [45, 1.5, 0];
  if (BC.includes(S.id)) c.shadowAt = [-90, 1.5, 0];
  if (FL.includes(S.id)) c.shadowAt = [90, 1.5, 0];
  if (MU.includes(S.id)) c.shadowAt = [-135, 1.5, 0];
  if (UN.includes(S.id)) c.shadowAt = [135, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['hook', 'families', 'model', 'payoff'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// wave: frame number — flags sway gently (main.js: rotation.y = 0.05*sin(f*0.12 + phase)).
export const worldAt = (f) => {
  const S = shotAt(f);
  return { wave: f };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'museum' ? '#dfe8ff' : S.light === 'night' ? '#c8d4ff' : S.light === 'torch' ? '#ffd9a0' : S.light === 'evening' ? '#ffd9a8' : S.light === 'sunset' ? '#ffd9a8' : '#ffffff';
  const traveller = (o, pos = [0, 0, 0.5], extra = {}) => out.push(R(T, 'traveller', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const diplomat = (o, pos = [136, 0, 0.5], extra = {}) => out.push(R(T, 'diplomat', { seed: 5, blink: blinkAt(f, 5), ...idle(f, 5), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': {
      traveller({ expr: 'grin', R: 'wave', L: 'hang', look: 0.3, wv: f * 0.15 });
      break;
    }
    case 'chadrom': {
      traveller({ expr: 'smile', R: 'point', L: 'hang', look: 0.4 });
      break;
    }
    case 'stripes': break; // prop only: CHAD + ROMANIA flags CU
    case 'sidebyside': {
      const shake = f >= 320 && f <= 350 ? 7 * Math.sin((f - 320) / 30 * Math.PI * 3) : 0;
      traveller({ expr: 'squint', R: 'up', L: 'up', look: 0.3, headTilt: q(shake, 1) });
      break;
    }
    case 'shade': break; // prop only: blue shade boards ECU
    case 'coincidence': {
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.5, headTilt: -8 }, [45, 0, 0.5]);
      break;
    }
    case 'chad1959': {
      traveller({ expr: 'smile', R: 'point', L: 'hang', look: 0.4 }, [-45, 0, 0.5]);
      break;
    }
    case 'un': {
      traveller({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 }, [134.5, 0, 0.5]);
      diplomat({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [135.5, 0, 0.5]);
      break;
    }
    case 'romaniano': {
      // hard face edge-crop: head shake, "no"
      const shake = f >= 800 && f <= 822 ? 7 * Math.sin((f - 800) / 22 * Math.PI * 3) : 0;
      diplomat({ expr: 'stubborn', R: 'hang', L: 'hang', look: 0.4, headTilt: q(shake, 1) });
      break;
    }
    case 'indomon': {
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [-90, 0, 0.5]);
      break;
    }
    case 'shape': break; // prop only: long vs square flags from above
    case 'ireland': {
      traveller({ expr: 'smile', R: 'point', L: 'hang', look: 0.4 }, [90, 0, 0.5]);
      break;
    }
    case 'why': {
      traveller({ expr: 'squint', R: 'up', L: 'up', look: 0.3 }, [-135, 0, 0.5]);
      break;
    }
    case 'first': {
      traveller({ expr: 'smile', R: 'point', L: 'hang', look: 0.4 }, [-135, 0, 0.5]);
      break;
    }
    case 'shapes': break; // prop only: palette board CU
    case 'crossstar': break; // prop only: cross + star flag cards
    case 'sooner': {
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [-135, 0, 0.5]);
      break;
    }
    case 'families': {
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [-136.2, 0, -2.0]);
      break;
    }
    case 'panafrican': break; // prop only: Pan-African row CU
    case 'slavic': break; // prop only: Pan-Slavic row CU
    case 'join': {
      traveller({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-135, 0, 0.5]);
      break;
    }
    case 'french': {
      traveller({ expr: 'smile', R: 'point', L: 'hang', look: 0.5 }, [-131.5, 0, -1.2]);
      break;
    }
    case 'model': break; // prop only: three mini tricolours + big French flag behind (hero would occlude the middle mini)
    case 'twist': {
      traveller({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 3 }, [135, 0, 0.5]);
      break;
    }
    case 'copy': {
      // hard face edge-crop: head shake, "do not call it a copy"
      const shake = f >= 2180 && f <= 2200 ? 7 * Math.sin((f - 2180) / 20 * Math.PI * 3) : 0;
      traveller({ expr: 'stubborn', R: 'hang', L: 'hang', look: 0.4, headTilt: q(shake, 1) }, [135, 0, 0.5]);
      break;
    }
    case 'clue': {
      traveller({ expr: 'grin', R: 'up', L: 'hang', look: 0.5, headTilt: -4 }, [135, 0, 0.5]);
      break;
    }
    case 'revolution': break; // prop only: French tricolour CU
    case 'family': {
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [-135, 0, 0.5]);
      break;
    }
    case 'payoff': {
      traveller({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [134.5, 0, 0.5]);
      diplomat({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.12 }, [135.5, 0, 0.5]);
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
// FX Y rule: design centre (dy 500) lands at mesh.y + scale*1.07,
// so every FX y = targetCentreY - scale*1.07.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'hook') {
    out.push(FX('quiz', (p) => T.fxQuiz(p), [0, 1.15, -4.0], 0.7));
  }
  if (S.id === 'hook' || S.id === 'chadrom' || S.id === 'stripes' || S.id === 'sidebyside') {
    out.push(FX('nameChad', (p) => T.fxFlagName(p, 'CHAD', 'DARKER BLUE'), [-1.6, 0.67, -2.2], 0.4));
    out.push(FX('nameRom', (p) => T.fxFlagName(p, 'ROMANIA', 'LIGHTER BLUE'), [1.6, 0.67, -2.2], 0.4));
  }
  if (S.id === 'shade') {
    out.push(FX('shadeChad', (p) => T.fxFlagName(p, 'CHAD', 'DARKER'), [-0.55, 0.03, -1.2], 0.3));
    out.push(FX('shadeRom', (p) => T.fxFlagName(p, 'ROMANIA', 'LIGHTER'), [0.55, 0.03, -1.2], 0.3));
  }
  if (S.id === 'coincidence') {
    out.push(FX('year1848', (p) => T.fxYear(p, '1848', 'ROMANIA'), [44.3, 1.15, -2.0], 0.7));
  }
  if (S.id === 'chad1959') {
    out.push(FX('year1959', (p) => T.fxYear(p, '1959', 'CHAD'), [-46.3, 1.15, -2.0], 0.7));
  }
  if (S.id === 'un') {
    out.push(FX('doc2004', (p) => T.fxDoc(p), [135, 1.18, -1.3], 0.65));
  }
  if (S.id === 'indomon' || S.id === 'shape') {
    out.push(FX('nameIndo', (p) => T.fxFlagName(p, 'INDONESIA', 'LONG 2:3'), [-91.7, 0.67, -2.2], 0.4));
    out.push(FX('nameMon', (p) => T.fxFlagName(p, 'MONACO', 'SQUARE 4:5'), [-88.3, 0.67, -2.2], 0.4));
  }
  if (S.id === 'ireland') {
    out.push(FX('nameIre', (p) => T.fxFlagName(p, 'IRELAND', 'GREEN FIRST'), [88.4, 0.67, -2.2], 0.4));
    out.push(FX('nameIvo', (p) => T.fxFlagName(p, 'IVORY COAST', 'ORANGE FIRST'), [91.6, 0.67, -2.2], 0.4));
  }
  if (S.id === 'first' || S.id === 'shapes') {
    out.push(FX('palette', (p) => T.fxPalette(p), [-136.5, 1.14, -2.3], 0.8));
  }
  if (S.id === 'crossstar') {
    out.push(FX('cross', (p) => T.fxCross(p), [-135.6, 1.15, -2.6], 0.7));
    out.push(FX('star', (p) => T.fxStar(p), [-134.4, 1.15, -2.6], 0.7));
  }
  if (S.id === 'why' || S.id === 'sooner' || S.id === 'families' || S.id === 'panafrican' || S.id === 'slavic' || S.id === 'join' || S.id === 'family') {
    out.push(FX('chart', (p) => T.fxChart(p), [-135, 0.4, -3.8], 1.5));
  }
  if (S.id === 'french' || S.id === 'revolution') {
    out.push(FX('year1794', (p) => T.fxYear(p, '1794', 'FRANCE'), [-130.3, 1.15, -2.3], 0.55));
  }
  return out;
};

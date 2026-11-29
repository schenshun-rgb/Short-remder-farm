// Shot plan for "Why Did English Become the World's Language?" (#13) — REAL timing.
// Narration: Brian, 215 words, script.txt. REAL 81.548 s, TOTAL = 2446 frames (30 fps).
// Timing fitted 2026-11-29 to work/phrases.json (44 phrases, silence-align cost 2.70).
// SHOTS are CONTIGUOUS (b+1 = next a): shotAt falls back to the LAST shot in a gap, so gaps
// would flash the payoff scene — never leave a gap. Every cut lands on a phrase pause or,
// for the 3 mid-phrase splits (empire1600s/worldseen, mostnative_a/b, notbest_a/b), on a
// word boundary. Real phrase starts (f = round(s*30)):
// 0 f0 island | 1 f86 billion | 2 f184 one-in-five | 3 f258 how | 4 f345 not-easy |
// 5 f410 not-beautiful | 6 f480 power | 7 f516 pure | 8 f557 ships | 9 f606 1600s |
// 10 f657 empire | 11 f744 peak | 12 f772 quarter | 13 f831 flag-went | 14 f875 followed |
// 15 f918 India | 16 f946 Africa | 17 f977 Australia | 18 f1013 America |
// 19 f1054 factories | 20 f1118 industrial | 21 f1190 machines | 22 f1223 science |
// 23 f1257 new-words | 24 f1319 all-English | 25 f1371 and-then | 26 f1397 faded |
// 27 f1443 just-in-time | 28 f1480 giant | 29 f1533 America | 30 f1562 Hollywood |
// 31 f1604 pop-songs | 32 f1664 all-English | 33 f1705 twist | 34 f1753 most-native |
// 35 f1859 for-every-one | 36 f1929 three | 37 f1991 belong | 38 f2060 not-best |
// 39 f2154 seas | 40 f2256 factories2 | 41 f2294 movies | 42 f2335 rides |
// 43 f2391 still-riding. TOTAL 2446 (last phrase ends f2435, 11-frame tail).
// FACTS (verified by web search 2026-11-29): ~1.5B English speakers, ~375M native (3rd after
// Mandarin, Spanish); official in ~60 states; British Empire peak 1922: ~35.5M km2, ~24% of
// Earth's land, ~458M people (quarter of humanity); spread = empire -> Industrial Revolution
// -> US superpower (Hollywood/pop/internet); twist = ~3 learners per 1 native speaker.
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2446, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 85, light: 'overcast' },
  { id: 'billion', a: 86, b: 183, light: 'day' },
  { id: 'oneinfive', a: 184, b: 257, light: 'day' },
  { id: 'how', a: 258, b: 344, light: 'overcast' },
  { id: 'noteasy', a: 345, b: 409, light: 'overcast' },
  { id: 'notbeautiful', a: 410, b: 479, light: 'overcast' },
  { id: 'power', a: 480, b: 556, light: 'day' },
  { id: 'ships', a: 557, b: 605, light: 'golden' },
  { id: 'empire1600s', a: 606, b: 697, light: 'day' },
  { id: 'worldseen', a: 698, b: 743, light: 'day' },
  { id: 'quarter', a: 744, b: 830, light: 'day' },
  { id: 'flagwent', a: 831, b: 917, light: 'day' },
  { id: 'fourlands', a: 918, b: 1053, light: 'day' },
  { id: 'factories', a: 1054, b: 1117, light: 'evening' },
  { id: 'industrial', a: 1118, b: 1189, light: 'evening' },
  { id: 'machines', a: 1190, b: 1318, light: 'evening' },
  { id: 'allenglish', a: 1319, b: 1370, light: 'evening' },
  { id: 'faded', a: 1371, b: 1442, light: 'evening' },
  { id: 'giant', a: 1443, b: 1561, light: 'night' },
  { id: 'hollywood', a: 1562, b: 1704, light: 'night' },
  { id: 'twist', a: 1705, b: 1752, light: 'day' },
  { id: 'mostnative_a', a: 1753, b: 1807, light: 'day' },
  { id: 'mostnative_b', a: 1808, b: 1858, light: 'day' },
  { id: 'three_a', a: 1859, b: 1928, light: 'day' },
  { id: 'three_b', a: 1929, b: 1990, light: 'day' },
  { id: 'belong', a: 1991, b: 2059, light: 'overcast' },
  { id: 'notbest_a', a: 2060, b: 2091, light: 'sunset' },
  { id: 'notbest_b', a: 2092, b: 2153, light: 'sunset' },
  { id: 'seas', a: 2154, b: 2255, light: 'golden' },
  { id: 'factories2', a: 2256, b: 2293, light: 'evening' },
  { id: 'movies', a: 2294, b: 2334, light: 'night' },
  { id: 'rides', a: 2335, b: 2390, light: 'sunset' },
  { id: 'stillriding', a: 2391, b: 2445, light: 'sunset' },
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
  overcast: { az: 200, el: 38, sky: '#8a96a0', ground: '#6a7a6a', hemi: 1.35, sun: '#dfe4e8', sunI: 1.7, fog: '#a8b8c0', fogNear: 60, fogFar: 800,
    skyTop: '#5a6a7a', skyHor: '#b8c4cc', sat: 0.95, contrast: 1.06, glint: '#dfe8f0', vig: 0.22, shadowExt: 18 },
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
  if (S.id === 'hook' || S.id === 'worldseen' || S.id === 'stillriding') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.8-5.6 m @ fov 34-38 (hero ~60%), CU ~3.2-3.6 m @ fov 28-30 (face 80%+), WS ~8.8-9.5 m @ fov 42-44.
// ISLAND (0,0,0): traveller (0,0,0.5), cottage (-3.5,0,-4), cliff mound (0,0,-8), sea z -8..-30.
// GLOBE (-45,0,0): giant globe (-45,1.7,-2.5) r 1.6 on stand, chart easel (-45,0,-1.2, 'three_b' ONLY),
//   minis at z 0.5-1.3 around (-45,0,0.8).
// MAPWALL (45,0,0): map board (45,2.2,-4) 4.4x2.2, Union Jack pole (46.8,0,-2.5),
//   small globe on table (42.8,1.7,-2.5) r 0.9.
// HARBOUR (-90,0,0): tall ship (-90,0,-6), pier (-90,0,0), sailor (-88.6,0,0.5), sea z -12..-30.
// FACTORY (90,0,0): building (90,0,-6), gear (91.8,1.2,-2.5) r 0.9, worker (88.7,0,0.5),
//   chimneys (88/92,0,-6.5).
// CINEMA (-135,0,0): facade (-135,0,-5), marquee FX (-135,3.2,-3.85), reel (-133.2,1.2,-2.5),
//   torch monument (-135,0,-3.2), starlet (-133.8,0,0.5), palms (+-4.5,0,-6).
// SUNSET (135,0,0): globe (135,1.3,-2.5) r 1.2, bench (133,0,-1.5), teacher (135.9,0,0.5),
//   hill mound (135,0,-6).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, 0, -2, 8.8, 2.6, 2.2, -3.5, 44), K(85, 0, -2, 8.4, 2.6, 2.2, -3.5, 44)],
  billion: [K(86, -45, -2.5, 8.8, 2.6, 2.2, -2.5, 44), K(183, -45, -2.5, 8.4, 2.6, 2.2, -2.5, 44)],
  oneinfive: [K(184, -45, 0.5, 7.5, 1.7, 1.1, 0.5, 40), K(257, -45, 0.5, 7.3, 1.7, 1.1, 0.5, 40)],
  how: [K(258, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(344, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  noteasy: [K(345, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(409, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  notbeautiful: [K(410, 0, 0.5, 3.2, 1.6, 1.55, 0.5, 28), K(479, 0, 0.5, 3.0, 1.6, 1.55, 0.5, 28)],
  power: [K(480, 45, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(556, 45, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  ships: [K(557, -90, -4, 9.5, 2.6, 2.2, -6, 44), K(605, -90, -4, 9.1, 2.6, 2.2, -6, 44)],
  empire1600s: [K(606, 45, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(697, 45, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  worldseen: [K(698, 45, -4, 8.8, 2.4, 2.0, -4, 42), K(743, 45, -4, 8.4, 2.4, 2.0, -4, 42)],
  quarter: [K(744, 45, -4, 4.6, 2.2, 2.2, -4, 32), K(830, 45, -4, 4.4, 2.2, 2.2, -4, 32)],
  flagwent: [K(831, 45.9, -1, 5.6, 1.7, 1.4, -1, 38), K(917, 45.9, -1, 5.4, 1.7, 1.4, -1, 38)],
  fourlands: [K(918, 45, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1053, 45, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  factories: [K(1054, 90, -4, 9.0, 2.6, 2.2, -6, 44), K(1117, 90, -4, 8.6, 2.6, 2.2, -6, 44)],
  industrial: [K(1118, 89.2, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1189, 89.2, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  machines: [K(1190, 91.8, -2.5, 4.6, 1.6, 1.2, -2.5, 34), K(1318, 91.8, -2.5, 4.4, 1.6, 1.2, -2.5, 34)],
  allenglish: [K(1319, 90, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1370, 90, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  faded: [K(1371, 45, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1442, 45, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  giant: [
    { f: 1443, pos: [-135, 1.6, 3.0], look: [-135, 2.2, -3.5], fov: 44 },
    { f: 1561, pos: [-135, 1.6, 3.2], look: [-135, 2.2, -3.5], fov: 44 },
  ],
  hollywood: [K(1562, -134.1, 0.5, 6.2, 1.7, 1.3, 0.5, 38), K(1704, -134.1, 0.5, 6.0, 1.7, 1.3, 0.5, 38)],
  twist: [K(1705, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1752, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  mostnative_a: [K(1753, -45, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1807, -45, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  mostnative_b: [K(1808, -45, 0.5, 3.6, 1.6, 1.55, 0.5, 30), K(1858, -45, 0.5, 3.4, 1.6, 1.55, 0.5, 30)],
  three_a: [K(1859, -45, 0.5, 7.0, 1.7, 1.1, 0.5, 40), K(1928, -45, 0.5, 6.8, 1.7, 1.1, 0.5, 40)],
  three_b: [K(1929, -45, -0.35, 6.8, 2.0, 2.0, -0.35, 32), K(1990, -45, -0.35, 6.6, 2.0, 2.0, -0.35, 32)],
  belong: [K(1991, 0, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(2059, 0, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  notbest_a: [K(2060, 135.1, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(2091, 135.1, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  notbest_b: [K(2092, 135, 0.5, 3.2, 1.6, 1.55, 0.5, 28), K(2153, 135, 0.5, 3.0, 1.6, 1.55, 0.5, 28)],
  seas: [K(2154, -90, -4, 9.5, 2.6, 2.2, -6, 44), K(2255, -90, -4, 9.1, 2.6, 2.2, -6, 44)],
  factories2: [K(2256, 90, -2.5, 7.0, 1.7, 1.3, -2.5, 38), K(2293, 90, -2.5, 6.8, 1.7, 1.3, -2.5, 38)],
  movies: [K(2294, -134.2, -2.5, 7.0, 1.7, 1.4, -2.5, 38), K(2334, -134.2, -2.5, 6.8, 1.7, 1.4, -2.5, 38)],
  rides: [K(2335, 135, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(2390, 135, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  stillriding: [K(2391, 135, -2, 8.8, 2.4, 2.0, -2, 44), K(2445, 135, -2, 8.4, 2.4, 2.0, -2, 44)],
};
const KICKS = [{ f: 1705, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'twist' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(86), flash(258), flash(480), flash(557), flash(606), flash(1054), flash(1371), flash(1443), flash(1705), flash(1991), flash(2060), flash(2154), flash(2256), flash(2294), flash(2335));
  const IS = ['hook', 'how', 'noteasy', 'notbeautiful', 'belong'];
  const GL = ['billion', 'oneinfive', 'twist', 'mostnative_a', 'mostnative_b', 'three_a', 'three_b'];
  const MP = ['power', 'empire1600s', 'worldseen', 'quarter', 'flagwent', 'fourlands', 'faded'];
  const HB = ['ships', 'seas'];
  const FC = ['factories', 'industrial', 'machines', 'allenglish', 'factories2'];
  const CI = ['giant', 'hollywood', 'movies'];
  const SU = ['notbest_a', 'notbest_b', 'rides', 'stillriding'];
  if (IS.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (GL.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (MP.includes(S.id)) c.shadowAt = [45, 1.5, 0];
  if (HB.includes(S.id)) c.shadowAt = [-90, 1.5, 0];
  if (FC.includes(S.id)) c.shadowAt = [90, 1.5, 0];
  if (CI.includes(S.id)) c.shadowAt = [-135, 1.5, 0];
  if (SU.includes(S.id)) c.shadowAt = [135, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['hook', 'billion', 'ships', 'worldseen', 'factories', 'seas', 'stillriding'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// wave: frame number — flags sway gently, globes + gear spin slowly (main.js).
export const worldAt = (f) => {
  const S = shotAt(f);
  return { wave: f };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'evening' ? '#ffd9a8' : S.light === 'night' ? '#c8d4ff' : S.light === 'sunset' ? '#ffd9a8' : S.light === 'overcast' ? '#e8e8e8' : S.light === 'torch' ? '#ffd9a0' : '#ffffff';
  const traveller = (o, pos = [0, 0, 0.5], extra = {}) => out.push(R(T, 'traveller', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const sailor = (o, pos = [-88.6, 0, 0.5], extra = {}) => out.push(R(T, 'sailor', { seed: 6, blink: blinkAt(f, 6), ...idle(f, 6), ...o }, pos, { tint, ...extra }));
  const worker = (o, pos = [88.7, 0, 0.5], extra = {}) => out.push(R(T, 'workB', { seed: 7, blink: blinkAt(f, 7), ...idle(f, 7), ...o }, pos, { tint, ...extra }));
  const starlet = (o, pos = [-133.8, 0, 0.5], extra = {}) => out.push(R(T, 'civB', { seed: 8, blink: blinkAt(f, 8), ...idle(f, 8), ...o }, pos, { tint, ...extra }));
  const teacher = (o, pos = [135.9, 0, 0.5], extra = {}) => out.push(R(T, 'civA', { seed: 9, blink: blinkAt(f, 9), ...idle(f, 9), ...o }, pos, { tint, ...extra }));
  const mini = (who, seed, pos, o = {}) => out.push(R(T, who, { seed, blink: blinkAt(f, seed), ...idle(f, seed), ...o }, pos, { tint, s: 0.45 }));
  switch (S.id) {
    case 'hook': {
      traveller({ expr: 'grin', R: 'wave', L: 'hang', look: 0.3, wv: f * 0.15 });
      break;
    }
    case 'billion': {
      // scale shot: globe + crowd of minis, no hero. Clustered at the globe's base
      // (z -0.5) and tight (±0.9 m): at z 1.0 the frame is too narrow at their depth
      // and the outer two fell off both edges (Sheet B f0155).
      mini('civA', 11, [-45.9, 0, -0.5], { expr: 'grin', R: 'wave', wv: f * 0.15 });
      mini('civC', 12, [-45, 0, -0.5], { expr: 'smile', R: 'up' });
      mini('workA', 13, [-44.1, 0, -0.5], { expr: 'grin', R: 'wave', wv: f * 0.12 });
      break;
    }
    case 'oneinfive': {
      // five minis in a row; the middle one waves (1 in 5). Clustered tight (0.7 m apart)
      // so all five fit the frame — at MS distance the half-width is only ~1.1 m.
      mini('civA', 11, [-46.4, 0, 0.5], { expr: 'neutral' });
      mini('civC', 12, [-45.7, 0, 0.5], { expr: 'neutral' });
      mini('workA', 13, [-45, 0, 0.5], { expr: 'grin', R: 'wave', wv: f * 0.15 });
      mini('civB', 14, [-44.3, 0, 0.5], { expr: 'neutral' });
      mini('worker2', 15, [-43.6, 0, 0.5], { expr: 'neutral' });
      break;
    }
    case 'how': {
      traveller({ expr: 'squint', R: 'up', L: 'up', look: 0.3 });
      break;
    }
    case 'noteasy': {
      const shake = f >= 355 && f <= 390 ? 7 * Math.sin((f - 430) / 40 * Math.PI * 3) : 0;
      traveller({ expr: 'squint', R: 'hang', L: 'hang', look: 0.3, headTilt: q(shake, 1) });
      break;
    }
    case 'notbeautiful': {
      traveller({ expr: 'squint', R: 'cheek', L: 'hang', look: 0.4, headTilt: -6 });
      break;
    }
    case 'power': {
      // hero was at the ISLAND default pos — must pass the MAPWALL pos explicitly.
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [45, 0, 0.5]);
      break;
    }
    case 'ships': {
      // both actors pulled back to z -0.5 and the sailor in tight: at z 0.5 he sat
      // too close to the camera and fell off the right edge (Sheet A f0671).
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [-90, 0, -0.5]);
      sailor({ expr: 'smile', R: 'wave', L: 'hang', look: 0.3, wv: f * 0.15 }, [-89.3, 0, -0.5]);
      break;
    }
    case 'empire1600s': {
      traveller({ expr: 'smile', R: 'point', L: 'hang', look: 0.5 }, [45, 0, 0.5]);
      break;
    }
    case 'worldseen': {
      traveller({ expr: 'grin', R: 'up', L: 'up', look: 0.4 }, [45, 0, 0.5]);
      break;
    }
    case 'quarter': break; // prop only: 1922 map card CU
    case 'flagwent': {
      // centred on the look x (45.9): at x 45 the hero was half cut at the left edge (Sheet B f1007).
      traveller({ expr: 'smile', R: 'point', L: 'hang', look: 0.5 }, [45.9, 0, 0.5]);
      break;
    }
    case 'fourlands': {
      // Sheet C fix: hero at x=45 stood in front of the lands card and hid
      // AUSTRALIA (partly) + AMERICA (fully). Hero 0.4 m left, card 0.7 m
      // right -> all five lines clear of the hero at every frame of the shot.
      // (First try x=44 was too far: 1 m = ~506 px at this depth, the hero
      // was cut off at the left edge. 0.4 m = ~202 px.)
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [44.6, 0, 0.5]);
      break;
    }
    case 'factories': {
      traveller({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 }, [90, 0, 0.5]);
      // worker at the 88.7 default was ~90% off the left edge in the WS (Sheet A f1127).
      worker({ expr: 'smile', R: 'point', L: 'hang', look: 0.4 }, [89.4, 0, 0.5]);
      break;
    }
    case 'industrial': {
      worker({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 });
      traveller({ expr: 'smile', R: 'hang', L: 'hang', look: 0.4 }, [90, 0, 0.5]);
      break;
    }
    case 'machines': break; // prop only: big gear CU
    case 'allenglish': {
      traveller({ expr: 'grin', R: 'up', L: 'hang', look: 0.4 }, [90, 0, 0.5]);
      break;
    }
    case 'faded': {
      traveller({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.2, headTilt: 6 }, [45, 0, 0.5]);
      break;
    }
    case 'giant': {
      // actors stand at the monument's base (z -2.5) and the camera pulls back:
      // at z 0.5 the hero was a giant blurred face and the starlet was out of frame.
      starlet({ expr: 'grin', R: 'point', L: 'hang', look: 0.6, headTilt: -8 }, [-134.4, 0, -2.5]);
      traveller({ expr: 'grin', R: 'up', L: 'hang', look: 0.6, headTilt: -8 }, [-135, 0, -2.5]);
      break;
    }
    case 'hollywood': {
      // pair centred on the look x (-134.1), ±0.5 m: at the old spots the traveller
      // was half cut at the left edge (Sheet A f1613).
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [-134.6, 0, 0.5]);
      starlet({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-133.6, 0, 0.5]);
      break;
    }
    case 'twist': {
      traveller({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 3 }, [-45, 0, 0.5]);
      break;
    }
    case 'mostnative_a': {
      traveller({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 }, [-45, 0, 0.5]);
      break;
    }
    case 'mostnative_b': {
      const shake = f >= 1810 && f <= 1840 ? 6 * Math.sin((f - 1800) / 30 * Math.PI * 3) : 0;
      traveller({ expr: 'squint', R: 'hang', L: 'hang', look: 0.4, headTilt: q(shake, 1) }, [-45, 0, 0.5]);
      break;
    }
    case 'three_a': {
      // 1 native apart on the left, 3 learners grouped on the right (0.8 m apart, fits frame)
      mini('civA', 11, [-46.2, 0, 0.5], { expr: 'neutral' });
      mini('civC', 12, [-45.4, 0, 0.5], { expr: 'smile', R: 'wave', wv: f * 0.12 });
      mini('workA', 13, [-44.6, 0, 0.5], { expr: 'smile', R: 'wave', wv: f * 0.15 });
      mini('civB', 14, [-43.8, 0, 0.5], { expr: 'smile', R: 'wave', wv: f * 0.1 });
      break;
    }
    case 'three_b': break; // prop only: 3-to-1 chart CU
    case 'belong': {
      traveller({ expr: 'squint', R: 'up', L: 'up', look: 0.3 });
      break;
    }
    case 'notbest_a': {
      traveller({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 }, [134.6, 0, 0.5]);
      teacher({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [135.4, 0, 0.5]);
      break;
    }
    case 'notbest_b': {
      const shake = f >= 2105 && f <= 2135 ? 7 * Math.sin((f - 2170) / 30 * Math.PI * 3) : 0;
      traveller({ expr: 'stubborn', R: 'hang', L: 'hang', look: 0.4, headTilt: q(shake, 1) }, [135, 0, 0.5]);
      break;
    }
    case 'seas': {
      // same fix as 'ships': sailor at the default pos fell off the right edge.
      traveller({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-90, 0, -0.5]);
      sailor({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.12 }, [-89.3, 0, -0.5]);
      break;
    }
    case 'factories2': {
      // actors at the gear's depth (z -1.5) with the camera pulled to WS d 7.0:
      // at z 0.5 the hero was a giant blurred CU (Sheet A f2345).
      worker({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [89.5, 0, -1.5]);
      traveller({ expr: 'smile', R: 'hang', L: 'hang', look: 0.4 }, [90.5, 0, -1.5]);
      break;
    }
    case 'movies': {
      // same fix as 'factories2': starlet was a giant blurred face (Sheet A f2393).
      starlet({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [-133.7, 0, -1.5]);
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [-134.7, 0, -1.5]);
      break;
    }
    case 'rides': {
      traveller({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [135, 0, 0.5]);
      break;
    }
    case 'stillriding': {
      traveller({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [134.2, 0, 0.5]);
      teacher({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.12 }, [135.8, 0, 0.5]);
      mini('civA', 11, [133.5, 0, 1.0], { expr: 'grin', R: 'wave', wv: f * 0.15 });
      mini('civC', 12, [136.5, 0, 1.0], { expr: 'grin', R: 'wave', wv: f * 0.1 });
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
    out.push(FX('how', (p) => T.fxBig(p, 'HOW?', 'ONE SMALL ISLAND'), [0, 2.30, -2.0], 0.65));
  }
  if (S.id === 'billion') {
    out.push(FX('billion', (p) => T.fxBig(p, '1.5 BILLION', 'PEOPLE SPEAK IT'), [-45, 2.96, -2.5], 0.55));
  }
  if (S.id === 'oneinfive') {
    out.push(FX('oneinfive', (p) => T.fxBig(p, '1 IN 5', 'HUMANS ON EARTH'), [-45, 1.15, -0.6], 0.7));
  }
  if (S.id === 'power') {
    out.push(FX('power', (p) => T.fxBig(p, 'POWER', 'NOT BEAUTY'), [45, 2.30, -2.0], 0.65));
  }
  if (S.id === 'empire1600s') {
    out.push(FX('year1600s', (p) => T.fxYear(p, '1600s', 'BRITAIN'), [45, 2.30, -2.0], 0.65));
  }
  if (S.id === 'quarter') {
    out.push(FX('map1922', (p) => T.fxMapCard(p), [45, 0.4, -3.8], 1.5));
  }
  if (S.id === 'flagwent') {
    out.push(FX('nameJack', (p) => T.fxFlagName(p, 'UNION JACK', 'FOLLOWED THE FLAG'), [46.8, 0.67, -2.2], 0.4));
  }
  if (S.id === 'fourlands') {
    out.push(FX('lands', (p) => T.fxLands(p), [45.7, 0.4, -3.8], 1.5));
  }
  if (S.id === 'industrial') {
    out.push(FX('factory', (p) => T.fxFactorySign(p), [90, 2.30, -2.0], 0.65));
  }
  if (S.id === 'allenglish') {
    out.push(FX('book', (p) => T.fxBook(p), [90, 2.30, -2.0], 0.65));
  }
  if (S.id === 'giant') {
    out.push(FX('america', (p) => T.fxBig(p, 'AMERICA', 'A NEW GIANT'), [-135, 1.84, -2.0], 0.9));
  }
  if (S.id === 'hollywood') {
    out.push(FX('marquee', (p) => T.fxMarquee(p), [-135, 2.34, -3.85], 0.8));
  }
  if (S.id === 'three_b') {
    out.push(FX('threeToOne', (p) => T.fxThreeToOne(p), [-45, 0.4, -0.35], 1.5));
  }
  return out;
};

// Shot plan for "Why Were the Pyramids Built, and Who Built Them?" (#11) — timed to voice.mp3 (88.932 s, 30 fps).
// Narration: Brian, 235 words, 38 phrases, TOTAL = 2668 frames (30 fps).
// Phrases: 0 "Four thousand, five hundred years ago," 0.00-2.36 | 1 "Egyptians stacked more than two million stone blocks into a mountain." 2.68-6.25 |
// 2 "And it is still standing." 6.79-7.88 | 3 "Those are the Pyramids of Giza." 8.45-9.92 |
// 4 "Three giant tombs," 10.37-11.54 | 5 "built for three kings." 11.85-12.85 |
// 6 "Khufu," 13.39-13.95 | 7 "Khafre, and Menkaure." 14.28-15.75 |
// 8 "The biggest one," 16.53-17.25 | 9 "the Great Pyramid of Khufu," 17.66-19.24 |
// 10 "was once 147 metres tall." 19.64-22.15 | 11 "It stayed the tallest human-made building for four thousand years." 22.69-26.24 |
// 12 "But why build a mountain for a dead king?" 26.85-28.86 | 13 "Because Egyptians believed their king became a god after death." 29.47-32.99 |
// 14 "The pyramid was his staircase to the sky." 33.65-36.04 | 15 "Its shape may copy the first mound of land that rose from the sea." 36.56-39.96 |
// 16 "And here is the part most people get wrong." 40.57-42.58 | 17 "Slaves did not build it." 43.37-44.65 |
// 18 "Archaeologists found the workers' town," 45.23-47.26 | 19 "with bakeries and cattle bones." 47.64-49.14 |
// 20 "These were skilled Egyptian workers," 49.64-51.45 | 21 "paid in bread and beer." 51.87-52.83 |
// 22 "They worked in rotating crews, mostly farmers," 53.38-55.73 | 23 "while the Nile flooded their fields." 56.13-57.75 |
// 24 "They dragged each block on a wooden sledge," 58.27-60.41 | 25 "over wet sand." 60.75-61.62 |
// 26 "They floated stone down the Nile on boats." 62.26-64.31 | 27 "We even have a diary." 64.87-65.94 |
// 28 "An inspector named Merer logged his limestone deliveries, day by day." 66.40-69.86 |
// 29 "How they lifted the topmost blocks, we still do not know." 70.35-73.13 |
// 30 "Ramps, levers," 73.76-74.91 | 31 "maybe both." 75.07-75.64 |
// 32 "But here is the twist..." 76.25-77.51 | 33 "The pyramid was never about the stone." 78.18-79.95 |
// 34 "It was about a promise." 80.53-81.65 | 35 "That a king would never be forgotten." 82.23-83.86 |
// 36 "Four thousand, five hundred years later," 84.58-86.69 | 37 "the promise is still standing." 87.02-88.51
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2668, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 79, light: 'day' },
  { id: 'haul', a: 80, b: 203, light: 'day' },
  { id: 'standing', a: 204, b: 253, light: 'day' },
  { id: 'giza', a: 254, b: 310, light: 'day' },
  { id: 'threekings', a: 311, b: 401, light: 'day' },
  { id: 'names', a: 402, b: 495, light: 'day' },
  { id: 'biggest', a: 496, b: 529, light: 'day' },
  { id: 'blockcu', a: 530, b: 588, light: 'day' },
  { id: 'tall147', a: 589, b: 680, light: 'day' },
  { id: 'tallest', a: 681, b: 804, light: 'day' },
  { id: 'why', a: 805, b: 883, light: 'torch' },
  { id: 'god', a: 884, b: 1008, light: 'torch' },
  { id: 'staircase', a: 1009, b: 1096, light: 'day' },
  { id: 'mound', a: 1097, b: 1216, light: 'golden' },
  { id: 'wrong', a: 1217, b: 1300, light: 'day' },
  { id: 'slaves', a: 1301, b: 1356, light: 'day' },
  { id: 'town', a: 1357, b: 1428, light: 'evening' },
  { id: 'bakery', a: 1429, b: 1488, light: 'evening' },
  { id: 'skilled', a: 1489, b: 1555, light: 'day' },
  { id: 'breadbeer', a: 1556, b: 1600, light: 'evening' },
  { id: 'crews', a: 1601, b: 1683, light: 'day' },
  { id: 'nileflood', a: 1684, b: 1747, light: 'golden' },
  { id: 'sledge', a: 1748, b: 1821, light: 'day' },
  { id: 'wetsand', a: 1822, b: 1867, light: 'day' },
  { id: 'boats', a: 1868, b: 1945, light: 'golden' },
  { id: 'diary', a: 1946, b: 1991, light: 'evening' },
  { id: 'merer', a: 1992, b: 2109, light: 'evening' },
  { id: 'topmost', a: 2110, b: 2212, light: 'day' },
  { id: 'ramps', a: 2213, b: 2287, light: 'day' },
  { id: 'twist', a: 2288, b: 2344, light: 'night' },
  { id: 'stone', a: 2345, b: 2415, light: 'night' },
  { id: 'promise', a: 2416, b: 2466, light: 'night' },
  { id: 'cartouche', a: 2467, b: 2537, light: 'night' },
  { id: 'timelapse', a: 2538, b: 2610, light: 'sunset' },
  { id: 'payoff', a: 2611, b: 2667, light: 'sunset' },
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
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook' || S.id === 'threekings' || S.id === 'payoff') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.6 m @ fov 30 (face 80%+), WS ~8.8 m @ fov 42.
// GIZA (0,0,0): worker (0,0,0.5), pharaoh (1.2,0,-0.3), sledge (-2.5,0,-2), stele (-3.2,0,-3.2),
//   ramp base (-12,0,-22), Khufu apex (0,28,-45), sphinx (2.5,0,-13), top platform (0,24,-41.5),
//   Khafre (-10,0,-50) h20, Menkaure (-15,0,-54) h13, stairs (0,0,-2)->(0,2.7,-8.6).
// QUARRY (-45,0,0): workers (0,0,0.5) local, quarry wall (0,4,-9), ramp (-3,0,-4), blocks scattered.
// TOWN (45,0,0): archaeologist/Merer (0,0,0.5) local, bakery oven (-2.5,0,-2), scribe board (0,1.9,-2.6).
// NILE (-90,0,0): worker (-90,0,-2), water (-90,0.06,-18), boats (-92,0,-16) (-86,0,-20), mound (-86,0,-18).
// TOMB (90,0,0): pharaoh (0,0,0.5) local, priest (1.5,0,0.2), sarcophagus (0,0,-2.5).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, -2, 0.5, 13, 2.2, 5.0, -22, 48), K(79, -2, 0.5, 12.5, 2.2, 5.0, -22, 48)],
  haul: [K(80, -11.6, -20, 6.5, 1.7, 1.5, -20, 40), K(203, -11.6, -20, 6.3, 1.7, 1.5, -20, 40)],
  standing: [K(204, 0, 0.5, 8.8, 2.2, 3.0, -12, 44), K(253, 0, 0.5, 8.4, 2.2, 3.0, -12, 44)],
  giza: [
    { f: 254, pos: [0, 22, -31], look: [0, 28.3, -45], fov: 30 },
    { f: 310, pos: [0, 22, -30.8], look: [0, 28.3, -45], fov: 30 },
  ],
  threekings: [K(311, -2, 0.5, 13, 2.2, 5.0, -22, 48), K(401, -2, 0.5, 12.5, 2.2, 5.0, -22, 48)],
  names: [K(402, -3.2, -3.0, 3.6, 1.9, 1.9, -3.0, 30), K(495, -3.2, -3.0, 3.5, 1.9, 1.9, -3.0, 30)],
  biggest: [
    { f: 496, pos: [0, 0.8, 3.2], look: [0.3, 10, -35], fov: 30 },
    { f: 529, pos: [0, 0.8, 3.0], look: [0.3, 10, -35], fov: 30 },
  ],
  blockcu: [K(530, -2.5, -2, 5.2, 1.5, 0.9, -2, 32), K(588, -2.5, -2, 5.0, 1.5, 0.9, -2, 32)],
  tall147: [
    { f: 589, pos: [0, 2, -8], look: [0, 10, -40], fov: 40 },
    { f: 640, pos: [0, 10, -12], look: [0, 20, -44], fov: 38 },
    { f: 680, pos: [0, 18, -16], look: [0, 27, -45], fov: 36 },
  ],
  tallest: [K(681, 0, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(804, 0, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  why: [K(805, 90.75, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(883, 90.75, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  god: [K(884, 90.75, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1008, 90.75, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  staircase: [K(1009, 0, -3, 4.8, 2.4, 2.0, -3, 34), K(1096, 0, -3, 4.6, 2.4, 2.0, -3, 34)],
  mound: [K(1097, -90, -2, 7.8, 2.2, 1.5, -18, 42), K(1216, -90, -2, 7.4, 2.2, 1.5, -18, 42)],
  wrong: [K(1217, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1300, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  slaves: [K(1301, -45, 0.5, 3.2, 1.6, 1.55, 0.5, 28), K(1356, -45, 0.5, 3.0, 1.6, 1.55, 0.5, 28)],
  town: [K(1357, 45, 0.5, 7.8, 2.2, 2.0, -4, 42), K(1428, 45, 0.5, 7.4, 2.2, 2.0, -4, 42)],
  bakery: [K(1429, 42.5, -2, 5.6, 2.4, 0.6, -2, 34), K(1488, 42.5, -2, 5.4, 2.4, 0.6, -2, 34)],
  skilled: [K(1489, -45.5, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1555, -45.5, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  breadbeer: [K(1556, 42.5, -1.85, 3.6, 1.8, 1.8, -1.85, 30), K(1600, 42.5, -1.85, 3.5, 1.8, 1.8, -1.85, 30)],
  crews: [K(1601, -47.6, -3, 7.0, 1.7, 1.3, -3, 40), K(1683, -47.6, -3, 6.8, 1.7, 1.3, -3, 40)],
  nileflood: [K(1684, -90, -2, 8.8, 2.2, 1.5, -18, 42), K(1747, -90, -2, 8.4, 2.2, 1.5, -18, 42)],
  sledge: [K(1748, -2.5, -2, 5.2, 1.5, 0.9, -2, 32), K(1821, -2.5, -2, 5.0, 1.5, 0.9, -2, 32)],
  wetsand: [K(1822, -1.9, -2, 5.6, 1.4, 0.9, -2, 34), K(1867, -1.9, -2, 5.4, 1.4, 0.9, -2, 34)],
  boats: [K(1868, -90, -2, 7.8, 2.2, 1.5, -18, 42), K(1945, -90, -2, 7.4, 2.2, 1.5, -18, 42)],
  diary: [K(1946, 45, -2.45, 3.6, 1.9, 1.9, -2.45, 30), K(1991, 45, -2.45, 3.5, 1.9, 1.9, -2.45, 30)],
  merer: [K(1992, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2109, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  topmost: [
    { f: 2110, pos: [0, 26, -33], look: [0, 24.8, -41.5], fov: 36 },
    { f: 2212, pos: [0, 26, -33.4], look: [0, 24.8, -41.5], fov: 36 },
  ],
  ramps: [
    { f: 2213, pos: [-45.5, 2.2, 0.5], look: [-48, 1.2, -4.5], fov: 36 },
    { f: 2287, pos: [-45.5, 2.2, 0.3], look: [-48, 1.2, -4.5], fov: 36 },
  ],
  twist: [K(2288, 1.2, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2344, 1.2, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  stone: [K(2345, 0, 0.5, 8.8, 2.2, 3.0, -12, 44), K(2415, 0, 0.5, 8.4, 2.2, 3.0, -12, 44)],
  promise: [K(2416, 0, 0.5, 6.0, 1.7, 1.3, 0.5, 40), K(2466, 0, 0.5, 5.8, 1.7, 1.3, 0.5, 40)],
  cartouche: [K(2467, -3.2, -3.0, 3.6, 1.9, 1.9, -3.0, 30), K(2537, -3.2, -3.0, 3.5, 1.9, 1.9, -3.0, 30)],
  timelapse: [K(2538, -2, 0.5, 13, 2.2, 5.0, -22, 48), K(2610, -2, 0.5, 12.5, 2.2, 5.0, -22, 48)],
  payoff: [K(2611, 0, 0.5, 8.8, 2.2, 3.0, -12, 44), K(2667, 0, 0.5, 8.4, 2.2, 3.0, -12, 44)],
};
const KICKS = [{ f: 2288, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'twist' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(805), flash(1009), flash(1097), flash(1217), flash(1357), flash(1489), flash(1556), flash(1601), flash(1684), flash(1748), flash(1868), flash(1946), flash(2110), flash(2213), flash(2288), flash(2538));
  const G = ['hook', 'haul', 'standing', 'giza', 'threekings', 'names', 'biggest', 'blockcu', 'tall147', 'tallest', 'staircase', 'sledge', 'wetsand', 'topmost', 'twist', 'stone', 'promise', 'cartouche', 'timelapse', 'payoff'];
  const Q = ['wrong', 'slaves', 'skilled', 'crews', 'ramps'];
  const T = ['town', 'bakery', 'breadbeer', 'diary', 'merer'];
  const N = ['mound', 'nileflood', 'boats'];
  if (G.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (Q.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (T.includes(S.id)) c.shadowAt = [45, 1.5, 0];
  if (N.includes(S.id)) c.shadowAt = [-90, 1.5, 0];
  if (S.id === 'why' || S.id === 'god') c.shadowAt = [90, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['hook', 'threekings', 'standing', 'stone', 'payoff', 'timelapse', 'mound', 'nileflood', 'boats', 'town'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// sledgeK: 0..1 sledge progress up the ramp (shots haul, crews; 0.5 static in sledge CU).
// moundK: 0..1 primeval mound rising from the Nile (shot mound).
// ascendK: 0..1 pharaoh climbing the staircase to the sun (shot staircase).
// sunK: 0..1 sun disc crossing the sky (shot timelapse); moonK: 0..1 moon rising at the end.
export const worldAt = (f) => {
  const S = shotAt(f);
  let sledgeK = 0.5, moundK = 0, ascendK = 0, sunK = 0, moonK = 0;
  if (S.id === 'haul') sledgeK = smooth(ramp(f, S.a, S.b));
  if (S.id === 'crews') sledgeK = 0.3 + 0.7 * smooth(ramp(f, S.a, S.b));
  if (S.id === 'mound') moundK = smooth(ramp(f, S.a, S.b));
  if (S.id === 'staircase') ascendK = smooth(ramp(f, S.a, S.b));
  if (S.id === 'timelapse') { sunK = smooth(ramp(f, S.a, S.b)); moonK = smooth(ramp(f, S.a + 55, S.b)); }
  return { sledgeK, moundK, ascendK, sunK, moonK };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'night' ? '#c8d4ff' : S.light === 'torch' ? '#ffd9a0' : S.light === 'evening' ? '#ffd9a8' : S.light === 'sunset' ? '#ffd9a8' : '#ffffff';
  const worker = (o, pos = [0, 0, 0.5], extra = {}) => out.push(R(T, 'worker', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const worker2 = (o, pos = [-1.5, 0, 0.5], extra = {}) => out.push(R(T, 'worker2', { seed: 7, blink: blinkAt(f, 7), ...idle(f, 7), ...o }, pos, { tint, ...extra }));
  const pharaoh = (o, pos = [1.2, 0, -0.3], extra = {}) => out.push(R(T, 'pharaoh', { seed: 5, blink: blinkAt(f, 5), ...idle(f, 5), ...o }, pos, { tint, ...extra }));
  const priest = (o, pos = [2.6, 0, -0.5], extra = {}) => out.push(R(T, 'priest', { seed: 9, blink: blinkAt(f, 9), ...idle(f, 9), ...o }, pos, { tint, ...extra }));
  const merer = (o, pos = [45, 0, 0.5], extra = {}) => out.push(R(T, 'merer', { seed: 11, blink: blinkAt(f, 11), ...idle(f, 11), ...o }, pos, { tint, ...extra }));
  const archaeologist = (o, pos = [45, 0, 0.5], extra = {}) => out.push(R(T, 'archaeologist', { seed: 13, blink: blinkAt(f, 13), ...idle(f, 13), ...o }, pos, { tint, ...extra }));
  const W_ = worldAt(f);
  switch (S.id) {
    case 'hook': {
      worker({ expr: 'grin', R: 'wave', L: 'hang', look: 0.3, wv: f * 0.15 });
      pharaoh({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 });
      break;
    }
    case 'haul': {
      // three workers in a line, leaning into the rope up the ramp
      const lean = q(6 * Math.sin(f * 0.25), 1);
      worker({ expr: 'neutral', R: 'reach', L: 'reach', look: 0.4, tilt: lean }, [-12.1, 0, -19.2]);
      worker2({ expr: 'neutral', R: 'reach', L: 'reach', look: 0.4, tilt: lean }, [-11.6, 0, -18.6]);
      out.push(R(T, 'worker2', { seed: 17, blink: blinkAt(f, 17), ...idle(f, 17), expr: 'neutral', R: 'reach', L: 'reach', look: 0.4, tilt: lean }, [-11.1, 0, -18.0], { tint }));
      break;
    }
    case 'standing': {
      worker({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 });
      break;
    }
    case 'giza': break; // prop only: gold capstone CU
    case 'threekings': {
      pharaoh({ expr: 'smile', R: 'up', L: 'hang', look: 0.4 });
      worker({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 });
      worker2({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-1.5, 0, 0.8]);
      break;
    }
    case 'names': break; // prop only: cartouche FX
    case 'biggest': {
      worker({ expr: 'grin', R: 'hang', L: 'hang', look: 0.5, headTilt: -8 });
      break;
    }
    case 'blockcu': break; // prop only: limestone block on sledge CU
    case 'tall147': break; // prop only: crane up the pyramid face
    case 'tallest': {
      worker({ expr: 'smile', R: 'point', L: 'hang', look: 0.4 }, [-0.7, 0, 0.5]);
      break;
    }
    case 'why': {
      pharaoh({ expr: 'squint', R: 'up', L: 'up', look: 0.3 }, [90, 0, 0.5]);
      priest({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [91.5, 0, 0.2]);
      break;
    }
    case 'god': {
      pharaoh({ expr: 'grin', R: 'up', L: 'up', look: 0.5, headTilt: -4 }, [90, 0, 0.5]);
      priest({ expr: 'smile', R: 'hang', L: 'belly', look: 0.3, headTilt: 6 }, [91.5, 0, 0.2]);
      break;
    }
    case 'staircase': {
      // pharaoh climbs the staircase toward the sun disc
      const k = W_.ascendK;
      pharaoh({ expr: 'smile', R: 'up', L: 'hang', look: 0.5 }, [0, k * 2.4, -1.5 - k * 6], { blob: false });
      break;
    }
    case 'mound': {
      worker({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [-90, 0, -2]);
      break;
    }
    case 'wrong': {
      worker({ expr: 'squint', R: 'up', L: 'up', look: 0.3 }, [-45, 0, 0.5]);
      break;
    }
    case 'slaves': {
      // hard face edge-crop: head shake, "no"
      const shake = f >= 1310 && f <= 1340 ? 7 * Math.sin((f - 1310) / 30 * Math.PI * 3) : 0;
      worker({ expr: 'stubborn', R: 'hang', L: 'hang', look: 0.4, headTilt: q(shake, 1) }, [-45, 0, 0.5]);
      break;
    }
    case 'town': {
      archaeologist({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 });
      break;
    }
    case 'bakery': break; // prop only: bread oven CU
    case 'skilled': {
      worker({ expr: 'neutral', R: 'lift', L: 'hang', look: 0.4 }, [-45, 0, 0.5]);
      worker2({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 }, [-46.2, 0, 0.8]);
      break;
    }
    case 'breadbeer': break; // prop only: bread + beer jars FX
    case 'crews': {
      const lean = q(6 * Math.sin(f * 0.25), 1);
      worker({ expr: 'neutral', R: 'reach', L: 'reach', look: 0.4, tilt: lean }, [-48.1, 0, -2.2]);
      worker2({ expr: 'neutral', R: 'reach', L: 'reach', look: 0.4, tilt: lean }, [-47.6, 0, -1.6]);
      out.push(R(T, 'worker2', { seed: 17, blink: blinkAt(f, 17), ...idle(f, 17), expr: 'neutral', R: 'reach', L: 'reach', look: 0.4, tilt: lean }, [-47.1, 0, -1.0], { tint }));
      break;
    }
    case 'nileflood': {
      worker({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-90, 0, -2]);
      break;
    }
    case 'sledge': break; // prop only: sledge + ropes CU
    case 'wetsand': {
      worker({ expr: 'neutral', R: 'reach', L: 'hang', look: 0.4 }, [-1.2, 0, -1.2]);
      break;
    }
    case 'boats': {
      worker({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-92, 0.2, -15.2]);
      break;
    }
    case 'diary': break; // prop only: Merer's papyrus FX
    case 'merer': {
      merer({ expr: 'neutral', R: 'reach', L: 'hang', look: 0.4, headTilt: 4 });
      break;
    }
    case 'topmost': {
      worker({ expr: 'squint', R: 'up', L: 'hang', look: 0.5, headTilt: -6 }, [-0.8, 24, -41.5]);
      worker2({ expr: 'squint', R: 'up', L: 'up', look: 0.5, headTilt: -4 }, [0.9, 24, -41.8]);
      break;
    }
    case 'ramps': break; // prop only: ramp + lever CU
    case 'twist': {
      pharaoh({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 3 });
      break;
    }
    case 'stone': {
      worker({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 });
      pharaoh({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 });
      break;
    }
    case 'promise': {
      pharaoh({ expr: 'smile', R: 'hang', L: 'hang', look: 0.4 }, [0.9, 0, -0.3]);
      worker({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-0.9, 0, 0.8]);
      break;
    }
    case 'cartouche': break; // prop only: cartouche FX at night
    case 'timelapse': break; // prop only: sun/moon time-lapse over Giza
    case 'payoff': {
      worker({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 });
      pharaoh({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.12 });
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
// FX Y rule (learned on #8/#10): design centre (dy 500) lands at mesh.y + scale*1.065,
// so every FX y = targetCentreY - scale*1.065. Easel/board charts: centre 1.9, s 0.7 -> y 1.30.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const W_ = worldAt(f);
  if (S.id === 'haul' || S.id === 'crews') {
    const k = q(W_.sledgeK, 2);
    const dpos = S.id === 'haul' ? [-11.6, 0.25, -20.5] : [-47.6, 0.25, -4.5];
    out.push(FX('dust' + k, (p) => T.fxDust(p, Math.min(1, k + 0.2), '#e8dcc4'), dpos, 0.8));
  }
  if (S.id === 'names') {
    out.push(FX('cartouche', (p) => T.fxCartouche(p, 'KHUFU', 'KHAFRE', 'MENKAURE'), [-3.2, 1.30, -3.0], 0.7));
  }
  if (S.id === 'tallest') {
    out.push(FX('measure', (p) => T.fxMeasure(p), [0.65, 0.9, -0.6], 0.45));
  }
  if (S.id === 'mound') {
    const t = q((f - S.a) / 60, 2);
    out.push(FX('splash' + t, (p) => { p.g.translate(0, 130); p.g.scale(0.75, 0.75); T.fxSplash(p, t); }, [-86, 0.1, -17], 1.6));
  }
  if (S.id === 'breadbeer') {
    out.push(FX('breadbeer', (p) => T.fxBreadBeer(p), [42.5, 1.15, -1.85], 0.6));
  }
  if (S.id === 'wetsand') {
    const t = q(((f - S.a) / 30) % 1, 2);
    out.push(FX('drip' + t, (p) => T.fxDrip(p), [-2.2, 1.6 - t * 0.9, -1.9], 0.18));
    out.push(FX('splash2' + t, (p) => { p.g.translate(0, 130); p.g.scale(0.5, 0.5); T.fxSplash(p, t); }, [-2.5, 0.1, -2], 1.0));
  }
  if (S.id === 'diary') {
    out.push(FX('papyrus', (p) => T.fxPapyrus(p), [45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'cartouche') {
    out.push(FX('cartoucheN', (p) => T.fxCartouche(p, 'KHUFU', '', ''), [-3.2, 1.30, -3.0], 0.7));
  }
  return out;
};

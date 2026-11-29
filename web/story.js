// Shot plan for "Epstein Files: 218 Signatures That Force Congress to Choose" (test video) — timed to voice.mp3 (78.251 s, 30 fps).
// Narration: Brian, 225 words, 34 phrases, TOTAL = 2348 frames (30 fps).
// Phrases: 0 "One piece of paper just forced the United States Congress to vote." 0.00-2.96 | 1 "It is called a discharge petition." 3.51-5.29 |
// 2 "And on November eleventh," 5.80-6.93 | 3 "it hit two hundred and eighteen signatures." 7.12-9.34 |
// 4 "Two hundred and eighteen is the magic number." 9.97-12.02 | 5 "That is a majority." 12.38-13.61 |
// 6 "Once a petition hits it," 14.01-15.39 | 7 "the Speaker cannot block the vote." 15.71-17.12 | 8 "The bill has to go to the floor." 17.64-18.90 |
// 9 "The bill is the Epstein Files Transparency Act Two." 19.38-22.07 | 10 "It would let survivors," 22.62-23.79 |
// 11 "state attorneys general," 23.91-25.03 | 12 "and members of Congress sue the Justice Department over withheld records." 25.42-29.34 |
// 13 "Here is the twist." 29.88-30.74 | 14 "This was not one party against the other." 31.31-33.18 | 15 "Every Democrat signed it." 33.67-34.84 |
// 16 "And four Republicans signed it too." 35.36-37.11 | 17 "The two hundred and eighteenth signature came from John Garamendi of California." 37.78-41.98 |
// 18 "It is the second time in a year." 42.67-44.23 | 19 "The first Epstein files law passed the House four hundred and twenty seven to one," 44.79-49.07 |
// 20 "last November." 49.48-50.20 | 21 "Millions of pages came out." 50.74-52.27 | 22 "But its backers say millions more are still hidden." 52.85-55.57 |
// 23 "So now," 56.06-56.70 | 24 "every member of Congress will have to vote." 57.09-58.91 | 25 "On the record." 59.44-60.13 |
// 26 "Yes, or no." 60.41-61.27 | 27 "The House returns on November thirtieth." 61.91-63.93 |
// 28 "The vote could come as early as December second or third." 64.54-67.32 |
// 29 "And even if it passes the House, it still needs the Senate." 67.86-70.52 | 30 "The clock runs out on January third." 71.15-72.87 |
// 31 "One petition." 73.45-74.29 | 32 "Two hundred and eighteen names." 74.58-76.09 | 33 "And now, nobody gets to hide." 76.56-77.91
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2348, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 52, light: 'day' },
  { id: 'paper', a: 53, b: 104, light: 'day' },
  { id: 'petition', a: 105, b: 172, light: 'day' },
  { id: 'november', a: 173, b: 235, light: 'day' },
  { id: 'signatures', a: 236, b: 297, light: 'day' },
  { id: 'magic', a: 298, b: 360, light: 'day' },
  { id: 'majority', a: 361, b: 418, light: 'day' },
  { id: 'speaker', a: 419, b: 475, light: 'day' },
  { id: 'block', a: 476, b: 528, light: 'day' },
  { id: 'floor', a: 529, b: 580, light: 'day' },
  { id: 'bill', a: 581, b: 630, light: 'day' },
  { id: 'act', a: 631, b: 675, light: 'day' },
  { id: 'survivors', a: 676, b: 761, light: 'golden' },
  { id: 'sue', a: 762, b: 828, light: 'day' },
  { id: 'records', a: 829, b: 895, light: 'night' },
  { id: 'twist', a: 896, b: 935, light: 'night' },
  { id: 'notone', a: 936, b: 995, light: 'day' },
  { id: 'democrats', a: 996, b: 1059, light: 'day' },
  { id: 'four', a: 1060, b: 1132, light: 'day' },
  { id: 'sign', a: 1133, b: 1200, light: 'day' },
  { id: 'garamendi', a: 1201, b: 1279, light: 'day' },
  { id: 'second', a: 1280, b: 1343, light: 'day' },
  { id: 'firstlaw', a: 1344, b: 1420, light: 'day' },
  { id: 'tally', a: 1421, b: 1510, light: 'day' },
  { id: 'pages', a: 1511, b: 1578, light: 'day' },
  { id: 'hidden', a: 1579, b: 1630, light: 'night' },
  { id: 'still', a: 1631, b: 1680, light: 'night' },
  { id: 'sonow', a: 1681, b: 1770, light: 'day' },
  { id: 'record', a: 1771, b: 1845, light: 'day' },
  { id: 'returns', a: 1846, b: 1935, light: 'golden' },
  { id: 'vote', a: 1936, b: 1985, light: 'golden' },
  { id: 'date', a: 1986, b: 2035, light: 'golden' },
  { id: 'senate', a: 2036, b: 2085, light: 'golden' },
  { id: 'senate2', a: 2086, b: 2134, light: 'golden' },
  { id: 'clock', a: 2135, b: 2202, light: 'night' },
  { id: 'onepet', a: 2203, b: 2250, light: 'sunset' },
  { id: 'names', a: 2251, b: 2296, light: 'sunset' },
  { id: 'payoff', a: 2297, b: 2347, light: 'sunset' },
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
  if (S.id === 'hook' || S.id === 'payoff' || S.id === 'returns') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// Sets: CAPITOL (0,0,0) | OFFICE (45,0,0) | CHAMBER (-45,0,0) | ARCHIVE (90,0,0) | SENATE (-90,0,0).
// MS ~4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.6 m @ fov 30 (face 80%+), WS ~8.8-13 m @ fov 42-48.
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, 44.7, -1.3, 3.5, 2.0, 2.0, -1.3, 30), K(52, 44.7, -1.3, 3.3, 2.0, 2.0, -1.3, 30)],
  paper: [K(53, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(104, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  petition: [
    { f: 105, pos: [43.2, 2.2, 1.5], look: [44.7, 1.9, -1.3], fov: 32 },
    { f: 172, pos: [43.4, 2.2, 1.3], look: [44.7, 1.9, -1.3], fov: 32 },
  ],
  november: [K(173, 44.7, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(235, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  signatures: [K(236, 44.7, -1.3, 3.2, 1.4, 1.0, -1.3, 28), K(297, 44.7, -1.3, 3.0, 1.4, 1.0, -1.3, 28)],
  magic: [K(298, -45, -3.0, 3.2, 2.1, 2.1, -3.0, 30), K(360, -45, -3.0, 3.0, 2.1, 2.1, -3.0, 30)],
  majority: [K(361, -45, 0.5, 9.0, 2.4, 2.0, -3, 44), K(418, -45, 0.5, 8.6, 2.4, 2.0, -3, 44)],
  speaker: [K(419, -45, -4.5, 4.8, 1.7, 1.3, -4.5, 34), K(475, -45, -4.5, 4.6, 1.7, 1.3, -4.5, 34)],
  block: [K(476, -45, 0.5, 3.4, 1.6, 1.55, 0.5, 28), K(528, -45, 0.5, 3.2, 1.6, 1.55, 0.5, 28)],
  floor: [K(529, -49.85, -5.35, 7.0, 2.2, 1.5, -5.35, 40), K(580, -49.85, -5.35, 6.8, 2.2, 1.5, -5.35, 40)],
  bill: [K(581, 44.7, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(630, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  act: [K(631, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30), K(675, 44.7, -1.3, 3.2, 2.1, 2.1, -1.3, 30)],
  survivors: [K(676, 0, 0.65, 6.5, 1.7, 1.3, 0.65, 42), K(761, 0, 0.65, 6.3, 1.7, 1.3, 0.65, 42)],
  sue: [K(762, 90.2, -0.9, 4.8, 1.7, 1.3, -0.9, 34), K(828, 90.2, -0.9, 4.6, 1.7, 1.3, -0.9, 34)],
  records: [K(829, 90, -1.0, 3.6, 2.1, 2.1, -1.0, 30), K(895, 90, -1.0, 3.4, 2.1, 2.1, -1.0, 30)],
  twist: [K(896, 90, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(935, 90, 0.5, 4.2, 1.7, 1.3, 0.5, 34)],
  notone: [K(936, -45, 0, 6.5, 1.7, 1.3, 0, 42), K(995, -45, 0, 6.3, 1.7, 1.3, 0, 42)],
  democrats: [K(996, -46, -0.75, 4.8, 1.7, 1.3, -0.75, 34), K(1059, -46, -0.75, 4.6, 1.7, 1.3, -0.75, 34)],
  four: [K(1060, -44.6, 0.85, 6.0, 1.7, 1.3, 0.85, 40), K(1132, -44.6, 0.85, 5.8, 1.7, 1.3, 0.85, 40)],
  sign: [K(1133, 44.7, -1.3, 3.2, 1.4, 1.0, -1.3, 28), K(1200, 44.7, -1.3, 3.0, 1.4, 1.0, -1.3, 28)],
  garamendi: [K(1201, 45, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(1279, 45, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  second: [K(1280, 0, -2.5, 3.6, 2.1, 2.1, -2.5, 30), K(1343, 0, -2.5, 3.4, 2.1, 2.1, -2.5, 30)],
  firstlaw: [K(1344, -45, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1420, -45, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  tally: [K(1421, -42.3, -5.0, 4.0, 2.3, 2.3, -5.0, 32), K(1510, -42.3, -5.0, 3.8, 2.3, 2.3, -5.0, 32)],
  pages: [K(1511, 90, -1, 5.2, 1.8, 1.4, -1, 34), K(1578, 90, -1, 5.0, 1.8, 1.4, -1, 34)],
  hidden: [K(1579, 90, 0.5, 5.6, 1.8, 1.4, 0.5, 36), K(1630, 90, 0.5, 5.4, 1.8, 1.4, 0.5, 36)],
  still: [K(1631, 90.6, -0.6, 3.2, 2.1, 2.1, -0.6, 28), K(1680, 90.6, -0.6, 3.0, 2.1, 2.1, -0.6, 28)],
  sonow: [K(1681, -45, 0.5, 9.0, 2.4, 2.0, -3, 44), K(1770, -45, 0.5, 8.6, 2.4, 2.0, -3, 44)],
  record: [K(1771, -42.3, -5.0, 4.0, 2.3, 2.3, -5.0, 32), K(1845, -42.3, -5.0, 3.8, 2.3, 2.3, -5.0, 32)],
  returns: [K(1846, 0, -2.5, 3.6, 2.1, 2.1, -2.5, 30), K(1935, 0, -2.5, 3.4, 2.1, 2.1, -2.5, 30)],
  vote: [K(1936, 0, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1985, 0, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  date: [K(1986, 0, -2.5, 3.6, 2.1, 2.1, -2.5, 30), K(2035, 0, -2.5, 3.4, 2.1, 2.1, -2.5, 30)],
  senate: [K(2036, -90, 0.5, 9.0, 2.4, 2.0, -3, 44), K(2085, -90, 0.5, 8.6, 2.4, 2.0, -3, 44)],
  senate2: [K(2086, -89.8, 0.65, 5.6, 1.7, 1.3, 0.65, 38), K(2134, -89.8, 0.65, 5.4, 1.7, 1.3, 0.65, 38)],
  clock: [K(2135, -90, -5.3, 6.4, 3.4, 3.4, -5.3, 30), K(2202, -90, -5.3, 6.2, 3.4, 3.4, -5.3, 30)],
  onepet: [K(2203, 0, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(2250, 0, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  names: [K(2251, 0, -2.5, 3.6, 2.1, 2.1, -2.5, 30), K(2296, 0, -2.5, 3.4, 2.1, 2.1, -2.5, 30)],
  payoff: [K(2297, 0, 0.5, 11, 2.4, 4.0, -10, 46), K(2347, 0, 0.5, 10.4, 2.4, 4.0, -10, 46)],
};
const KICKS = [{ f: 896, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'twist' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(298), flash(676), flash(762), flash(936), flash(1133), flash(1280), flash(1344), flash(1511), flash(1681), flash(1846), flash(2036), flash(2203));
  const CAP = ['survivors', 'second', 'returns', 'vote', 'date', 'onepet', 'names', 'payoff'];
  const OFF = ['hook', 'paper', 'petition', 'november', 'signatures', 'bill', 'act', 'sign', 'garamendi'];
  const CHA = ['magic', 'majority', 'speaker', 'block', 'floor', 'notone', 'democrats', 'four', 'firstlaw', 'tally', 'sonow', 'record'];
  const ARC = ['sue', 'records', 'twist', 'pages', 'hidden', 'still'];
  const SEN = ['senate', 'senate2', 'clock'];
  if (CAP.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (OFF.includes(S.id)) c.shadowAt = [45, 1.5, 0];
  if (CHA.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (ARC.includes(S.id)) c.shadowAt = [90, 1.5, 0];
  if (SEN.includes(S.id)) c.shadowAt = [-90, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['majority', 'floor', 'second', 'sonow', 'returns', 'senate', 'payoff', 'survivors'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// penK: 0..1 pen sweeping the paper (sign shot). doorK: 0..1 chamber doors opening (floor shot).
// pagesK: 0..1 pages rising (pages shot). clockK: 0..1 clock hands turning (clock shot).
export const worldAt = (f) => {
  const S = shotAt(f);
  let penK = 0, doorK = 0, pagesK = 0, clockK = 0;
  if (S.id === 'sign') penK = smooth(ramp(f, S.a, S.b));
  if (S.id === 'floor') doorK = smooth(ramp(f, S.a, S.b));
  if (S.id === 'pages') pagesK = smooth(ramp(f, S.a, S.b));
  if (S.id === 'clock') clockK = smooth(ramp(f, S.a, S.b));
  return { penK, doorK, pagesK, clockK };
};

// ---------- actors ----------
// Generic figures only — NO real named people as characters (narration names real people as facts).
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'night' ? '#c8d4ff' : S.light === 'sunset' ? '#ffd9a8' : '#ffffff';
  const clerk = (o, pos = [45, 0, 0.5], extra = {}) => out.push(R(T, 'clerk', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const lawmaker = (o, pos = [-45, 0, 0.5], extra = {}) => out.push(R(T, 'lawmaker', { seed: 5, blink: blinkAt(f, 5), ...idle(f, 5), ...o }, pos, { tint, ...extra }));
  const lawmaker2 = (o, pos = [-46.5, 0, 0.5], extra = {}) => out.push(R(T, 'lawmaker2', { seed: 7, blink: blinkAt(f, 7), ...idle(f, 7), ...o }, pos, { tint, ...extra }));
  const reporter = (o, pos = [1.5, 0, 0.5], extra = {}) => out.push(R(T, 'reporter', { seed: 9, blink: blinkAt(f, 9), ...idle(f, 9), ...o }, pos, { tint, ...extra }));
  const citizen = (o, pos = [-1, 0, 0.8], extra = {}) => out.push(R(T, 'citizen', { seed: 11, blink: blinkAt(f, 11), ...idle(f, 11), ...o }, pos, { tint, ...extra }));
  const citizen2 = (o, pos = [1.2, 0, 0.8], extra = {}) => out.push(R(T, 'citizen2', { seed: 13, blink: blinkAt(f, 13), ...idle(f, 13), ...o }, pos, { tint, ...extra }));
  const staffer = (o, pos = [90, 0, 0.5], extra = {}) => out.push(R(T, 'staffer', { seed: 15, blink: blinkAt(f, 15), ...idle(f, 15), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': break; // prop only: petition paper CU
    case 'paper': {
      clerk({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 });
      break;
    }
    case 'petition': break; // prop only: petition FX (3/4 view)
    case 'november': break; // prop only: calendar FX
    case 'signatures': break; // prop only: pen sweeping the paper
    case 'magic': break; // prop only: giant 218 FX
    case 'majority': {
      lawmaker({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 });
      lawmaker2({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-43.5, 0, 0.8]);
      break;
    }
    case 'speaker': {
      lawmaker({ expr: 'squint', R: 'up', L: 'hang', look: 0.3 }, [-45, 0, -3.6]);
      break;
    }
    case 'block': {
      // hard face edge-crop: head shake, "no"
      const shake = f >= 480 && f <= 510 ? 7 * Math.sin((f - 480) / 30 * Math.PI * 3) : 0;
      lawmaker({ expr: 'stubborn', R: 'hang', L: 'hang', look: 0.4, headTilt: q(shake, 1) });
      break;
    }
    case 'floor': break; // prop only: doors opening
    case 'bill': break; // prop only: bill FX
    case 'act': break; // prop only: act FX
    case 'survivors': {
      reporter({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [0.7, 0, 0.5]);
      citizen({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-0.5, 0, 0.8]);
      citizen2({ expr: 'smile', R: 'hang', L: 'hang', look: 0.4 }, [-1.2, 0, 1.0]);
      break;
    }
    case 'sue': {
      lawmaker({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 }, [89.6, 0, 0.5]);
      staffer({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [90.9, 0, 0.2]);
      break;
    }
    case 'records': break; // prop only: redacted FX
    case 'twist': {
      clerk({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 3 }, [90, 0, 0.5]);
      break;
    }
    case 'notone': {
      lawmaker({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-46.2, 0, -0.5]);
      lawmaker2({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-43.8, 0, 0.5]);
      break;
    }
    case 'democrats': {
      lawmaker({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-46.5, 0, -1]);
      citizen({ expr: 'smile', R: 'up', L: 'hang', look: 0.4 }, [-45.5, 0, -0.5]);
      break;
    }
    case 'four': {
      lawmaker2({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 }, [-45.6, 0, 0.5]);
      citizen({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-44.9, 0, 0.8]);
      citizen2({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-44.2, 0, 1.0]);
      staffer({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-43.6, 0, 1.2]);
      break;
    }
    case 'sign': break; // prop only: pen sweeping the paper
    case 'garamendi': break; // prop only: name FX
    case 'second': break; // prop only: 2ND TIME FX
    case 'firstlaw': {
      lawmaker({ expr: 'smile', R: 'up', L: 'hang', look: 0.4 }, [-45.8, 0, 0.5]);
      lawmaker2({ expr: 'smile', R: 'up', L: 'hang', look: 0.4 }, [-45, 0, 0.5]);
      citizen({ expr: 'grin', R: 'up', L: 'hang', look: 0.4 }, [-44.2, 0, 0.8]);
      break;
    }
    case 'tally': break; // prop only: tally FX
    case 'pages': {
      staffer({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [90, 0, 0.5]);
      break;
    }
    case 'hidden': {
      clerk({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [90, 0, 0.5]);
      break;
    }
    case 'still': break; // prop only: redacted stack CU
    case 'sonow': {
      lawmaker({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 });
      lawmaker2({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 }, [-43.5, 0, 0.8]);
      citizen({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-46.5, 0, 0.5]);
      citizen2({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 }, [-44, 0, 1.2]);
      break;
    }
    case 'record': break; // prop only: YES/NO FX
    case 'returns': break; // prop only: NOV 30 calendar FX
    case 'vote': {
      citizen({ expr: 'smile', R: 'hang', L: 'hang', look: 0.4 }, [-0.6, 0, 0.5]);
      citizen2({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [0.9, 0, 0.8]);
      break;
    }
    case 'date': break; // prop only: calendar FX
    case 'senate': {
      lawmaker({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-90, 0, 0.5]);
      lawmaker2({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-88.5, 0, 0.8]);
      break;
    }
    case 'senate2': {
      clerk({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-90.6, 0, 0.5]);
      staffer({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-89.1, 0, 0.8]);
      break;
    }
    case 'clock': break; // prop only: the wall clock
    case 'onepet': {
      clerk({ expr: 'smile', R: 'hang', L: 'hang', look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'names': break; // prop only: giant 218 FX
    case 'payoff': {
      reporter({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [1.5, 0, 0.5]);
      citizen({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.12 }, [-1, 0, 0.8]);
      citizen2({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.14 }, [-2.2, 0, 1.0]);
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
  if (S.id === 'hook') {
    out.push(FX('petition', (p) => T.fxPetition(p), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'petition') {
    out.push(FX('petition', (p) => T.fxPetition(p), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'november') {
    out.push(FX('cal-nov11', (p) => T.fxCalendar(p, "11", "NOVEMBER"), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'magic' || S.id === 'names') {
    const pos = S.id === 'magic' ? [-45, 1.30, -3.0] : [0, 1.30, -2.5];
    out.push(FX('big218', (p) => T.fxBig218(p), pos, 0.7));
  }
  if (S.id === 'bill') {
    out.push(FX('bill', (p) => T.fxBill(p), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'act') {
    out.push(FX('act', (p) => T.fxCard(p, "TRANSPARENCY\nACT II", "SURVIVORS CAN SUE"), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'records' || S.id === 'still') {
    const pos = S.id === 'records' ? [90, 1.30, -1.0] : [90.6, 1.30, -0.6];
    out.push(FX('redacted', (p) => T.fxRedacted(p), pos, 0.7));
  }
  if (S.id === 'garamendi') {
    out.push(FX('name218', (p) => T.fxName218(p), [45, 1.30, -1.3], 0.7));
  }
  if (S.id === 'second') {
    out.push(FX('second', (p) => T.fxCard(p, "2ND TIME", "IN ONE YEAR"), [0, 1.30, -2.5], 0.7));
  }
  if (S.id === 'tally') {
    out.push(FX('tally', (p) => T.fxTally(p), [-42.3, 1.30, -5.0], 0.9));
  }
  if (S.id === 'pages') {
    const t = q((f - S.a) / 60, 2);
    out.push(FX('pages' + t, (p) => T.fxPages(p, t), [90, 1.0, -1.5], 1.2));
  }
  if (S.id === 'record') {
    out.push(FX('yesno', (p) => T.fxYesNo(p), [-42.3, 1.30, -5.0], 0.9));
  }
  if (S.id === 'returns') {
    out.push(FX('cal-nov30', (p) => T.fxCalendar(p, "30", "NOVEMBER"), [0, 1.30, -2.5], 0.7));
  }
  if (S.id === 'date') {
    out.push(FX('cal-dec23', (p) => T.fxCalendar(p, "2-3", "DECEMBER"), [0, 1.30, -2.5], 0.7));
  }
  return out;
};

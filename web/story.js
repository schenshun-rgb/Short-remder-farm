// Shot plan for "Why Does a 50% Discount Make Us Buy Things We Don't Need?" — timed to voice_natural.mp3 (88.93 s, 30 fps).
// Phrases: 0 "Half price." 0.00-0.77 | 1 "You grab it." 1.29-1.83 | 2 "You don't need it." 2.04-2.73 |
// 3 "And you feel like you won." 3.30-4.31 | 4 "Why?" 5.08-5.52 | 5 "Because your brain is not buying the thing," 5.93-7.89 |
// 6 "it is buying the deal." 8.06-9.10 | 7 "A jacket costs a hundred dollars." 9.55-11.49 |
// 8 "Cross it out," 11.97-12.69 | 9 "write fifty," 13.02-13.80 | 10 "and suddenly fifty feels cheap." 14.17-15.66 |
// 11 "Psychologists call this anchoring." 16.29-18.17 | 12 "The first price you see becomes the anchor." 18.68-20.73 |
// 13 "Everything after is judged against it," 21.31-23.09 | 14 "even if it is made up." 23.36-24.41 |
// 15 "In one experiment," 25.07-25.96 | 16 "five dollars off a fifteen-dollar calculator sent sixty-eight in a hundred across town." 26.23-31.48 |
// 17 "The same five dollars off a hundred-and-twenty-five-dollar jacket?" 32.09-35.01 | 18 "Only twenty-nine went." 35.99-37.27 |
// 19 "Same five dollars," 38.02-39.17 | 20 "different anchor." 40.15-40.80 |
// 21 "In 1985, Richard Thaler found the real prize is not the jacket," 41.65-45.75 | 22 "it is the feeling of the deal." 46.27-47.69 |
// 23 "He called it transaction utility:" 48.48-50.46 | 24 "the pleasure of a bargain," 51.01-52.22 |
// 25 "separate from the thing itself." 52.62-54.14 | 26 "Then, the second trick:" 55.04-56.07 | 27 "loss aversion." 56.88-57.73 |
// 28 "Losing a deal hurts about twice as much as winning feels good." 58.55-61.70 | 29 "So the sign says:" 62.17-63.16 |
// 30 "only today, three left." 63.70-65.21 | 31 "And your brain hears:" 65.70-66.78 |
// 32 "walk away, and you lose fifty dollars." 67.30-69.19 | 33 "You don't lose fifty dollars." 69.80-71.21 |
// 34 "You save fifty by spending fifty you never planned on." 71.77-74.42 | 35 "Here is the test:" 75.06-75.87 |
// 36 "would I buy this at full price?" 76.54-78.10 | 37 "If the answer is no," 78.66-79.84 |
// 38 "the discount did not save you money," 80.22-82.00 | 39 "it sold you something unwanted." 82.39-84.25 |
// 40 "The deal is not the prize." 84.62-85.95 | 41 "Walking away..." 86.53-87.42 | 42 "is." 88.17-88.61
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2668, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 81, light: 'day' },
  { id: 'won', a: 82, b: 165, light: 'day' },
  { id: 'thing', a: 166, b: 236, light: 'day' },
  { id: 'deal', a: 237, b: 285, light: 'day' },
  { id: 'jacket', a: 286, b: 344, light: 'night' },
  { id: 'cross', a: 345, b: 414, light: 'night' },
  { id: 'cheap', a: 415, b: 469, light: 'night' },
  { id: 'anchordef', a: 470, b: 545, light: 'night' },
  { id: 'firstprice', a: 546, b: 621, light: 'night' },
  { id: 'judged', a: 622, b: 692, light: 'night' },
  { id: 'madeup', a: 693, b: 751, light: 'night' },
  { id: 'experiment', a: 752, b: 825, light: 'night' },
  { id: 'calculator', a: 826, b: 885, light: 'night' },
  { id: 'jacketbar', a: 886, b: 944, light: 'night' },
  { id: 'same5', a: 945, b: 1000, light: 'night' },
  { id: 'tagcu', a: 1001, b: 1050, light: 'night' },
  { id: 'twentynine', a: 1051, b: 1118, light: 'night' },
  { id: 'sameanchor', a: 1119, b: 1175, light: 'night' },
  { id: 'diffanchor', a: 1176, b: 1223, light: 'night' },
  { id: 'thaler', a: 1224, b: 1300, light: 'night' },
  { id: 'book', a: 1301, b: 1372, light: 'night' },
  { id: 'feeling', a: 1373, b: 1430, light: 'night' },
  { id: 'utility', a: 1431, b: 1513, light: 'night' },
  { id: 'pleasure', a: 1514, b: 1566, light: 'night' },
  { id: 'separate', a: 1567, b: 1624, light: 'night' },
  { id: 'trick', a: 1625, b: 1682, light: 'day' },
  { id: 'lossav', a: 1683, b: 1732, light: 'day' },
  { id: 'scale', a: 1733, b: 1790, light: 'day' },
  { id: 'scalehero', a: 1791, b: 1850, light: 'day' },
  { id: 'sign', a: 1851, b: 1911, light: 'day' },
  { id: 'threeleft', a: 1912, b: 1956, light: 'day' },
  { id: 'brainhears', a: 1957, b: 2003, light: 'day' },
  { id: 'lose', a: 2004, b: 2075, light: 'day' },
  { id: 'notlose', a: 2076, b: 2136, light: 'day' },
  { id: 'save', a: 2137, b: 2190, light: 'lamp' },
  { id: 'receipt', a: 2191, b: 2232, light: 'lamp' },
  { id: 'test', a: 2233, b: 2276, light: 'lamp' },
  { id: 'testq', a: 2277, b: 2342, light: 'lamp' },
  { id: 'answerno', a: 2343, b: 2395, light: 'lamp' },
  { id: 'sold', a: 2396, b: 2460, light: 'lamp' },
  { id: 'unwanted', a: 2461, b: 2527, light: 'lamp' },
  { id: 'prize', a: 2528, b: 2578, light: 'sunset' },
  { id: 'walking', a: 2579, b: 2622, light: 'sunset' },
  { id: 'payoff', a: 2623, b: 2667, light: 'sunset' },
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
  if (S.id === 'hook' || S.id === 'prize') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.6-4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.6 m @ fov 30 (face 80%+), WS ~8.8 m @ fov 42.
// STORE (45,0,0): hero (45,0,0.5), rack (45,0,-2.5), sale sign (43.5,2.4,-5.6), countdown (47,2.2,-5.6), scale (42.5,0,-1), clerk (46.3,0,-0.6).
// LAB (-45,0,0): hero (-45,0,0.5), easel board (-45,0,-2.2), tag (-45,2.05,-1.95), chart/sign (-45,1.9,-2.0), book table (-42.5,0,-2.5).
// HOME (0,0,0): hero (2.8,0,-1.6), bags (1.6,0,-0.6) (3.9,0,-0.4), boxes (2.2,0,0.6).
// PARK (0,0,45): hero walks (0,0,44) -> (0.5,0,45) -> (0,0,46).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, 45, 0.5, 7.6, 1.9, 1.5, -1.0, 42), K(81, 45, 0.5, 7.4, 1.9, 1.5, -1.0, 42)],
  won: [K(82, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(165, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  thing: [K(166, 45, -2.2, 3.6, 1.35, 1.35, -2.2, 30), K(236, 45, -2.2, 3.4, 1.35, 1.35, -2.2, 30)],
  deal: [K(237, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(285, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  jacket: [K(286, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(344, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  cross: [K(345, -45, -1.95, 3.6, 2.17, 2.17, -1.95, 30), K(414, -45, -1.95, 3.4, 2.17, 2.17, -1.95, 30)],
  cheap: [K(415, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(469, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  anchordef: [K(470, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(545, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  firstprice: [K(546, -45, -2.0, 3.6, 2.6, 2.6, -2.0, 30), K(621, -45, -2.0, 3.4, 2.6, 2.6, -2.0, 30)],
  judged: [K(622, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(692, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  madeup: [K(693, -45, -1.95, 3.6, 2.17, 2.17, -1.95, 30), K(751, -45, -1.95, 3.4, 2.17, 2.17, -1.95, 30)],
  experiment: [K(752, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(825, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  calculator: [K(826, -45, -2.0, 3.6, 2.1, 2.1, -2.0, 30), K(885, -45, -2.0, 3.4, 2.1, 2.1, -2.0, 30)],
  jacketbar: [K(886, -45, -2.0, 3.6, 2.1, 2.1, -2.0, 30), K(944, -45, -2.0, 3.4, 2.1, 2.1, -2.0, 30)],
  same5: [K(945, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1000, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  tagcu: [K(1001, -44.6, 0.2, 3.2, 1.4, 1.2, 0.2, 30), K(1050, -44.6, 0.2, 3.0, 1.4, 1.2, 0.2, 30)],
  twentynine: [K(1051, -45, -2.0, 3.6, 2.1, 2.1, -2.0, 30), K(1118, -45, -2.0, 3.4, 2.1, 2.1, -2.0, 30)],
  sameanchor: [K(1119, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1175, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  diffanchor: [K(1176, -45, -2.0, 3.6, 2.6, 2.6, -2.0, 30), K(1223, -45, -2.0, 3.4, 2.6, 2.6, -2.0, 30)],
  thaler: [K(1224, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1300, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  book: [K(1301, -44.4, 0.2, 3.4, 1.3, 1.3, 0.2, 30), K(1372, -44.4, 0.2, 3.2, 1.3, 1.3, 0.2, 30)],
  feeling: [K(1373, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1430, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  utility: [K(1431, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1513, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  pleasure: [K(1514, -45, -2.0, 3.6, 2.6, 2.6, -2.0, 30), K(1566, -45, -2.0, 3.4, 2.6, 2.6, -2.0, 30)],
  separate: [K(1567, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1624, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  trick: [K(1625, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1682, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  lossav: [K(1683, 46.5, -5.6, 3.6, 3.1, 3.1, -5.6, 30), K(1732, 46.5, -5.6, 3.4, 3.1, 3.1, -5.6, 30)],
  scale: [K(1733, 42.5, -1.0, 3.6, 0.5, 1.2, -1.0, 30), K(1790, 42.5, -1.0, 3.4, 0.5, 1.2, -1.0, 30)],
  scalehero: [K(1791, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1850, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  sign: [K(1851, 46.5, -5.6, 3.6, 3.1, 3.1, -5.6, 30), K(1911, 46.5, -5.6, 3.4, 3.1, 3.1, -5.6, 30)],
  threeleft: [K(1912, 45.6, -0.05, 5.4, 1.7, 1.3, -0.05, 38), K(1956, 45.6, -0.05, 5.2, 1.7, 1.3, -0.05, 38)],
  brainhears: [K(1957, 45, 0.5, 3.2, 1.6, 1.55, 0.5, 28), K(2003, 45, 0.5, 3.0, 1.6, 1.55, 0.5, 28)],
  lose: [K(2004, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2075, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  notlose: [K(2076, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2136, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  save: [K(2137, 2.8, -1.6, 4.8, 1.7, 1.3, -1.6, 34), K(2190, 2.8, -1.6, 4.6, 1.7, 1.3, -1.6, 34)],
  receipt: [K(2191, 2.4, -1.0, 3.4, 1.3, 1.25, -1.0, 30), K(2232, 2.4, -1.0, 3.2, 1.3, 1.25, -1.0, 30)],
  test: [K(2233, 2.8, -1.6, 4.8, 1.7, 1.3, -1.6, 34), K(2276, 2.8, -1.6, 4.6, 1.7, 1.3, -1.6, 34)],
  testq: [K(2277, 2.8, -1.6, 3.2, 1.6, 1.55, -1.6, 28), K(2342, 2.8, -1.6, 3.0, 1.6, 1.55, -1.6, 28)],
  answerno: [K(2343, 2.8, -1.6, 4.8, 1.7, 1.3, -1.6, 34), K(2395, 2.8, -1.6, 4.6, 1.7, 1.3, -1.6, 34)],
  sold: [K(2396, 2.8, -1.6, 4.8, 1.7, 1.3, -1.6, 34), K(2460, 2.8, -1.6, 4.6, 1.7, 1.3, -1.6, 34)],
  unwanted: [K(2461, 2.8, -1.6, 4.8, 1.7, 1.3, -1.6, 34), K(2527, 2.8, -1.6, 4.6, 1.7, 1.3, -1.6, 34)],
  prize: [K(2528, 0, 44, 8.8, 0.8, 1.6, 44, 42), K(2578, 0, 44, 8.6, 0.8, 1.6, 44, 42)],
  walking: [K(2579, 0.5, 45, 4.8, 1.7, 1.3, 45, 34), K(2622, 0.5, 45, 4.6, 1.7, 1.3, 45, 34)],
  payoff: [K(2623, 0, 46, 3.6, 1.6, 1.5, 46, 30), K(2667, 0, 46, 3.4, 1.6, 1.5, 46, 30)],
};
const KICKS = [{ f: 2359, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'test' ? KICKS : [] });
  // white flashes for the place jumps
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(286), flash(1625), flash(2137), flash(2528));
  if (['hook', 'won', 'thing', 'deal', 'trick', 'lossav', 'scale', 'scalehero', 'sign', 'threeleft', 'brainhears', 'lose', 'notlose'].includes(S.id)) c.shadowAt = [45, 1.5, 0];
  if (['jacket', 'cross', 'cheap', 'anchordef', 'firstprice', 'judged', 'madeup', 'experiment', 'calculator', 'jacketbar', 'same5', 'tagcu', 'twentynine', 'sameanchor', 'diffanchor', 'thaler', 'book', 'feeling', 'utility', 'pleasure', 'separate'].includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (['save', 'receipt', 'test', 'testq', 'answerno', 'sold', 'unwanted'].includes(S.id)) c.shadowAt = [2.8, 1.5, -1.6];
  if (['prize', 'walking', 'payoff'].includes(S.id)) c.shadowAt = [0, 1.5, 45];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = (S.id === 'hook' || S.id === 'prize') ? 9 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// tagSwing: 0..1 price-tag swing. scaleTilt: 0..1 balance-scale tilt (LOSE side down). lampGlow: lamp bulb swell.
export const worldAt = (f) => {
  const S = shotAt(f);
  let tagSwing = 0, scaleTilt = 0, lampGlow = 0;
  if (['thing', 'deal', 'cross', 'madeup', 'tagcu'].includes(S.id)) tagSwing = 1;
  if (S.id === 'scale') scaleTilt = smooth(ramp(f, 1733, 1790));
  if (S.id === 'scalehero') scaleTilt = 1;
  if (['save', 'receipt', 'test', 'testq', 'answerno', 'sold', 'unwanted'].includes(S.id)) lampGlow = 1;
  return { tagSwing, scaleTilt, lampGlow, flag: Math.sin(f * 0.06) };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'night' ? '#c8d4ff' : S.light === 'lamp' ? '#ffd9a0' : S.light === 'sunset' ? '#ffd9a8' : '#ffffff';
  const hero = (o, pos = [45, 0, 0.5], extra = {}) => out.push(R(T, 'shopper', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const other = (who, seed, o, pos, extra = {}) => out.push(R(T, who, { seed, blink: blinkAt(f, seed), ...idle(f, seed), ...o }, pos, { tint, ...extra }));
  const labHero = (o, extra = {}) => hero(o, [-45, 0, 0.5], extra);
  const homeHero = (o, extra = {}) => hero(o, [2.8, 0, -1.6], extra);
  switch (S.id) {
    case 'hook': {
      // reaching for the jacket on the rack
      hero({ expr: 'grin', R: 'reach', L: 'hang', look: 0.2, wv: f * 0.3 });
      break;
    }
    case 'won': {
      // grinning with the jacket, then puzzled: "Why?"
      hero({ expr: f >= 140 ? 'squint' : 'grin', R: 'belly', L: 'wave', look: 0.2, headTilt: f >= 140 ? -3 : 2, wv: f * 0.3 });
      break;
    }
    case 'thing': break; // prop only: the price tag on the rack
    case 'deal': {
      // holding the tag up, smiling
      hero({ expr: 'smile', R: 'up', L: 'hang', look: 0.2, headTilt: 2 });
      break;
    }
    case 'jacket': {
      // pointing at the $100 board
      labHero({ expr: 'squint', R: 'point', L: 'hang', look: 0.3, headTilt: 3 });
      break;
    }
    case 'cross': break; // prop only: the tag being crossed out
    case 'cheap': {
      // smiling at the $50
      labHero({ expr: 'smile', R: 'up', L: 'hang', look: 0.2, headTilt: 2 });
      break;
    }
    case 'anchordef': {
      // pointing at the ANCHOR sign
      labHero({ expr: 'neutral', R: 'point', L: 'hang', look: 0.3 });
      break;
    }
    case 'firstprice': break; // prop only: the anchor sign
    case 'judged': {
      // weighing the two tags with both hands
      labHero({ expr: 'squint', R: 'belly', L: 'hang', look: 0.3, headTilt: -2 });
      break;
    }
    case 'madeup': break; // prop only: the tag + "?"
    case 'experiment': {
      // presenting the chart board
      labHero({ expr: 'smile', R: 'up', L: 'wave', look: 0.2, wv: f * 0.2 });
      break;
    }
    case 'calculator': break; // prop only: the chart, calculator bar grows
    case 'jacketbar': break; // prop only: the chart, jacket bar grows
    case 'same5': {
      // holding the jacket up, eyebrows up
      labHero({ expr: 'worried', R: 'up', L: 'hang', look: 0.3, headTilt: -2 });
      break;
    }
    case 'tagcu': {
      // prop CU: the tag alone (hero stepped off-frame left; his face blocked it)
      hero({ expr: 'neutral', R: 'reach', L: 'hang', look: 0.3 }, [-45.9, 0, 0.5]);
      break;
    }
    case 'twentynine': break; // prop only: the chart, "29" lights up
    case 'sameanchor': {
      // the anchor sign swings; hero watches it
      labHero({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.4, headTilt: 3 });
      break;
    }
    case 'diffanchor': break; // prop only: the anchor sign
    case 'thaler': {
      // holding the book up
      labHero({ expr: 'smile', R: 'up', L: 'belly', look: 0.2, headTilt: 2 });
      break;
    }
    case 'book': {
      // reading the book
      labHero({ expr: 'squint', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 });
      break;
    }
    case 'feeling': {
      // hand on heart, eyes closed, smiling
      labHero({ expr: 'smile', R: 'belly', L: 'hang', look: 0.2, headTilt: 4 });
      break;
    }
    case 'utility': {
      // pointing at the TRANSACTION UTILITY sign
      labHero({ expr: 'neutral', R: 'point', L: 'hang', look: 0.3 });
      break;
    }
    case 'pleasure': break; // prop only: the utility sign
    case 'separate': {
      // shrugs, jacket aside
      labHero({ expr: 'squint', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 });
      break;
    }
    case 'trick': {
      // at the countdown sign, finger up
      hero({ expr: 'neutral', R: 'up', L: 'hang', look: 0.3 });
      break;
    }
    case 'lossav': break; // prop only: the countdown sign
    case 'scale': break; // prop only: the balance scale
    case 'scalehero': {
      // watching the scale tilt, worried
      hero({ expr: 'worried', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 });
      break;
    }
    case 'sign': break; // prop only: the countdown sign
    case 'threeleft': {
      // hero + clerk pointing at "3 LEFT"
      hero({ expr: 'worried', R: 'up', L: 'hang', look: 0.3 });
      other('clerk', 5, { expr: 'grin', R: 'point', L: 'hip', look: -0.2 }, [46.3, 0, -0.6]);
      break;
    }
    case 'brainhears': {
      // face fills the frame, eyes wide
      hero({ expr: 'worried', R: 'hang', L: 'hang', look: 0.4, headTilt: 2 });
      break;
    }
    case 'lose': {
      // frozen, wallet open
      hero({ expr: 'worried', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 });
      break;
    }
    case 'notlose': {
      // shakes head, puts the wallet away
      hero({ expr: 'neutral', R: 'belly', L: 'hang', look: 0.3, headTilt: -2 });
      break;
    }
    case 'save': {
      // at home among the bags, receipt in hand
      homeHero({ expr: 'worried', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 });
      break;
    }
    case 'receipt': {
      // holding the receipt up
      homeHero({ expr: 'worried', R: 'up', L: 'hang', look: 0.3, headTilt: -2 });
      break;
    }
    case 'test': {
      // turns to camera, thought bubble appears
      homeHero({ expr: f >= 2250 ? 'smile' : 'neutral', R: 'point', L: 'hang', look: 0.4, headTilt: 2 });
      break;
    }
    case 'testq': {
      // face fills the frame, thinking hard
      homeHero({ expr: 'squint', R: 'temple', L: 'hang', look: 0.4, headTilt: 4 });
      break;
    }
    case 'answerno': {
      // shakes head, small smile
      homeHero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3, headTilt: -2 });
      break;
    }
    case 'sold': {
      // pushes the jacket away
      homeHero({ expr: 'neutral', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 });
      break;
    }
    case 'unwanted': {
      // looks at the pile of boxes, sighs
      homeHero({ expr: 'worried', R: 'belly', L: 'hang', look: 0.3, headTilt: -4 });
      break;
    }
    case 'prize': {
      // walking away from the store, empty-handed
      hero({ expr: 'smile', L: 'hang', R: 'hang', look: 0.2, step: ((f - 2528) / 30) * 0.9 }, [0, 0, 44]);
      break;
    }
    case 'walking': {
      // turns, smiles at the camera
      hero({ expr: 'grin', R: 'wave', L: 'hang', look: 0.2, wv: f * 0.3 }, [0.5, 0, 45]);
      break;
    }
    case 'payoff': {
      // thumbs up, sun behind
      hero({ expr: 'grin', R: 'thumb', L: 'hang', look: 0.2 }, [0, 0, 46]);
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'hook' || S.id === 'won') {
    out.push(FX('saleburst', (p) => T.fxSaleBurst(p), [43.5, 2.2, -5.6], 0.9));
  }
  if (S.id === 'thing') {
    out.push(FX('tagrack', (p) => T.fxAnchorTag(p, 1), [45, 0.76, -2.1], 0.55));
  }
  if (S.id === 'deal') {
    out.push(FX('taghand', (p) => T.fxAnchorTag(p, 1), [44.6, 0.9, 0.9], 0.35));
  }
  if (S.id === 'jacket') {
    out.push(FX('tagboard', (p) => T.fxAnchorTag(p, 0.3), [-45, 1.32, -1.95], 0.8));
  }
  if (S.id === 'cross') {
    const k = smooth(ramp(f, 345, 414));
    out.push(FX('tagcross' + q(k, 2), (p) => T.fxAnchorTag(p, k), [-45, 1.32, -1.95], 0.8));
  }
  if (S.id === 'cheap') {
    out.push(FX('tagcheap', (p) => T.fxAnchorTag(p, 1), [-45, 1.32, -1.95], 0.8));
  }
  if (S.id === 'anchordef' || S.id === 'sameanchor') {
    out.push(FX('anchorsign', (p) => T.fxAnchorSign(p), [-45, 1.7, -2.0], 0.8));
  }
  if (S.id === 'firstprice' || S.id === 'diffanchor') {
    out.push(FX('anchorsigncu', (p) => T.fxAnchorSign(p), [-45, 1.7, -2.0], 0.8));
  }
  if (S.id === 'judged') {
    out.push(FX('tagjudged', (p) => T.fxAnchorTag(p, 1), [-45, 1.32, -1.95], 0.8));
  }
  if (S.id === 'madeup') {
    out.push(FX('tagmadeup', (p) => T.fxAnchorTag(p, 1), [-45, 1.32, -1.95], 0.8));
    out.push(FX('madeupq', (p) => T.fxQuestion(p), [-43.6, 2.4, -1.9], 0.35));
  }
  if (S.id === 'experiment') {
    out.push(FX('chart0', (p) => T.fxBarChart68(p, 0), [-45, 1.2, -2.0], 0.8));
  }
  if (S.id === 'calculator') {
    const k = smooth(ramp(f, 826, 885)) * 0.7;
    out.push(FX('chartcalc' + q(k, 2), (p) => T.fxBarChart68(p, k), [-45, 1.2, -2.0], 0.8));
  }
  if (S.id === 'jacketbar') {
    const k = 0.7 + smooth(ramp(f, 886, 944)) * 0.3;
    out.push(FX('chartjack' + q(k, 2), (p) => T.fxBarChart68(p, k), [-45, 1.2, -2.0], 0.8));
  }
  if (S.id === 'same5') {
    out.push(FX('taghand2', (p) => T.fxAnchorTag(p, 1), [-44.6, 0.9, 0.9], 0.35));
  }
  if (S.id === 'tagcu') {
    out.push(FX('tagcu', (p) => T.fxAnchorTag(p, 1), [-44.6, 0.45, 0.2], 0.7));
  }
  if (S.id === 'twentynine') {
    out.push(FX('chart29', (p) => T.fxBarChart68(p, 1), [-45, 1.2, -2.0], 0.8));
  }
  if (S.id === 'thaler') {
    out.push(FX('bookthaler', (p) => T.fxBookThaler(p), [-44.4, 0.9, 0.2], 0.4));
  }
  if (S.id === 'book') {
    out.push(FX('bookcu', (p) => T.fxBookThaler(p), [-44.4, 0.9, 0.2], 0.5));
  }
  if (S.id === 'utility' || S.id === 'pleasure') {
    out.push(FX('utilitysign', (p) => T.fxUtilitySign(p), [-45, 1.7, -2.0], 0.8));
  }
  if (['hook', 'won', 'thing', 'deal', 'trick', 'lossav', 'scale', 'scalehero', 'sign', 'threeleft', 'brainhears', 'lose', 'notlose'].includes(S.id)) {
    out.push(FX('countdown', (p) => T.fxCountdown(p), [46.5, 2.2, -5.6], 0.8));
  }
  if (S.id === 'lose') {
    out.push(FX('wallet', (p) => T.fxWallet(p), [44.4, 1.1, 0.9], 0.3));
  }
  if (S.id === 'save') {
    out.push(FX('receipt', (p) => T.fxReceipt(p), [2.4, 1.0, -1.0], 0.3));
  }
  if (S.id === 'receipt') {
    out.push(FX('receiptcu', (p) => T.fxReceipt(p), [2.4, 1.0, -1.0], 0.45));
  }
  if (S.id === 'test') {
    out.push(FX('testbubble', (p) => T.fxTestBubble(p), [2.8, 1.5, -1.0], 0.7));
  }
  if (S.id === 'testq') {
    out.push(FX('testbubble', (p) => T.fxTestBubble(p), [2.8, 1.4, -1.0], 0.55));
  }
  return out;
};

// Shot plan for "Why Do Rich People Still Feel Poor?" — timed to voice_natural.mp3 (88.840 s, 30 fps).
// Phrases: 0 "He has a mansion." 0.00-1.01 | 1 "A yacht." 1.17-1.65 | 2 "A bank account with seven figures." 2.18-4.04 |
// 3 "And he still feels poor." 4.56-5.64 | 4 "How is that possible?" 6.53-7.52 | 5 "The answer is not in his wallet." 8.21-9.84 |
// 6 "It is in his neighbours." 10.29-11.35 | 7 "In 1974, economist Richard Easterlin found something strange." 12.25-15.03 |
// 8 "Inside one country," 15.33-16.49 | 9 "richer people said they were happier." 17.11-20.31 |
// 10 "But as the whole country got richer," 20.84-22.61 | 11 "average happiness barely moved." 23.03-24.77 |
// 12 "More money." 25.21-25.78 | 13 "Same happiness." 26.02-26.97 | 14 "Scientists call this the Easterlin paradox." 27.50-30.23 |
// 15 "And the reason is simple." 30.70-31.85 | 16 "We do not judge our money in dollars. We judge it in comparison." 32.40-35.59 |
// 17 "A raise feels amazing..." 36.15-37.59 | 18 "until your colleague gets a bigger one." 38.08-39.71 |
// 19 "A new car feels like a victory..." 40.15-41.86 | 20 "until your neighbour parks a better one next door." 42.37-44.53 |
// 21 "Your brain is not asking," 45.26-46.57 | 22 "Do I have enough?" 46.73-47.53 | 23 "It is asking," 48.15-49.05 |
// 24 "Do I have more than them?" 49.35-50.92 | 25 "Psychologists call it social comparison." 51.82-54.03 |
// 26 "And the game has no finish line." 54.55-56.08 | 27 "Because every time you climb one rung," 56.63-58.40 |
// 28 "you meet richer people." 58.81-59.76 | 29 "Your reference group moves up with you." 60.25-61.99 |
// 30 "In 2010, Kahneman and Deaton found happiness stopped rising around seventy-five thousand dollars." 62.56-68.23 |
// 31 "Later research disagreed." 68.96-70.27 | 32 "But for the unhappiest twenty percent," 70.84-72.83 |
// 33 "the plateau is real." 73.35-74.48 | 34 "Past a point," 75.07-75.87 |
// 35 "money stops fixing what is actually wrong." 76.17-78.43 | 36 "So, rich people feel poor for the same reason you do." 78.98-81.42 |
// 37 "The target keeps moving." 81.91-83.25 | 38 "The trick is not to earn more." 83.78-85.26 |
// 39 "It is to stop letting someone else set your finish line." 85.77-88.42
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2665, DECK = 0;
export const SHOTS = [
  { id: 'mansion', a: 0, b: 30, light: 'day' },
  { id: 'yacht', a: 31, b: 64, light: 'golden' },
  { id: 'bank', a: 65, b: 132, light: 'day' },
  { id: 'poor', a: 133, b: 225, light: 'day' },
  { id: 'wallet', a: 226, b: 295, light: 'day' },
  { id: 'neighbours', a: 296, b: 366, light: 'golden' },
  { id: 'easterlin', a: 367, b: 494, light: 'night' },
  { id: 'happier', a: 495, b: 609, light: 'night' },
  { id: 'country', a: 610, b: 743, light: 'night' },
  { id: 'moremoney', a: 744, b: 809, light: 'night' },
  { id: 'paradox', a: 810, b: 955, light: 'night' },
  { id: 'comparison', a: 956, b: 1067, light: 'night' },
  { id: 'raise', a: 1068, b: 1127, light: 'day' },
  { id: 'colleague', a: 1128, b: 1191, light: 'day' },
  { id: 'car', a: 1192, b: 1335, light: 'golden' },
  { id: 'brainask', a: 1336, b: 1425, light: 'night' },
  { id: 'them', a: 1426, b: 1527, light: 'night' },
  { id: 'social', a: 1528, b: 1682, light: 'night' },
  { id: 'ladder', a: 1683, b: 1859, light: 'night' },
  { id: 'plateau', a: 1860, b: 2046, light: 'day' },
  { id: 'disagree', a: 2047, b: 2108, light: 'day' },
  { id: 'twenty', a: 2109, b: 2234, light: 'day' },
  { id: 'point', a: 2235, b: 2352, light: 'night' },
  { id: 'same', a: 2353, b: 2442, light: 'lamp' },
  { id: 'target', a: 2443, b: 2497, light: 'night' },
  { id: 'trick', a: 2498, b: 2557, light: 'lamp' },
  { id: 'payoff', a: 2558, b: 2664, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------- lights (same presets as salary-feels-small) ----------
export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, glint: '#effaff', vig: 0.2, shadowExt: 18 },
  lamp: { az: 200, el: 30, sky: '#2a2438', ground: '#3a2f28', hemi: 0.85, sun: '#ffb46c', sunI: 1.9, fog: '#2a2438', fogNear: 40, fogFar: 500,
    skyTop: '#1e1830', skyHor: '#4a3a5a', sat: 1.05, glint: '#ffd9a0', vig: 0.3, shadowExt: 14 },
  lab: { az: 120, el: 55, sky: '#d8e4f0', ground: '#7a8a9a', hemi: 1.2, sun: '#ffffff', sunI: 2.6, fog: '#d8e4f0', fogNear: 70, fogFar: 900,
    skyTop: '#6a9ac8', skyHor: '#dceaf4', sat: 1.05, glint: '#ffffff', vig: 0.18, shadowExt: 18 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  night: { az: 200, el: 30, sky: '#1e2c52', ground: '#232c48', hemi: 0.95, sun: '#8aa8ff', sunI: 1.6, fog: '#1e2c52', fogNear: 40, fogFar: 500,
    skyTop: '#16224a', skyHor: '#2a3a6e', sat: 1.05, glint: '#bcd0ff', vig: 0.28, shadowExt: 14 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'mansion') L.shadowExt = 8;
  if (S.id === 'country' || S.id === 'moremoney' || S.id === 'plateau' || S.id === 'twenty') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// Living room: hero at desk (2.8,0,-1.6), laptop (2.8,0,-2.8), piggy (3.35,0.82,-2.85), sofa (0,0,-2.6), lamp (4.4,0,-1.2).
// Street: hero mansion = houseB (49.5,0,-4.5), mega-mansion houseC (54.5,0,-5), red car (48,0,0.8), gold car slides 59->50.2.
// Marina: yacht (0,0,-47), dock (2.5,0,-43), small boat (-9,0,-54).
// Brain room: treadmill (-45,0,0.5), brain prop (-45,2.7,-4), stepped platform local x -6.2/-4.7/-3.2 (world -51.2/-49.7/-48.2).
const CAMS = {
  mansion: [
    { f: 0, pos: [49.5, 1.7, 3.6], look: [49.5, 1.5, -1.0], fov: 34 },
    { f: 30, pos: [49.5, 1.65, 3.2], look: [49.5, 1.5, -1.0], fov: 32 },
  ],
  yacht: [
    { f: 31, pos: [2.5, 2.6, -38.0], look: [0, 1.5, -47], fov: 40 },
    { f: 64, pos: [2.2, 2.4, -38.8], look: [0, 1.5, -47], fov: 38 },
  ],
  bank: [
    { f: 65, pos: [2.8, 1.6, 2.6], look: [2.7, 1.1, -1.2], fov: 32 },
    { f: 132, pos: [2.8, 1.55, 2.3], look: [2.7, 1.1, -1.2], fov: 30 },
  ],
  poor: [
    { f: 133, pos: [2.8, 1.7, 2.8], look: [2.8, 1.5, -1.6], fov: 34 },
    { f: 225, pos: [2.8, 1.65, 2.4], look: [2.8, 1.5, -1.6], fov: 32 },
  ],
  wallet: [
    { f: 226, pos: [2.8, 1.6, 2.6], look: [2.7, 1.2, -1.2], fov: 32 },
    { f: 295, pos: [2.8, 1.55, 2.3], look: [2.7, 1.2, -1.2], fov: 30 },
  ],
  neighbours: [
    { f: 296, pos: [48.5, 2.2, 6.5], look: [49.5, 1.8, -2], fov: 40 },
    { f: 330, pos: [51, 2.2, 6.0], look: [52.5, 2.0, -4], fov: 40 },
    { f: 366, pos: [52.5, 2.2, 5.5], look: [54.5, 2.2, -4.5], fov: 38 },
  ],
  easterlin: [
    { f: 367, pos: [-45, 1.9, 5.0], look: [-45, 1.5, -0.5], fov: 36 },
    { f: 494, pos: [-45, 1.85, 4.7], look: [-45, 1.5, -0.5], fov: 34 },
  ],
  happier: [
    { f: 495, pos: [-45, 1.8, 5.4], look: [-44.75, 1.4, 0.2], fov: 36 },
    { f: 609, pos: [-45, 1.75, 5.1], look: [-44.75, 1.4, 0.2], fov: 36 },
  ],
  country: [
    { f: 610, pos: [-45, 2.0, 4.2], look: [-45, 1.9, -0.8], fov: 38 },
    { f: 743, pos: [-45, 1.95, 3.9], look: [-45, 1.9, -0.8], fov: 36 },
  ],
  moremoney: [
    { f: 744, pos: [-45, 2.0, 4.2], look: [-45, 1.9, -0.8], fov: 38 },
    { f: 809, pos: [-45, 1.95, 3.9], look: [-45, 1.9, -0.8], fov: 36 },
  ],
  paradox: [
    { f: 810, pos: [-45, 1.9, 4.6], look: [-45, 1.6, -0.5], fov: 34 },
    { f: 955, pos: [-45, 1.85, 4.3], look: [-45, 1.6, -0.5], fov: 32 },
  ],
  comparison: [
    { f: 956, pos: [-45, 1.8, 6.0], look: [-44.9, 1.4, 0.8], fov: 40 },
    { f: 1067, pos: [-45, 1.75, 5.7], look: [-44.9, 1.4, 0.8], fov: 40 },
  ],
  raise: [
    { f: 1068, pos: [2.8, 1.7, 2.8], look: [2.8, 1.5, -1.6], fov: 34 },
    { f: 1127, pos: [2.8, 1.65, 2.4], look: [2.8, 1.5, -1.6], fov: 32 },
  ],
  colleague: [
    { f: 1128, pos: [3.0, 1.8, 3.9], look: [3.0, 1.5, -1.2], fov: 38 },
    { f: 1191, pos: [3.0, 1.75, 3.6], look: [3.0, 1.5, -1.2], fov: 38 },
  ],
  car: [
    { f: 1192, pos: [47.5, 2.2, 7.6], look: [48.3, 1.1, 0.8], fov: 42 },
    { f: 1271, pos: [47.5, 2.2, 7.6], look: [48.3, 1.1, 0.8], fov: 42 },
    { f: 1335, pos: [48.3, 2.2, 7.6], look: [49.0, 1.1, 0.8], fov: 42 },
  ],
  brainask: [
    { f: 1336, pos: [-45, 1.8, 4.8], look: [-45, 1.5, 0.2], fov: 34 },
    { f: 1425, pos: [-45, 1.75, 4.5], look: [-45, 1.5, 0.2], fov: 32 },
  ],
  them: [
    { f: 1426, pos: [-45, 1.8, 4.6], look: [-45, 1.55, 0], fov: 34 },
    { f: 1527, pos: [-45, 1.75, 4.1], look: [-45, 1.55, 0], fov: 30 },
  ],
  social: [
    { f: 1528, pos: [-45, 1.9, 5.0], look: [-45, 1.4, 0.2], fov: 36 },
    { f: 1682, pos: [-45, 1.85, 4.7], look: [-45, 1.4, 0.2], fov: 34 },
  ],
  ladder: [
    { f: 1683, pos: [-50.2, 2.4, 13.8], look: [-50.2, 1.4, 0.3], fov: 46 },
    { f: 1859, pos: [-50.2, 2.3, 13.2], look: [-50.2, 1.4, 0.3], fov: 46 },
  ],
  plateau: [
    { f: 1860, pos: [2.8, 2.0, 2.2], look: [2.8, 1.9, -0.8], fov: 38 },
    { f: 2046, pos: [2.8, 1.95, 1.9], look: [2.8, 1.9, -0.8], fov: 36 },
  ],
  disagree: [
    { f: 2047, pos: [2.8, 1.7, 2.8], look: [2.8, 1.5, -1.6], fov: 34 },
    { f: 2108, pos: [2.8, 1.65, 2.4], look: [2.8, 1.5, -1.6], fov: 32 },
  ],
  twenty: [
    { f: 2109, pos: [2.8, 2.0, 2.2], look: [2.8, 1.9, -0.8], fov: 38 },
    { f: 2234, pos: [2.8, 1.95, 1.9], look: [2.8, 1.9, -0.8], fov: 36 },
  ],
  point: [
    { f: 2235, pos: [-45, 1.8, 4.8], look: [-45, 1.5, 0.2], fov: 34 },
    { f: 2352, pos: [-45, 1.75, 4.5], look: [-45, 1.5, 0.2], fov: 32 },
  ],
  same: [
    { f: 2353, pos: [2.8, 1.7, 2.8], look: [2.8, 1.5, -1.6], fov: 34 },
    { f: 2442, pos: [2.8, 1.65, 2.2], look: [2.8, 1.6, -1.6], fov: 32 },
  ],
  target: [
    { f: 2443, pos: [-45, 2.4, 5.8], look: [-45, 1.6, 0], fov: 38 },
    { f: 2497, pos: [-45, 2.3, 5.5], look: [-45, 1.6, 0], fov: 36 },
  ],
  trick: [
    { f: 2498, pos: [2.8, 1.7, 2.8], look: [2.8, 1.4, -1.6], fov: 34 },
    { f: 2557, pos: [2.8, 1.65, 2.5], look: [2.8, 1.4, -1.6], fov: 32 },
  ],
  payoff: [
    { f: 2558, pos: [2.8, 1.7, 2.8], look: [2.8, 1.5, -1.6], fov: 34 },
    { f: 2664, pos: [2.8, 1.65, 2.2], look: [2.8, 1.6, -1.6], fov: 32 },
  ],
};
const KICKS = [{ f: 2369, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'same' ? KICKS : [] });
  // white flashes for the place jumps
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(31), flash(65), flash(296), flash(367), flash(1068), flash(1192), flash(1336), flash(1860), flash(2235), flash(2353), flash(2443), flash(2498), flash(2558));
  if (['mansion'].includes(S.id)) c.shadowAt = [49.5, 1.5, -1];
  if (['neighbours'].includes(S.id)) c.shadowAt = [52, 1.5, -2];
  if (['car'].includes(S.id)) c.shadowAt = [48.5, 1.5, 0.8];
  if (['yacht'].includes(S.id)) c.shadowAt = [0, 1.5, -47];
  if (['easterlin', 'happier', 'country', 'moremoney', 'paradox', 'comparison', 'brainask', 'them', 'social', 'point', 'target'].includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (['ladder'].includes(S.id)) c.shadowAt = [-49.7, 1.5, 0.3];
  if (['bank', 'poor', 'wallet', 'raise', 'colleague', 'plateau', 'disagree', 'twenty', 'same', 'trick', 'payoff'].includes(S.id)) c.shadowAt = [2.8, 1.5, -1.6];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'mansion': return { focus: dist(C.pos, [49.5, 1.5, -1.0]), cinf: 11 };
    case 'yacht': return { focus: dist(C.pos, [0, 1.5, -47]), cinf: 9 };
    case 'bank': return { focus: dist(C.pos, [2.7, 1.1, -1.2]), cinf: 11 };
    case 'poor': return { focus: dist(C.pos, [2.8, 1.5, -1.6]), cinf: 11 };
    case 'wallet': return { focus: dist(C.pos, [2.7, 1.2, -1.2]), cinf: 11 };
    case 'neighbours': return { focus: dist(C.pos, [52, 2.0, -4]), cinf: 9 };
    case 'easterlin': return { focus: dist(C.pos, [-45, 1.5, -0.5]), cinf: 11 };
    case 'happier': return { focus: dist(C.pos, [-44.75, 1.4, 0.2]), cinf: 11 };
    case 'country': return { focus: dist(C.pos, [-45, 1.9, -0.8]), cinf: 10 };
    case 'moremoney': return { focus: dist(C.pos, [-45, 1.9, -0.8]), cinf: 10 };
    case 'paradox': return { focus: dist(C.pos, [-45, 1.6, -0.5]), cinf: 11 };
    case 'comparison': return { focus: dist(C.pos, [-44.9, 1.4, 0.8]), cinf: 11 };
    case 'raise': return { focus: dist(C.pos, [2.8, 1.5, -1.6]), cinf: 11 };
    case 'colleague': return { focus: dist(C.pos, [3.0, 1.5, -1.2]), cinf: 11 };
    case 'car': return { focus: dist(C.pos, [49.0, 1.1, 0.8]), cinf: 10 };
    case 'brainask': return { focus: dist(C.pos, [-45, 1.5, 0.2]), cinf: 11 };
    case 'them': return { focus: dist(C.pos, [-45, 1.55, 0]), cinf: lerp(6, 12, smooth(ramp(f, 1426, 1527))) };
    case 'social': return { focus: dist(C.pos, [-45, 1.4, 0.2]), cinf: 11 };
    case 'ladder': return { focus: dist(C.pos, [-50.0, 1.4, 0.3]), cinf: 9 };
    case 'plateau': return { focus: dist(C.pos, [2.8, 1.9, -0.8]), cinf: 10 };
    case 'disagree': return { focus: dist(C.pos, [2.8, 1.5, -1.6]), cinf: 11 };
    case 'twenty': return { focus: dist(C.pos, [2.8, 1.9, -0.8]), cinf: 10 };
    case 'point': return { focus: dist(C.pos, [-45, 1.5, 0.2]), cinf: 11 };
    case 'same': return { focus: dist(C.pos, [2.8, 1.6, -1.6]), cinf: lerp(6, 12, smooth(ramp(f, 2353, 2442))) };
    case 'target': return { focus: dist(C.pos, [-45, 1.6, 0]), cinf: 9 };
    case 'trick': return { focus: dist(C.pos, [2.8, 1.4, -1.6]), cinf: 11 };
    case 'payoff': return { focus: dist(C.pos, [2.8, 1.6, -1.6]), cinf: lerp(6, 12, smooth(ramp(f, 2558, 2664))) };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
// brainGlow: 0..1 brain prop glow. lampGlow: lamp bulb swell. goldCar: 0..1 gold car slide-in.
export const worldAt = (f) => {
  const S = shotAt(f);
  let brainGlow = 0, neuron = 0, alarm = 0, worry = 0, lampGlow = 0, syncGlow = 0, piggyGlow = 0, coin = 0, goldCar = 0;
  if (S.id === 'same' || S.id === 'trick') lampGlow = 1;
  if (S.id === 'easterlin') brainGlow = 0.5;
  if (S.id === 'happier') brainGlow = smooth(ramp(f, 495, 609)) * 0.8;
  if (S.id === 'country' || S.id === 'moremoney') brainGlow = 0.4;
  if (S.id === 'paradox') brainGlow = 0.5;
  if (S.id === 'comparison') brainGlow = 0.5;
  if (S.id === 'brainask') brainGlow = 0.5;
  if (S.id === 'them') brainGlow = 0.6;
  if (S.id === 'social') brainGlow = 0.6;
  if (S.id === 'ladder') brainGlow = 0.4;
  if (S.id === 'point') brainGlow = 0.6 * (1 - smooth(ramp(f, 2235, 2352)));
  if (S.id === 'target') brainGlow = 0.7;
  if (S.id === 'car') goldCar = smooth(ramp(f, 1271, 1335));
  return { brainGlow, neuron, alarm, worry, lampGlow, syncGlow, piggyGlow, coin, goldCar, flag: Math.sin(f * 0.06) };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'night' ? '#c8d4ff' : S.light === 'lamp' ? '#ffd9a0' : '#ffffff';
  const hero = (o, pos = [2.8, 0, -1.6], extra = {}) => out.push(R(T, 'rich', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const other = (who, seed, o, pos, extra = {}) => out.push(R(T, who, { seed, blink: blinkAt(f, seed), ...idle(f, seed), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'mansion': {
      // proud in front of his mansion, arms wide
      hero({ expr: 'grin', R: 'up', L: 'wave', look: 0.2, wv: f * 0.3 }, [49.5, 0, -1.0]);
      break;
    }
    case 'yacht': {
      // yacht only — no actors
      break;
    }
    case 'bank': {
      // staring at the gold balance card
      hero({ expr: 'squint', R: 'belly', L: 'hang', look: 0.3, headTilt: 2 });
      break;
    }
    case 'poor': {
      // sad, then puzzled: "How is that possible?"
      hero({ expr: f >= 195 ? 'squint' : 'worried', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 });
      break;
    }
    case 'wallet': {
      // holding the empty wallet open
      hero({ expr: 'worried', R: 'belly', L: 'hang', look: 0.3, headTilt: -2 });
      break;
    }
    case 'neighbours': {
      // hero in front of his mansion, looking toward the mega-mansion
      hero({ expr: 'neutral', L: 'hang', R: 'hang', look: 0.3 }, [49.5, 0, -1.0]);
      other('stranger', 5, { expr: 'grin', R: 'wave', L: 'hip', look: -0.2, wv: f * 0.2 }, [53.0, 0, -1.5]);
      break;
    }
    case 'easterlin': {
      // pointing at the 1974 sign, curious
      hero({ expr: 'squint', R: 'point', L: 'hang', look: 0.3, headTilt: 3 }, [-45, 0, 0.5]);
      break;
    }
    case 'happier': {
      // smiling as the happiness bar rises
      hero({ expr: 'smile', R: 'up', L: 'hang', look: 0.2, headTilt: 2 }, [-45, 0, 0.5]);
      break;
    }
    case 'country': {
      // chart close-up only — no actors
      break;
    }
    case 'moremoney': {
      // chart close-up only — no actors
      break;
    }
    case 'paradox': {
      // pointing at the EASTERLIN PARADOX sign
      hero({ expr: 'neutral', R: 'point', L: 'hang', look: 0.3 }, [-45, 0, 0.5]);
      break;
    }
    case 'comparison': {
      // hero glances sideways at the gold-suited neighbour, who grins
      hero({ expr: 'worried', L: 'hang', R: 'hang', look: 0.5, headTilt: -3 }, [-45.45, 0, 0.8]);
      other('gold', 9, { expr: 'grin', R: 'hip', L: 'hang', look: -0.2 }, [-44.35, 0, 0.8]);
      break;
    }
    case 'raise': {
      // cheering at the raise, phone in hand
      hero({ expr: f >= 1100 ? 'grin' : 'smile', R: 'up', L: 'wave', look: 0.2, wv: f * 0.3 });
      break;
    }
    case 'colleague': {
      // hero deflates as the colleague shows the bigger raise
      hero({ expr: 'worried', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 }, [2.4, 0, -1.6]);
      other('civA', 7, { expr: 'grin', R: 'up', L: 'hang', look: -0.2 }, [3.6, 0, -1.0]);
      break;
    }
    case 'car': {
      // proud by the red car, then walks toward the gold car arriving
      const k = smooth(ramp(f, 1271, 1335));
      const hx = lerp(47.6, 48.8, k);
      hero({ expr: k > 0.5 ? 'worried' : 'grin', L: 'hang', R: 'hang', look: 0.3, headTilt: k > 0.5 ? -3 : 0,
        step: k > 0.01 && k < 0.99 ? ((f - 1271) / 30) * 1.2 : 0 }, [hx, 0, 1.4]);
      break;
    }
    case 'brainask': {
      // thinking, hand on chin, looking up at the thought bubble
      hero({ expr: 'squint', R: 'temple', L: 'hang', look: 0.4, headTilt: 4 }, [-45, 0, 0.5]);
      break;
    }
    case 'them': {
      // eyes widen at the second question
      hero({ expr: 'worried', R: 'temple', L: 'hang', look: 0.4, headTilt: 4 }, [-45, 0, 0.5]);
      break;
    }
    case 'social': {
      // walking on the treadmill under the SOCIAL COMPARISON sign
      hero({ expr: 'neutral', L: 'hang', R: 'hang', look: 0.2, step: ((f - 1528) / 30) * 0.55 }, [-45, 0.14, 0.5], { ground: 0.14 });
      break;
    }
    case 'ladder': {
      // hero on the floor, neighbour one rung up, gold neighbour highest
      hero({ expr: 'worried', L: 'hang', R: 'hang', look: 0.4, headTilt: -4 }, [-51.7, 0, 1.2]);
      other('stranger', 5, { expr: 'smile', R: 'wave', L: 'hang', look: -0.2, wv: f * 0.2 }, [-51.2, 0.5, 0.3], { ground: 0.5 });
      other('gold', 9, { expr: 'grin', R: 'hip', L: 'hang', look: -0.2 }, [-48.2, 1.5, 0.3], { ground: 1.5 });
      break;
    }
    case 'plateau': {
      // chart close-up only — no actors
      break;
    }
    case 'disagree': {
      // shrugs: "Later research disagreed."
      hero({ expr: 'squint', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 });
      break;
    }
    case 'twenty': {
      // chart close-up only — no actors
      break;
    }
    case 'point': {
      // looking down at the cracked coin, the brain dimming behind him
      hero({ expr: 'worried', L: 'hang', R: 'belly', look: 0.3, headTilt: -4 }, [-45, 0, 0.5]);
      break;
    }
    case 'same': {
      // turns to camera and points at the viewer — the twist
      hero({ expr: f >= 2400 ? 'smile' : 'neutral', R: 'point', L: 'hang', look: 0.4, headTilt: 2 });
      break;
    }
    case 'target': {
      // running hard while the finish line moves away
      hero({ expr: 'worried', L: 'hang', R: 'hang', look: 0.2, step: ((f - 2443) / 30) * 2.0 }, [-45, 0.14, 0.5], { ground: 0.14 });
      break;
    }
    case 'trick': {
      // pushes the wallet away, shakes his head
      hero({ expr: 'neutral', R: 'belly', L: 'hang', look: 0.3, headTilt: -3 });
      break;
    }
    case 'payoff': {
      // smiles, thumbs up, flag in hand
      hero({ expr: 'grin', R: 'thumb', L: 'hang', look: 0.2 });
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
  if (S.id === 'bank') {
    out.push(FX('balance', (p) => T.fxBalance(p), [2.4, 1.05, -1.2], 0.30));
  }
  if (S.id === 'wallet') {
    out.push(FX('wallet', (p) => T.fxWallet(p), [2.4, 1.1, -1.2], 0.32));
  }
  if (S.id === 'easterlin') {
    out.push(FX('year1974', (p) => T.fxYearSign(p), [-45, 2.2, -1.5], 0.9));
  }
  if (S.id === 'happier') {
    out.push(FX('happier' + q(f < 560 ? 0 : 1, 0), (p) => T.fxPriceTag(p, 'HAPPIER', 'AND RICHER'), [-44.2, 1.6, -0.5], 0.5));
  }
  if (S.id === 'country') {
    const k = smooth(ramp(f, 630, 743));
    out.push(FX('paradoxchart' + q(k, 2), (p) => T.fxParadoxChart(p, k), [-45, 1.9, -0.8], 0.8));
  }
  if (S.id === 'moremoney') {
    const k = smooth(ramp(f, 750, 809));
    out.push(FX('moneybars' + q(k, 2), (p) => T.fxMoneyBars(p, k), [-45, 1.9, -0.8], 0.8));
  }
  if (S.id === 'paradox') {
    out.push(FX('paradoxsign', (p) => T.fxParadoxSign(p), [-45, 2.2, -1.5], 0.9));
  }
  if (S.id === 'brainask') {
    out.push(FX('thought1', (p) => T.fxThought(p, 'DO I HAVE', 'ENOUGH?'), [-45, 1.8, -0.5], 0.7));
  }
  if (S.id === 'them') {
    out.push(FX('thought2', (p) => T.fxThought(p, 'DO I HAVE MORE', 'THAN THEM?'), [-45, 1.8, -0.5], 0.7));
  }
  if (S.id === 'social') {
    out.push(FX('socialsign', (p) => T.fxSocialSign(p), [-45, 1.7, -1.2], 0.8));
    out.push(FX('finishfar', (p) => T.fxPriceTag(p, 'FINISH', 'LINE'), [-45, 1.8, -3.4], 0.75));
  }
  if (S.id === 'raise') {
    out.push(FX('payrise', (p) => T.fxPayRise(p), [2.35, 1.5, -1.2], 0.30));
  }
  if (S.id === 'colleague') {
    out.push(FX('payrisebig', (p) => T.fxPayRiseBig(p), [3.7, 1.5, -0.6], 0.30));
  }
  if (S.id === 'plateau') {
    const k = smooth(ramp(f, 1880, 2046));
    out.push(FX('plateau' + q(k, 2), (p) => T.fxPlateauChart(p, k, 0), [2.8, 1.9, -0.8], 0.8));
  }
  if (S.id === 'twenty') {
    const h = smooth(ramp(f, 2140, 2234));
    out.push(FX('plateau20' + q(h, 2), (p) => T.fxPlateauChart(p, 1, h), [2.8, 1.9, -0.8], 0.8));
  }
  if (S.id === 'point') {
    out.push(FX('cantfix', (p) => T.fxCantFix(p), [-44, 1.7, -0.8], 0.6));
  }
  if (S.id === 'target') {
    // finish-line banner drifting away from the hero
    const z = lerp(-1.2, -3.4, smooth(ramp(f, 2459, 2497)));
    out.push(FX('finish' + q(z, 1), (p) => T.fxPriceTag(p, 'FINISH', 'LINE'), [-45, 1.8, z], 0.75));
  }
  if (S.id === 'trick') {
    out.push(FX('wallet2', (p) => T.fxWallet(p), [2.2, 0.95, -1.0], 0.25));
  }
  if (S.id === 'payoff') {
    out.push(FX('flag', (p) => T.fxFlag(p), [3.7, 0, -1.0], 0.35));
  }
  return out;
};

// Shot plan for "Why Do We Dream, and Why Do We Usually Forget Our Dreams?" (#10) — timed to voice.mp3 (76.35 s, 30 fps).
// Narration: Brian, 225 words, 31 phrases, TOTAL = 2290 frames (30 fps).
// Phrases: 0 "You dream for about two hours every night." 0.00-1.91 | 1 "So why do you wake up remembering nothing?" 2.66-4.86 |
// 2 "About ninety minutes after you fall asleep," 5.77-7.52 | 3 "something strange happens." 7.93-9.17 |
// 4 "Your eyes start darting under your closed lids." 9.63-11.77 | 5 "Your brain lights up," 12.34-13.29 |
// 6 "almost as busy as when you are awake." 13.76-15.46 | 7 "And your body goes limp, so you cannot act out whatever you are dreaming." 16.01-19.58 |
// 8 "This is REM sleep." 20.40-21.64 | 9 "And it is where most of your vivid dreams are made." 21.99-24.58 |
// 10 "So why do we dream at all?" 24.98-26.29 | 11 "Scientists do not agree on one answer." 27.09-29.20 |
// 12 "One idea is that sleep files the day away." 29.70-31.93 | 13 "Your brain replays fragments of what happened," 32.54-34.85 |
// 14 "sorts them," 34.98-35.75 | 15 "links them to older memories." 36.18-37.49 |
// 16 "Dreaming may be what that filing work looks like from the inside." 38.03-41.09 |
// 17 "Another idea is that dreams process feelings." 41.74-44.15 | 18 "During REM," 44.68-45.47 |
// 19 "the stress chemical noradrenaline drops to almost nothing." 45.73-48.53 |
// 20 "So your brain can revisit a difficult memory without the alarm that came with it." 49.10-52.72 |
// 21 "Like replaying a scary scene with the sound turned down." 53.55-56.33 | 22 "But here is the twist." 56.93-57.92 |
// 23 "The same chemistry that makes dreaming possible may also be why you forget it." 58.47-62.45 |
// 24 "With noradrenaline nearly switched off," 63.11-65.13 | 25 "your brain barely records the dream at all." 65.52-67.47 |
// 26 "And unless you wake up for a couple of minutes," 67.97-70.06 | 27 "the memory never gets saved." 70.25-71.53 |
// 28 "So you do dream." 71.73-72.70 | 29 "Every night." 73.44-73.96 | 30 "Your brain just never hits record." 74.32-76.00
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2290, DECK = 0;
export const SHOTS = [
  { id: 'hookdream', a: 0, b: 78, light: 'night' },
  { id: 'forget', a: 79, b: 172, light: 'night' },
  { id: 'ninety', a: 173, b: 237, light: 'night' },
  { id: 'strange', a: 238, b: 288, light: 'night' },
  { id: 'eyes', a: 289, b: 369, light: 'night' },
  { id: 'brainlights', a: 370, b: 425, light: 'lab' },
  { id: 'busy', a: 426, b: 479, light: 'lab' },
  { id: 'bodylimp', a: 480, b: 545, light: 'night' },
  { id: 'cannotact', a: 546, b: 611, light: 'night' },
  { id: 'remsleep', a: 612, b: 658, light: 'lab' },
  { id: 'vividdreams', a: 659, b: 748, light: 'golden' },
  { id: 'why', a: 749, b: 811, light: 'lab' },
  { id: 'noagree', a: 812, b: 889, light: 'lab' },
  { id: 'filing', a: 890, b: 975, light: 'lab' },
  { id: 'replays', a: 976, b: 1045, light: 'lab' },
  { id: 'sortslinks', a: 1046, b: 1139, light: 'lab' },
  { id: 'filinginside-a', a: 1140, b: 1195, light: 'golden' },
  { id: 'filinginside-b', a: 1196, b: 1251, light: 'golden' },
  { id: 'feelings', a: 1252, b: 1339, light: 'lab' },
  { id: 'duringrem', a: 1340, b: 1390, light: 'lab' },
  { id: 'noradrenaline', a: 1391, b: 1472, light: 'lab' },
  { id: 'revisit-a', a: 1473, b: 1530, light: 'golden' },
  { id: 'withoutalarm', a: 1531, b: 1605, light: 'golden' },
  { id: 'replay-a', a: 1606, b: 1655, light: 'golden' },
  { id: 'replay-b', a: 1656, b: 1706, light: 'golden' },
  { id: 'twist', a: 1707, b: 1753, light: 'lab' },
  { id: 'samechem-a', a: 1754, b: 1820, light: 'lab' },
  { id: 'samechem-b', a: 1821, b: 1892, light: 'lab' },
  { id: 'switchedoff', a: 1893, b: 1964, light: 'lab' },
  { id: 'barelyrecords', a: 1965, b: 2038, light: 'lab' },
  { id: 'wakeup-a', a: 2039, b: 2095, light: 'night' },
  { id: 'wakeup-b', a: 2096, b: 2150, light: 'night' },
  { id: 'sodream', a: 2151, b: 2228, light: 'night' },
  { id: 'neverrecord', a: 2229, b: 2289, light: 'lab' },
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
  frost: { az: 140, el: 46, sky: '#d6e2f2', ground: '#c8d2e0', hemi: 1.2, sun: '#fff1dc', sunI: 2.4, fog: '#d8e4f0', fogNear: 70, fogFar: 900,
    skyTop: '#5a90d0', skyHor: '#dceaf4', sat: 1.0, contrast: 1.08, glint: '#effaff', vig: 0.2, shadowExt: 18 },
  lamp: { az: 200, el: 30, sky: '#7a6a8a', ground: '#6a5a4a', hemi: 1.35, sun: '#ffb46c', sunI: 2.2, fog: '#2a2438', fogNear: 40, fogFar: 500,
    skyTop: '#1e1830', skyHor: '#4a3a5a', sat: 1.0, contrast: 1.08, glint: '#ffd9a0', vig: 0.3, shadowExt: 14 },
  lab: { az: 120, el: 55, sky: '#b8c8dc', ground: '#6a7a8a', hemi: 1.0, sun: '#ffffff', sunI: 2.0, fog: '#b8c8dc', fogNear: 70, fogFar: 900,
    skyTop: '#5a84b4', skyHor: '#bcc8dc', sat: 1.0, contrast: 1.08, glint: '#ffffff', vig: 0.18, shadowExt: 18 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.0, contrast: 1.1, gain: '#fff2e2',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  night: { az: 30, el: 32, sky: '#5a6a9a', ground: '#4a4a5a', hemi: 1.5, sun: '#ffb46c', sunI: 2.6, fog: '#4a5a7e', fogNear: 50, fogFar: 700,
    skyTop: '#2a3a5a', skyHor: '#5a6a9a', sunDisc: '#fff2c8', sunSize: 0.006, sat: 1.0, contrast: 1.06, lift: '#0a0a12', warm: '#ffe0b0', cool: '#dfe8ff',
    glint: '#bcd0ff', vig: 0.28, shadowExt: 14 },
  sunset: { az: 262, el: 7, sky: '#7a6ab0', ground: '#5a4038', hemi: 0.95, sun: '#ff9a4c', sunI: 3.1, fog: '#f0a878', fogNear: 55, fogFar: 650,
    skyTop: '#4a4a8a', skyHor: '#ffb27e', sunDisc: '#fff0c8', sunSize: 0.005, sat: 1.02, contrast: 1.1, gain: '#ffe8d2', warm: '#ffe8c8', cool: '#e8e4ff',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hookdream' || S.id === 'vividdreams' || S.id === 'sodream') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.6-4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.6 m @ fov 30 (face 80%+), WS ~8.8 m @ fov 42.
// BEDROOM (0,0,0): sleeper (0,0,0.2) behind blanket, nightstand + alarm clock (-2.4,0,-1.2), window + moon (2.8,2.4,-4.5).
// LAB (-45,0,0): scientist (-45,0,0.5), hero brain bench (-45,0,-2.0), easel board (-45,1.9,-2.6), beakers (-48.2,0,-4).
// DREAMSCAPE (45,0,0): watcher floats (45,0.5,0.5), floating clock (45,2.2,-3.0), moon (42,4,-8), shadow monster (47,1.0,-2.5).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hookdream: [K(0, 0, 0.2, 7.8, 2.2, 2.0, -1.0, 42), K(78, 0, 0.2, 7.6, 2.2, 2.0, -1.0, 42)],
  forget: [K(79, 0, 0.2, 4.8, 1.7, 1.3, 0.2, 34), K(172, 0, 0.2, 4.6, 1.7, 1.3, 0.2, 34)],
  ninety: [K(173, -2.4, -1.2, 3.4, 1.0, 1.0, -1.2, 30), K(237, -2.4, -1.2, 3.2, 1.0, 1.0, -1.2, 30)],
  strange: [K(238, 0, 0.2, 4.8, 1.7, 1.3, 0.2, 34), K(288, 0, 0.2, 4.6, 1.7, 1.3, 0.2, 34)],
  eyes: [K(289, 0, 0.2, 3.2, 1.6, 1.55, 0.2, 28), K(369, 0, 0.2, 3.0, 1.6, 1.55, 0.2, 28)],
  brainlights: [K(370, -45, -2.0, 3.6, 1.35, 1.35, -2.0, 30), K(425, -45, -2.0, 3.4, 1.35, 1.35, -2.0, 30)],
  busy: [K(426, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(479, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  bodylimp: [K(480, 0, 0.2, 4.8, 1.7, 1.3, 0.2, 34), K(545, 0, 0.2, 4.6, 1.7, 1.3, 0.2, 34)],
  cannotact: [K(546, 0, 0.2, 4.8, 1.7, 1.3, 0.2, 34), K(611, 0, 0.2, 4.6, 1.7, 1.3, 0.2, 34)],
  remsleep: [K(612, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(658, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  vividdreams: [K(659, 45, 0.5, 7.0, 2.0, 1.8, -2.0, 42), K(748, 45, 0.5, 6.8, 2.0, 1.8, -2.0, 42)],
  why: [K(749, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(811, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  noagree: [K(812, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(889, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  filing: [K(890, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(975, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  replays: [K(976, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(1045, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  sortslinks: [K(1046, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30), K(1139, -45, -2.6, 3.2, 1.9, 1.9, -2.6, 30)],
  'filinginside-a': [K(1140, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1195, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  'filinginside-b': [K(1196, 45, -3.0, 4.6, 2.2, 2.2, -3.0, 30), K(1251, 45, -3.0, 4.4, 2.2, 2.2, -3.0, 30)],
  feelings: [K(1252, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1339, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  duringrem: [K(1340, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(1390, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  noradrenaline: [K(1391, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30), K(1472, -45, -2.6, 3.2, 1.9, 1.9, -2.6, 30)],
  'revisit-a': [K(1473, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1530, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  withoutalarm: [K(1531, 47, -2.5, 5.0, 1.0, 1.0, -2.5, 30), K(1605, 47, -2.5, 4.8, 1.0, 1.0, -2.5, 30)],
  'replay-a': [K(1606, 45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(1655, 45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  'replay-b': [K(1656, 45, -2.6, 3.4, 1.9, 1.9, -2.6, 30), K(1706, 45, -2.6, 3.2, 1.9, 1.9, -2.6, 30)],
  twist: [K(1707, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1753, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  'samechem-a': [K(1754, -45, -2.0, 3.6, 1.35, 1.35, -2.0, 30), K(1820, -45, -2.0, 3.4, 1.35, 1.35, -2.0, 30)],
  'samechem-b': [K(1821, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(1892, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  switchedoff: [K(1893, -45, -2.0, 3.4, 1.35, 1.35, -2.0, 30), K(1964, -45, -2.0, 3.2, 1.35, 1.35, -2.0, 30)],
  barelyrecords: [K(1965, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(2038, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  'wakeup-a': [K(2039, 0, 0.2, 4.8, 1.7, 1.3, 0.2, 34), K(2095, 0, 0.2, 4.6, 1.7, 1.3, 0.2, 34)],
  'wakeup-b': [K(2096, -2.08, -1.1, 3.4, 0.85, 0.85, -1.1, 30), K(2150, -2.08, -1.1, 3.2, 0.85, 0.85, -1.1, 30)],
  sodream: [K(2151, 0, 0.2, 7.8, 2.2, 2.0, -1.0, 42), K(2228, 0, 0.2, 7.4, 2.2, 2.0, -1.0, 42)],
  neverrecord: [K(2229, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30), K(2289, -45, -2.6, 3.2, 1.9, 1.9, -2.6, 30)],
};
const KICKS = [{ f: 1707, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'twist' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(370), flash(480), flash(612), flash(659), flash(749), flash(1140), flash(1252), flash(1473), flash(1707), flash(2039), flash(2229));
  const bed = ['hookdream', 'forget', 'ninety', 'strange', 'eyes', 'bodylimp', 'cannotact', 'wakeup-a', 'wakeup-b', 'sodream'];
  const lab = ['brainlights', 'busy', 'remsleep', 'why', 'noagree', 'filing', 'replays', 'sortslinks', 'feelings', 'duringrem', 'noradrenaline', 'twist', 'samechem-a', 'samechem-b', 'switchedoff', 'barelyrecords', 'neverrecord'];
  if (bed.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (lab.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (!bed.includes(S.id) && !lab.includes(S.id)) c.shadowAt = [45, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = (S.id === 'hookdream' || S.id === 'vividdreams' || S.id === 'sodream') ? 9 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// gaugeK: 0..1 noradrenaline meter fill. memoryK: 0..1 memory links drawn. monsterK: 0..1 shadow-monster scale.
// brainGlow: 0..1 glow halo around the hero brain. zzzT: 0..1 Zzz cycle.
export const worldAt = (f) => {
  const S = shotAt(f);
  let gaugeK = 0, memoryK = 0, monsterK = 1, brainGlow = 0.5;
  if (S.id === 'duringrem') gaugeK = 1;
  if (S.id === 'noradrenaline') gaugeK = 1 - 0.92 * smooth(ramp(f, S.a + 10, S.b));
  if (S.id === 'samechem-b' || S.id === 'switchedoff') gaugeK = 0;
  if (S.id === 'replays') memoryK = smooth(ramp(f, S.a, S.a + 40));
  if (S.id === 'sortslinks') memoryK = 1;
  if (S.id === 'withoutalarm') monsterK = 1 - 0.55 * smooth(ramp(f, S.a, S.b));
  if (S.id === 'replay-a' || S.id === 'replay-b') monsterK = 0.45;
  if (S.id === 'brainlights') brainGlow = 0.65 + 0.35 * Math.sin(f * 0.12);
  if (S.id === 'samechem-a') brainGlow = 0.5;
  if (S.id === 'switchedoff') brainGlow = 0.12;
  if (S.id === 'filing') brainGlow = 0.6;
  return { gaugeK, memoryK, monsterK, brainGlow, zzzT: (f % 60) / 60 };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'night' ? '#c8d4ff' : S.light === 'lamp' ? '#ffd9a0' : S.light === 'sunset' ? '#ffd9a8' : '#ffffff';
  const sleeper = (o, pos = [0, 0, 0.2], extra = {}) => out.push(R(T, 'sleeper', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const scientist = (o, pos = [-45, 0, 0.5], extra = {}) => out.push(R(T, 'scientist', { seed: 5, blink: blinkAt(f, 5), ...idle(f, 5), ...o }, pos, { tint, ...extra }));
  const watcher = (o, pos = [45, 0.5, 0.5], extra = {}) => out.push(R(T, 'watcher', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hookdream': {
      // sleeper by the bed, stretching after a night of dreams, Zzz drifting
      sleeper({ expr: 'yawn', R: 'up', L: 'up', look: 0.3, headTilt: -3 });
      break;
    }
    case 'forget': {
      // sleeper sits up confused, rubbing his head: the dream is gone
      sleeper({ expr: 'worried', R: 'temple', L: 'hang', look: 0.4, headTilt: 6 });
      break;
    }
    case 'ninety': break; // prop only: the alarm clock CU
    case 'strange': {
      // sleeper snoring, head tilted back
      sleeper({ expr: 'snore', R: 'hang', L: 'hang', look: 0.2, headTilt: -8 });
      break;
    }
    case 'eyes': {
      // face fills the frame: eyes closed, darting underneath
      sleeper({ expr: 'snore', R: 'hang', L: 'hang', look: 0.2, headTilt: -4 });
      break;
    }
    case 'brainlights': break; // prop only: the hero brain CU, glowing
    case 'busy': {
      // scientist points at the glowing brain
      scientist({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 });
      break;
    }
    case 'bodylimp': {
      // sleeper slumped against the pillows, arms floppy
      sleeper({ expr: 'snore', R: 'hang', L: 'hang', look: 0.2, headTilt: -10 });
      break;
    }
    case 'cannotact': {
      // sleeper + dream bubble: running in a dream he cannot act out
      sleeper({ expr: 'snore', R: 'hang', L: 'hang', look: 0.3, headTilt: -6 });
      break;
    }
    case 'remsleep': break; // prop only: REM chart FX
    case 'vividdreams': {
      // watcher floats in the dreamscape, arms out, amazed
      watcher({ expr: 'grin', R: 'wave', L: 'wave', look: 0.5, headTilt: -3, wv: f * 0.2 });
      break;
    }
    case 'why': {
      // scientist shrugs: why do we dream at all?
      scientist({ expr: 'squint', R: 'up', L: 'up', look: 0.3 });
      break;
    }
    case 'noagree': {
      // scientist holds up two hands: no single answer
      scientist({ expr: 'neutral', R: 'up', L: 'up', look: 0.3 });
      break;
    }
    case 'filing': break; // prop only: brain CU + file cards FX
    case 'replays': break; // prop only: memory diagram FX
    case 'sortslinks': break; // prop only: memory diagram FX push-in
    case 'filinginside-a': {
      // watcher floats among drifting file cards
      watcher({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 });
      break;
    }
    case 'filinginside-b': break; // prop only: floating clock CU
    case 'feelings': {
      // scientist hand on heart: dreams process feelings
      scientist({ expr: 'smile', R: 'belly', L: 'hang', look: 0.3 });
      break;
    }
    case 'duringrem': break; // prop only: gauge FX full
    case 'noradrenaline': break; // prop only: gauge FX dropping
    case 'revisit-a': {
      // watcher faces the shadow monster in the dreamscape
      watcher({ expr: 'worried', R: 'point', L: 'hang', look: 0.5, headTilt: 3 });
      break;
    }
    case 'withoutalarm': break; // prop only: monster CU, shrinking
    case 'replay-a': break; // prop only: replay screen FX
    case 'replay-b': break; // prop only: volume FX
    case 'twist': {
      // scientist finger up: but here is the twist
      scientist({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 3 });
      break;
    }
    case 'samechem-a': break; // prop only: brain CU, glow dimming
    case 'samechem-b': break; // prop only: gauge FX empty
    case 'switchedoff': break; // prop only: brain CU dark
    case 'barelyrecords': break; // prop only: recorder FX
    case 'wakeup-a': {
      // sleeper wakes, reaches for the journal on the nightstand
      sleeper({ expr: 'neutral', R: 'reach', L: 'hang', look: 0.4, headTilt: -2 });
      break;
    }
    case 'wakeup-b': break; // prop only: journal FX, blank pages
    case 'sodream': {
      // wide bedroom: sleeper by the window, moon, Zzz
      sleeper({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 });
      break;
    }
    case 'neverrecord': break; // prop only: recorder FX payoff
  }
  return out;
};

// ---------- 2D effects ----------
// FX Y rule (learned on #8): design centre (dy 500) lands at mesh.y + scale*1.065,
// so every FX y = targetCentreY - scale*1.065. Easel charts: centre 1.9, s 0.7 -> y 1.30 (raised from 1.15 on #9: text clipped).
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const W_ = worldAt(f);
  if (S.id === 'hookdream') {
    out.push(FX('zzz' + q(W_.zzzT, 2), (p) => T.fxZ(p, W_.zzzT), [0.9, 1.5, 0.2], 0.6));
  }
  if (S.id === 'strange' || S.id === 'bodylimp') {
    out.push(FX('zzz' + q(W_.zzzT, 2), (p) => T.fxZ(p, W_.zzzT), [0.9, 1.5, 0.2], 0.6));
  }
  if (S.id === 'eyes') {
    const t = (f % 18) / 18;
    out.push(FX('darteyes' + q(t, 2), (p) => T.fxDartEyes(p, t), [0, 1.37, 0.35], 0.45));
  }
  if (S.id === 'cannotact') {
    out.push(FX('thought', (p) => T.fxThought(p, 'RUNNING', 'IN A DREAM'), [0.55, 1.55, 0.2], 0.4));
  }
  if (S.id === 'remsleep') {
    out.push(FX('rem', (p) => T.fxREM(p), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'filing') {
    out.push(FX('files', (p) => T.fxFiles(p), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'replays') {
    const k = W_.memoryK;
    out.push(FX('memory' + q(k, 2), (p) => T.fxMemory(p, k), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'sortslinks') {
    out.push(FX('memory1', (p) => T.fxMemory(p, 1), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'feelings') {
    out.push(FX('heart', (p) => T.fxHeart(p), [-44.0, 1.45, 0.2], 0.5));
  }
  if (S.id === 'duringrem') {
    out.push(FX('gauge1', (p) => T.fxGauge(p, 1), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'noradrenaline') {
    const k = W_.gaugeK;
    out.push(FX('gauge' + q(k, 2), (p) => T.fxGauge(p, k), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'withoutalarm') {
    out.push(FX('soundlow', (p) => T.fxSound(p, 0.15), [47.6, 1.6, -2.5], 0.45));
  }
  if (S.id === 'replay-a') {
    out.push(FX('screen', (p) => T.fxScreen(p), [45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'replay-b') {
    out.push(FX('volume', (p) => T.fxVolume(p, 0.15), [45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'samechem-b') {
    out.push(FX('gauge0', (p) => T.fxGauge(p, 0), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'barelyrecords') {
    out.push(FX('recorder', (p) => T.fxRecorder(p), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'wakeup-b') {
    out.push(FX('journal', (p) => T.fxJournal(p), [-2.08, 0.55, -1.05], 0.6));
  }
  if (S.id === 'sodream') {
    out.push(FX('zzz' + q(W_.zzzT, 2), (p) => T.fxZ(p, W_.zzzT), [0.9, 1.5, 0.2], 0.6));
  }
  if (S.id === 'neverrecord') {
    out.push(FX('recorder', (p) => T.fxRecorder(p), [-45, 1.30, -2.45], 0.7));
  }
  return out;
};

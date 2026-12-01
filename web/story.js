// Shot plan for "Why Can't You Tickle Yourself?" — video #21.
// Narration: Chatterbox Brian clone, 129 words, 20 chunks, TOTAL 2558 (85.28 s
// at measured 1.51 wps). MUST stay <=90 s — v2 trimmed from 200w/132.4s.
// *** RE-ANCHOR AFTER timing.py: run timing.py on the real voice.mp3, then
// replace the a/b boundaries below from work/words.json (chunk-anchored word
// times; see work/fill_shots.py). Shot lengths here are proportional to word counts.
// v2 REMAP (script trimmed 200w -> 131w, 2026-12-01): 35 shots (was 39).
// Dropped: predict-b (merged into predict), volume-b (merged into volume,
// dial now animates 0.35 -> 0.12 across the shot via worldAt.volK), more
// (v1 "Makin lama, makin geli." cut), like-other (v1 "Rasanya seperti
// digelitik orang lain." cut). Chunk -> shot map (0-indexed chunks, 20 total):
//   hook: 0 | foot: 1 | nothing: 2 | same: 3a | other: 3b | why: 4 | cerebellum: 5
//   two-orders-a/b: 6 (split) | copy: 7a | predict: 7b | volume: 7c | attenuate: 7d
//   robot: 8a | blakemore-a: 8b | blakemore-b: 8c | self-robot-a/b: 9 (split)
//   delay: 10a | gauge: 10b+11 | trust-a/b: 12 (split)
//   smart-a/b: 13 (split) | twist: 14a | can: 14b | patients-a/b: 15 (split)
//   study2016-a/b: 16 (split) | goodnews-a/b: 17 (split) | try-a/b: 18 (split)
//   comment: 19
// Sets: HOME-3D (180,0,0, sets3d home) | LAB painted (135,0,0) | BRAIN painted (-135,0,0).
//   Schizophrenia beats reuse LAB at night-blue (per task: pick one — LAB night).
// Cameras: MS ~4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.8 m @ fov 28-30, WS ~8-8.5 m.
//   Top-down is a STEEP HIGH ANGLE (65 deg), never straight down — vertical cards
//   go edge-on at 90 deg. Low angle on the robot wide. Hard edge-crop on gauge CU.
//   3D-home two-person framing: ~8 m @ fov 34 (same rule as office-3D).
// CAMS keys use RELATIVE f (0 = shot start, 1 = shot end); camAt() scales to [a, b].
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2353, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 60, light: 'day', set: 'home', set3d: 'home' },
  { id: 'foot', a: 61, b: 133, light: 'day', set: 'home', set3d: 'home' },
  { id: 'nothing', a: 134, b: 168, light: 'day', set: 'home', set3d: 'home' },
  { id: 'same', a: 169, b: 247, light: 'golden', set: 'home', set3d: 'home' },
  { id: 'other', a: 248, b: 273, light: 'golden', set: 'home', set3d: 'home' },
  { id: 'why', a: 274, b: 369, light: 'brain', set: 'brain' },
  { id: 'cerebellum', a: 370, b: 446, light: 'brain', set: 'brain' },
  { id: 'two-orders-a', a: 447, b: 486, light: 'brain', set: 'brain' },
  { id: 'two-orders-b', a: 487, b: 638, light: 'brain', set: 'brain' },
  { id: 'copy', a: 639, b: 677, light: 'brain', set: 'brain' },
  { id: 'predict', a: 678, b: 700, light: 'brain', set: 'brain' },
  { id: 'volume', a: 701, b: 731, light: 'brain', set: 'brain' },
  { id: 'attenuate', a: 732, b: 852, light: 'brain', set: 'brain' },
  { id: 'robot', a: 853, b: 894, light: 'day', set: 'lab' },
  { id: 'blakemore-a', a: 895, b: 945, light: 'day', set: 'lab' },
  { id: 'blakemore-b', a: 946, b: 999, light: 'day', set: 'lab' },
  { id: 'self-robot-a', a: 1000, b: 1027, light: 'day', set: 'lab' },
  { id: 'self-robot-b', a: 1028, b: 1098, light: 'day', set: 'lab' },
  { id: 'delay', a: 1099, b: 1130, light: 'day', set: 'lab' },
  { id: 'gauge', a: 1131, b: 1225, light: 'day', set: 'lab' },
  { id: 'trust-a', a: 1226, b: 1280, light: 'day', set: 'lab' },
  { id: 'trust-b', a: 1281, b: 1338, light: 'day', set: 'lab' },
  { id: 'smart-a', a: 1339, b: 1410, light: 'brain', set: 'brain' },
  { id: 'smart-b', a: 1411, b: 1446, light: 'brain', set: 'brain' },
  { id: 'twist', a: 1447, b: 1481, light: 'brain', set: 'brain' },
  { id: 'can', a: 1482, b: 1554, light: 'brain', set: 'brain' },
  { id: 'patients-a', a: 1555, b: 1584, light: 'night', set: 'lab' },
  { id: 'patients-b', a: 1585, b: 1749, light: 'night', set: 'lab' },
  { id: 'study2016-a', a: 1750, b: 1781, light: 'night', set: 'lab' },
  { id: 'study2016-b', a: 1782, b: 1946, light: 'night', set: 'lab' },
  { id: 'goodnews-a', a: 1947, b: 2061, light: 'brain', set: 'brain' },
  { id: 'goodnews-b', a: 2062, b: 2189, light: 'brain', set: 'brain' },
  { id: 'try-a', a: 2190, b: 2225, light: 'golden', set: 'home', set3d: 'home' },
  { id: 'try-b', a: 2226, b: 2313, light: 'golden', set: 'home', set3d: 'home' },
  { id: 'comment', a: 2314, b: 2352, light: 'sunset', set: 'home', set3d: 'home' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------- lights (day/golden/night/sunset copied from #20; brain = dark-blue "inside the head") ----------
export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.0, contrast: 1.08, glint: '#effaff', vig: 0.2, shadowExt: 18 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.0, contrast: 1.1, gain: '#fff2e2',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  night: { az: 30, el: 32, sky: '#5a6a9a', ground: '#4a4a5a', hemi: 1.5, sun: '#ffb46c', sunI: 2.6, fog: '#4a5a7e', fogNear: 50, fogFar: 700,
    skyTop: '#2a3a5a', skyHor: '#5a6a9a', sunDisc: '#fff2c8', sunSize: 0.006, sat: 1.0, contrast: 1.06, lift: '#0a0a12', warm: '#ffe0b0', cool: '#dfe8ff',
    glint: '#bcd0ff', vig: 0.28, shadowExt: 14 },
  sunset: { az: 120, el: 7, sky: '#7a6ab0', ground: '#5a4038', hemi: 1.1, sun: '#ff9a4c', sunI: 3.1, fog: '#f0a878', fogNear: 55, fogFar: 650,
    skyTop: '#4a4a8a', skyHor: '#ffb27e', sunDisc: '#fff0c8', sunSize: 0.005, sat: 1.02, contrast: 1.1, gain: '#ffe8d2', warm: '#ffe8c8', cool: '#e8e4ff',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  brain: { az: 30, el: 32, sky: '#46588f', ground: '#333f63', hemi: 2.9, sun: '#d5e2ff', sunI: 2.8, fog: '#2a3a63', fogNear: 50, fogFar: 700,
    skyTop: '#1a2450', skyHor: '#3a5a9a', sunDisc: '#cfe0ff', sunSize: 0.004, sat: 1.0, contrast: 1.07, lift: '#0a0a18', warm: '#ffe0b0', cool: '#cfe0ff',
    glint: '#bcd0ff', vig: 0.3, shadowExt: 14 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// f is RELATIVE here (0 = shot start, 1 = shot end); camAt() scales to [a, b].
// Sets: HOME-3D (180,0,0) | LAB painted (135,0,0) | BRAIN painted (-135,0,0).
// MS ~4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.8 m @ fov 28-30, WS ~8-8.5 m @ fov 34-42.
// Home hero stands at (180.5,0,-1.8) between couch (z -4.9) and coffee table (z -2.4).
// Lab bench at (135,0,-1.5); robot base world (134.1,0.85,-1.5), arm tip ~ (135.6,1.2,-1.5).
// Brain diagram card at (-135,1.30,-3); brain actor at (-135,0,-1.5).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, 180.2, -2.2, 2.4, 1.0, 0.95, -2.2, 30), K(1, 180.2, -2.2, 2.3, 1.0, 0.95, -2.2, 30)],
  foot: [K(0, 180.2, -1.9, 4.8, 1.6, 1.3, -1.9, 34), K(1, 180.2, -1.9, 4.6, 1.6, 1.3, -1.9, 34)],
  nothing: [K(0, 180.5, -1.8, 3.4, 1.6, 1.5, -1.8, 30), K(1, 180.5, -1.8, 3.3, 1.6, 1.5, -1.8, 30)],
  same: [K(0, 180.2, -2.2, 3.4, 2.1, 2.05, -2.2, 30), K(1, 180.2, -2.2, 3.2, 2.1, 2.05, -2.2, 30)],
  other: [K(0, 180.2, -1.7, 8.0, 1.5, 1.3, -1.7, 34), K(1, 180.2, -1.7, 7.7, 1.5, 1.3, -1.7, 34)],
  why: [K(0, -135, -3, 3.4, 2.1, 2.05, -3, 30), K(1, -135, -3, 3.2, 2.1, 2.05, -3, 30)],
  cerebellum: [K(0, -135, -3, 4.0, 2.0, 1.9, -3, 32), K(1, -135, -3, 3.8, 2.0, 1.9, -3, 32)],
  'two-orders-a': [K(0, -135, -3, 3.6, 2.1, 2.05, -3, 30), K(1, -135, -3, 3.4, 2.1, 2.05, -3, 30)],
  'two-orders-b': [K(0, -135, -3, 3.0, 2.0, 1.9, -3, 30), K(1, -135, -3, 2.8, 2.0, 1.9, -3, 30)],
  copy: [K(0, -135, -3, 3.2, 2.1, 2.05, -3, 28), K(1, -135, -3, 3.0, 2.1, 2.05, -3, 28)],
  predict: [K(0, -135, -3, 3.6, 2.1, 2.05, -3, 30), K(1, -135, -3, 3.4, 2.1, 2.05, -3, 30)],
  volume: [K(0, -135, -3, 3.6, 2.1, 2.05, -3, 30), K(1, -135, -3, 3.4, 2.1, 2.05, -3, 30)],
  attenuate: [K(0, -135, -3, 3.2, 2.1, 2.05, -3, 28), K(1, -135, -3, 3.0, 2.1, 2.05, -3, 28)],
  // robot wide: LOW angle (camera y 0.7, looking up at the bench + robot)
  robot: [K(0, 135, -1.2, 8.5, 0.7, 1.5, -1.2, 42), K(1, 135, -1.2, 8.2, 0.7, 1.5, -1.2, 42)],
  'blakemore-a': [K(0, 136.2, -0.6, 4.8, 1.6, 1.3, -0.6, 34), K(1, 136.2, -0.6, 4.6, 1.6, 1.3, -0.6, 34)],
  'blakemore-b': [K(0, 135, -2.5, 3.4, 2.1, 2.05, -2.5, 30), K(1, 135, -2.5, 3.2, 2.1, 2.05, -2.5, 30)],
  'self-robot-a': [K(0, 136.1, -0.8, 6.0, 1.6, 1.2, -0.8, 34), K(1, 136.1, -0.8, 5.8, 1.6, 1.2, -0.8, 34)],
  // self-robot-b: HIGH ANGLE (~42 deg down) on the foot card + robot tip, so the
  // frame has a subject (the bench alone was an empty brown table). Camera y 3.0
  // stays BELOW the lab ceiling (4.45). Foot card FX is on for this shot too.
  'self-robot-b': [
    { f: 0, pos: [135.6, 3.0, 0.8], look: [135.6, 0.9, -1.5], fov: 40 },
    { f: 1, pos: [135.6, 2.9, 0.7], look: [135.6, 0.9, -1.5], fov: 40 },
  ],
  delay: [K(0, 135.6, -1.0, 7.0, 1.7, 1.4, -1.0, 34), K(1, 135.6, -1.0, 6.8, 1.7, 1.4, -1.0, 34)],
  gauge: [K(0, 135, -2.5, 2.6, 2.1, 2.05, -2.5, 28), K(1, 135, -2.5, 2.5, 2.1, 2.05, -2.5, 28)],
  'trust-a': [K(0, 135, -2.5, 3.2, 2.1, 2.05, -2.5, 28), K(1, 135, -2.5, 3.0, 2.1, 2.05, -2.5, 28)],
  'trust-b': [K(0, 135.9, -0.2, 8.8, 1.5, 1.3, -0.2, 34), K(1, 135.9, -0.2, 8.5, 1.5, 1.3, -0.2, 34)],
  'smart-a': [K(0, -135, -1.5, 4.8, 1.6, 1.3, -1.5, 34), K(1, -135, -1.5, 4.6, 1.6, 1.3, -1.5, 34)],
  'smart-b': [K(0, -135, -3, 3.0, 2.0, 1.95, -3, 30), K(1, -135, -3, 2.8, 2.0, 1.95, -3, 30)],
  twist: [K(0, -135, -1.5, 4.2, 1.6, 1.35, -1.5, 32), K(1, -135, -1.5, 3.6, 1.6, 1.35, -1.5, 32)],
  can: [K(0, -135, -3, 3.4, 2.1, 2.05, -3, 30), K(1, -135, -3, 3.2, 2.1, 2.05, -3, 30)],
  'patients-a': [K(0, 135.7, -1.4, 6.0, 1.8, 1.5, -1.4, 34), K(1, 135.7, -1.4, 5.8, 1.8, 1.5, -1.4, 34)],
  'patients-b': [K(0, 135, -2.5, 3.2, 2.1, 2.05, -2.5, 28), K(1, 135, -2.5, 3.0, 2.1, 2.05, -2.5, 28)],
  'study2016-a': [K(0, 135, -2.5, 3.4, 2.1, 2.05, -2.5, 30), K(1, 135, -2.5, 3.2, 2.1, 2.05, -2.5, 30)],
  'study2016-b': [K(0, 136.2, -0.6, 4.8, 1.6, 1.3, -0.6, 34), K(1, 136.2, -0.6, 4.6, 1.6, 1.3, -0.6, 34)],
  'goodnews-a': [K(0, -135, -3, 3.6, 2.1, 2.05, -3, 30), K(1, -135, -3, 3.2, 2.1, 2.05, -3, 30)],
  'goodnews-b': [K(0, -135, -1.5, 4.8, 1.6, 1.3, -1.5, 34), K(1, -135, -1.5, 4.6, 1.6, 1.3, -1.5, 34)],
  'try-a': [K(0, 180.2, -1.9, 4.8, 1.6, 1.3, -1.9, 34), K(1, 180.2, -1.9, 4.6, 1.6, 1.3, -1.9, 34)],
  'try-b': [K(0, 180.2, -1.7, 8.0, 1.5, 1.3, -1.7, 34), K(1, 180.2, -1.7, 7.7, 1.5, 1.3, -1.7, 34)],
  comment: [K(0, 180.0, -1.9, 5.6, 1.7, 1.4, -1.9, 38), K(1, 180.0, -1.9, 5.4, 1.7, 1.4, -1.9, 38)],
};
export const camAt = (f) => {
  const S = shotAt(f);
  const keys = CAMS[S.id].map((k) => ({ ...k, f: S.a + k.f * (S.b - S.a) }));
  const c = camFromKeys(keys, f, { kicks: S.id === 'twist' ? [{ f: S.a, a: 0.05 }] : [] });
  // white flashes for the place jumps (set changes only, computed from SHOTS)
  let fl = 0;
  for (let i = 1; i < SHOTS.length; i++) {
    if (SHOTS[i].set !== SHOTS[i - 1].set) {
      const a = SHOTS[i].a;
      if (f >= a && f < a + 6) fl = Math.max(fl, (1 - (f - a) / 6) * 0.85);
    }
  }
  c.flash = fl;
  const SH = { home: [180, 1.5, 0], lab: [135, 1.5, 0], brain: [-135, 1.5, 0] };
  c.shadowAt = SH[S.set];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['robot', 'other', 'try-b', 'comment'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// tickleK: robot-arm oscillation phase (2 wiggles/s while the volunteer drives it).
// gaugeMs: delay-gauge reading, 100 -> 200 ms across the gauge shot.
// volK: volume-dial reading, 0.35 -> 0.12 across the (merged) volume shot.
export const worldAt = (f) => {
  const S = shotAt(f);
  const ROBOT_SHOTS = ['self-robot-a', 'self-robot-b'];
  const tickleK = ROBOT_SHOTS.includes(S.id) ? (f - S.a) * 0.42 : 0;
  const gaugeMs = S.id === 'gauge' ? 100 + 100 * ramp(f, S.a, S.b) : 100;
  const volK = S.id === 'volume' ? 0.35 - 0.23 * ramp(f, S.a, S.b) : 0.35;
  return { id: S.id, set3d: S.set3d || false, tickleK, gaugeMs, volK, penK: 0, doorK: 0, pagesK: 0, clockK: 0 };
};

// ---------- actors ----------
// Generic figures only — NO real living person as a character. "Blakemore" is named
// in narration and on document props only; the scientist is a generic lab-coat figure.
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'night' ? '#c8d4ff' : S.light === 'sunset' ? '#ffd9a8' : S.light === 'brain' ? '#c8d4ff' : '#ffffff';
  const you = (o, pos = [180.5, 0, -1.8], extra = {}) => out.push(R(T, 'you', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const friend = (o, pos = [180.9, 0, -1.6], extra = {}) => out.push(R(T, 'friend', { seed: 5, blink: blinkAt(f, 5), ...idle(f, 5), ...o }, pos, { tint, ...extra }));
  const scientist = (o, pos = [136.2, 0, 0.4], extra = {}) => out.push(R(T, 'scientist', { seed: 7, blink: blinkAt(f, 7), ...idle(f, 7), ...o }, pos, { tint, ...extra }));
  const patient = (o, pos = [136.0, 0, 0.3], extra = {}) => out.push(R(T, 'patient', { seed: 9, blink: blinkAt(f, 9), ...idle(f, 9), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': break; // prop only: foot ECU
    case 'foot': {
      // L:'reach' — the foot card is to your LEFT; R:'reach' extends screen-right, away from it.
      you({ expr: 'neutral', L: 'reach', R: 'hang', look: 0.3 });
      break;
    }
    case 'nothing': {
      you({ expr: 'dazed', R: 'hip', L: 'hang', look: 0.2 });
      break;
    }
    case 'same': break; // prop only: EXACTLY THE SAME card (actor removed — card + actor
      // overlapped in the 4.2 m framing and the figure was pushed out of frame)
    case 'other': {
      you({ expr: 'shock', R: 'up', L: 'hang', look: 0.4 }, [179.6, 0, -1.8]);
      // friend reaches LEFT toward you: L:'reach' (R extends screen-right, away).
      friend({ expr: 'grin', L: 'reach', R: 'hang', look: 0.4 }, [180.9, 0, -1.6]);
      break;
    }
    case 'why': break; // prop only: WHY card
    case 'cerebellum': break; // prop only: brain diagram
    case 'two-orders-a': break; // prop only: two-orders card
    case 'two-orders-b': break; // prop only: two-orders card, push-in
    case 'copy': break; // prop only: EFFERENCE COPY card
    case 'predict': break; // prop only: prediction card
    case 'volume': break; // prop only: volume dial, animates 0.35 -> 0.12
    case 'attenuate': break; // prop only: SENSORY ATTENUATION card
    case 'robot': {
      patient({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [135.6, 0, 0.3]);
      break;
    }
    case 'blakemore-a': {
      // L:'point' — the robot is to the scientist's LEFT; R points screen-right, away.
      scientist({ expr: 'neutral', L: 'point', R: 'hang', look: 0.4 }, [136.2, 0, 0.4]);
      break;
    }
    case 'blakemore-b': break; // prop only: 1998 card
    case 'self-robot-a': {
      // patient stands right of the foot card (foot 135.33..135.87, patient figure ~135.9..136.6)
      // so the foot the robot touches stays fully visible, not hidden behind the patient.
      patient({ expr: 'neutral', R: 'reach', L: 'hang', look: 0.4 }, [136.3, 0, 0.3]);
      break;
    }
    case 'self-robot-b': break; // prop only: foot card + robot from high angle
    case 'delay': {
      scientist({ expr: 'neutral', R: 'up', L: 'hang', look: 0.4 }, [136.2, 0, 0.4]);
      break;
    }
    case 'gauge': break; // prop only: delay gauge ECU
    case 'trust-a': break; // prop only: 200 ms card
    case 'trust-b': {
      patient({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [135.2, 0, 0.3]);
      scientist({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [136.6, 0, 0.4]);
      break;
    }
    case 'smart-a': {
      you({ expr: 'grin', R: 'up', L: 'hang', look: 0.4 }, [-135, 0, -1.5]);
      break;
    }
    case 'smart-b': break; // prop only: diagram push-in
    case 'twist': {
      you({ expr: 'shock', R: 'point', L: 'hang', look: 0.4 }, [-135, 0, -1.5]);
      break;
    }
    case 'can': break; // prop only: ADA YANG BISA card
    case 'patients-a': {
      // L:'point' — the 2000 card is to the scientist's LEFT.
      scientist({ expr: 'neutral', L: 'point', R: 'hang', look: 0.4 }, [135.9, 0, 0.4]);
      break;
    }
    case 'patients-b': break; // prop only: JUST AS TICKLY card
    case 'study2016-a': break; // prop only: 2016 card
    case 'study2016-b': {
      patient({ expr: 'laugh', R: 'reach', L: 'hang', look: 0.4 }, [136.4, 0, 0.3]);
      break;
    }
    case 'goodnews-a': break; // prop only: YOU vs NOT YOU card
    case 'goodnews-b': {
      you({ expr: 'relief', R: 'thumb', L: 'hang', look: 0.4 }, [-135, 0, -1.5]);
      break;
    }
    case 'try-a': {
      // L:'reach' — the foot card is to your LEFT.
      you({ expr: 'neutral', L: 'reach', R: 'hang', look: 0.3 });
      break;
    }
    case 'try-b': {
      you({ expr: 'laugh', R: 'up', L: 'hang', look: 0.4 }, [179.6, 0, -1.8]);
      // friend reaches LEFT toward you.
      friend({ expr: 'grin', L: 'reach', R: 'hang', look: 0.4 }, [180.9, 0, -1.6]);
      break;
    }
    case 'comment': {
      you({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 });
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
// FX Y rule (learned on #8/#10): design centre (dy 500) lands at mesh.y + scale*1.065,
// so every FX y = targetCentreY - scale*1.065. Card centre 2.05, s 0.7 -> y 1.30.
// Foot card centre 0.9 (low, near the floor): s 0.55 -> y 0.31; s 0.5 -> y 0.37; s 0.4 -> y 0.82 (bench level, centre 1.25).
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'hook') {
    out.push(FX('foot', (p) => T.fxFoot(p), [180.2, 0.31, -2.2], 0.55));
  }
  if (S.id === 'foot' || S.id === 'try-a') {
    out.push(FX('foot', (p) => T.fxFoot(p), [179.7, 0.37, -2.3], 0.5));
  }
  if (S.id === 'same') {
    out.push(FX('same', (p) => T.fxCard(p, "EXACTLY THE SAME", "THE SAME TOUCH", "#2b4a8a"), [180.2, 1.30, -2.2], 0.7));
  }
  if (S.id === 'why') {
    out.push(FX('why', (p) => T.fxCard(p, "WHY", "FEELS DIFFERENT?", "#a32e2e"), [-135, 1.30, -3.0], 0.7));
  }
  if (S.id === 'cerebellum' || S.id === 'smart-b') {
    out.push(FX('diagram', (p) => T.fxDiagram(p), [-135, 1.20, -3.0], 0.8));
  }
  if (S.id === 'two-orders-a' || S.id === 'two-orders-b') {
    out.push(FX('orders', (p) => T.fxOrders(p), [-135, 1.30, -3.0], 0.7));
  }
  if (S.id === 'copy') {
    out.push(FX('copy', (p) => T.fxCard(p, "EFFERENCE COPY", "A COPY OF THE COMMAND", "#2b4a8a"), [-135, 1.30, -3.0], 0.7));
  }
  if (S.id === 'predict') {
    out.push(FX('predict', (p) => T.fxPredict(p), [-135, 1.30, -3.0], 0.7));
  }
  if (S.id === 'volume') {
    // KEY INCLUDES THE READING (same Card-cache rule as the gauge): the dial
    // animates 0.35 -> 0.12 across the shot via worldAt.volK.
    const W = worldAt(f);
    out.push(FX('vol' + Math.round(W.volK * 100), (p) => T.fxVolume(p, W.volK), [-135, 1.30, -3.0], 0.7));
  }
  if (S.id === 'attenuate') {
    out.push(FX('atten', (p) => T.fxCard(p, "SENSORY", "ATTENUATION", "#a32e2e"), [-135, 1.30, -3.0], 0.7));
  }
  if (S.id === 'blakemore-b') {
    out.push(FX('b1998', (p) => T.fxCard(p, "1998", "BLAKEMORE • LONDON", "#2b4a8a"), [135, 1.30, -2.5], 0.7));
  }
  if (S.id === 'self-robot-a' || S.id === 'self-robot-b') {
    // foot on the bench end, right where the robot's feather tip lands (tip ~ (135.6, 1.2, -1.5))
    out.push(FX('foot', (p) => T.fxFoot(p), [135.6, 0.82, -1.5], 0.4));
  }
  if (S.id === 'delay') {
    out.push(FX('delay', (p) => T.fxCard(p, "ADD", "A DELAY", "#2b4a8a"), [135, 1.30, -2.5], 0.6));
  }
  if (S.id === 'gauge') {
    const W = worldAt(f);
    // KEY INCLUDES THE READING: the Card cache skips redraws on a matching key,
    // so a constant 'gauge' key would freeze the needle at the shot's first frame.
    out.push(FX('gauge' + Math.round(W.gaugeMs), (p) => T.fxGauge(p, W.gaugeMs), [135, 1.30, -2.5], 0.7));
  }
  if (S.id === 'trust-a') {
    out.push(FX('trust', (p) => T.fxBig(p, "200 ms", "YOUR BRAIN STOPS", "BELIEVING IT'S YOU"), [135, 1.30, -2.5], 0.7));
  }
  if (S.id === 'can') {
    out.push(FX('can', (p) => T.fxCard(p, "SOME PEOPLE CAN", "TICKLE THEMSELVES", "#a32e2e"), [-135, 1.30, -3.0], 0.7));
  }
  if (S.id === 'patients-a') {
    out.push(FX('p2000', (p) => T.fxCard(p, "2000", "BLAKEMORE", "#2b4a8a"), [134.9, 1.30, -2.5], 0.6));
  }
  if (S.id === 'patients-b') {
    out.push(FX('samegeli', (p) => T.fxBig(p, "JUST AS TICKLY", "SELF = SOMEONE ELSE", "NO DIFFERENCE"), [135, 1.30, -2.5], 0.7));
  }
  if (S.id === 'study2016-a') {
    out.push(FX('s2016', (p) => T.fxBig(p, "2016", "HIGH SCHIZOTYPY", "MORE TICKLISH"), [135, 1.30, -2.5], 0.7));
  }
  if (S.id === 'goodnews-a') {
    out.push(FX('aku', (p) => T.fxCard(p, "YOU", "vs NOT YOU", "#2b7a3a"), [-135, 1.30, -3.0], 0.7));
  }
  if (S.id === 'comment') {
    out.push(FX('komen', (p) => T.fxCard(p, "COMMENT", "YOUR RESULT", "#2b4a8a"), [179.3, 1.30, -2.2], 0.55));
  }
  return out;
};

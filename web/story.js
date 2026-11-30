// Shot plan for "Epstein Files: The Second Vote That Could Force the Truth Out" — video #19.
// Narration: Chatterbox Brian clone, 222 words, 25 sentences, 84.76 s, TOTAL = 2543 frames.
// Timing: silence-align cost 3.96, 33 phrases (see work/phrases.json).
// Sentence -> shot map (0-indexed sentences):
//   hook: 0+1 | why-again: 2 | first-law: 3 | pages-out: 4 | still-hidden: 5 | no-teeth: 6
//   second-bill: 7 | sue: 8 | judge: 9 | privileges: 10 | redaction: 11 | forced: 12
//   petition: 13 | big218: 14 | democrats: 15 | four: 16 | nov11: 17 | returns: 18
//   dec23: 19 | senate: 20 | clock: 21+22 | question: 23 | payoff: 24
// Phrases (timing.py, silence-align cost 3.96, 33 phrases):
//   0.25-1.02 f8-30 "One year ago,"
//   1.43-3.66 f43-110 "Congress voted to force the Epstein files open."
//   4.22-6.10 f127-183 "The vote was 427 to 1."
//   6.70-8.52 f201-256 "So why is Congress voting again?"
//   9.07-11.86 f272-356 "The first law passed in November 2025."
//   12.53-14.96 f376-449 "The Justice Department released millions of pages."
//   15.42-19.16 f463-575 "But the people who pushed the law say millions more are still hidden."
//   19.68-23.04 f590-691 "And the first law had no real punishment if the department simply..."
//   23.54-24.31 f706-729 "did not comply."
//   24.97-26.19 f749-786 "So a second bill was written:"
//   26.55-29.29 f797-879 "the Epstein Files Transparency Act Two."
//   29.99-31.10 f900-933 "It lets survivors,"
//   31.37-32.50 f941-975 "state attorneys general,"
//   32.78-35.45 f983-1063 "and members of Congress sue the Justice Department."
//   35.96-37.09 f1079-1113 "If the files stay hidden,"
//   37.45-38.94 f1123-1168 "a judge can order them released."
//   39.65-44.10 f1190-1323 "It also blocks the department from hiding records behind privileges, like attorney-client claims."
//   44.88-47.24 f1346-1417 "And every redaction needs a written reason."
//   47.87-49.87 f1436-1496 "The bill was forced onto the floor the hard way."
//   50.36-51.68 f1511-1550 "A discharge petition."
//   52.19-53.68 f1566-1610 "218 signatures."
//   54.19-55.42 f1626-1663 "Every Democrat signed."
//   55.91-57.23 f1677-1717 "Four Republicans signed."
//   57.71-60.04 f1731-1801 "The 218th name came on November 11th."
//   60.46-62.76 f1814-1883 "The House returns from its Thanksgiving break today."
//   63.41-66.87 f1902-2006 "The earliest the vote can happen is December 2nd or 3rd."
//   67.61-68.97 f2028-2069 "But even if the House passes it,"
//   69.45-71.53 f2084-2146 "the bill still needs the Senate and a signature."
//   72.23-73.99 f2167-2220 "And Congress ends on January 3rd."
//   74.39-76.14 f2232-2284 "The clock is not on their side."
//   76.90-80.30 f2307-2409 "The question is no longer whether Congress wants the files open."
//   80.98-83.08 f2429-2492 "It is whether the law can force them open..."
//   83.49-84.54 f2505-2536 "before time runs out."
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2543, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 200, light: 'day' },
  { id: 'why-again', a: 201, b: 271, light: 'day' },
  { id: 'first-law', a: 272, b: 375, light: 'day' },
  { id: 'pages-out', a: 376, b: 462, light: 'night' },
  { id: 'still-hidden', a: 463, b: 589, light: 'night' },
  { id: 'no-teeth', a: 590, b: 748, light: 'day' },
  { id: 'second-bill', a: 749, b: 899, light: 'day' },
  { id: 'sue', a: 900, b: 1078, light: 'golden' },
  { id: 'judge', a: 1079, b: 1189, light: 'day' },
  { id: 'privileges', a: 1190, b: 1345, light: 'night' },
  { id: 'redaction', a: 1346, b: 1435, light: 'day' },
  { id: 'forced', a: 1436, b: 1510, light: 'day' },
  { id: 'petition', a: 1511, b: 1565, light: 'day' },
  { id: 'big218', a: 1566, b: 1625, light: 'day' },
  { id: 'democrats', a: 1626, b: 1676, light: 'day' },
  { id: 'four', a: 1677, b: 1730, light: 'day' },
  { id: 'nov11', a: 1731, b: 1813, light: 'day' },
  { id: 'returns', a: 1814, b: 1901, light: 'golden' },
  { id: 'dec23', a: 1902, b: 2027, light: 'golden' },
  { id: 'senate', a: 2028, b: 2166, light: 'golden' },
  { id: 'clock', a: 2167, b: 2306, light: 'night' },
  { id: 'question', a: 2307, b: 2428, light: 'sunset' },
  { id: 'payoff', a: 2429, b: 2542, light: 'sunset' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------- lights (same as #11 Epstein test video) ----------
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
// Cameras copied from the verified #11 Epstein video, re-aimed per shot.
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, -42.3, -5, 4, 2.3, 2.3, -5, 32), K(200, -42.3, -5, 3.8, 2.3, 2.3, -5, 32)],
  'why-again': [K(201, 45, 0.5, 3.4, 1.6, 1.55, 0.5, 28), K(271, 45, 0.5, 3.2, 1.6, 1.55, 0.5, 28)],
  'first-law': [K(272, 44.7, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(375, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  'pages-out': [K(376, 90, -1, 5.2, 1.8, 1.4, -1, 34), K(462, 90, -1, 5, 1.8, 1.4, -1, 34)],
  'still-hidden': [K(463, 90.6, -0.6, 3.2, 2.1, 2.1, -0.6, 28), K(589, 90.6, -0.6, 3, 2.1, 2.1, -0.6, 28)],
  'no-teeth': [K(590, 44.7, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(748, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  'second-bill': [K(749, 44.7, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(899, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  sue: [K(900, 0, 0.65, 7.5, 1.7, 1.3, 0.65, 44), K(1078, 0, 0.65, 7.3, 1.7, 1.3, 0.65, 44)],
  judge: [K(1079, -42.3, -5, 4, 2.3, 2.3, -5, 32), K(1189, -42.3, -5, 3.8, 2.3, 2.3, -5, 32)],
  privileges: [K(1190, 90, -1, 3.6, 2.1, 2.1, -1, 30), K(1345, 90, -1, 3.4, 2.1, 2.1, -1, 30)],
  redaction: [K(1346, 44.7, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(1435, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  forced: [K(1436, -49.85, -5.35, 7, 2.2, 1.5, -5.35, 40), K(1510, -49.85, -5.35, 6.8, 2.2, 1.5, -5.35, 40)],
  big218: [K(1566, -45, -3, 3.2, 2.1, 2.1, -3, 30), K(1625, -45, -3, 3, 2.1, 2.1, -3, 30)],
  democrats: [K(1626, -45.05, -0.6, 5.6, 1.7, 1.3, -0.6, 38), K(1676, -45.05, -0.6, 5.4, 1.7, 1.3, -0.6, 38)],
  four: [K(1677, -44.6, 0.85, 6, 1.7, 1.3, 0.85, 40), K(1730, -44.6, 0.85, 5.8, 1.7, 1.3, 0.85, 40)],
  nov11: [K(1731, 44.7, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(1813, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  returns: [K(1814, 0, -2.5, 3.6, 2.1, 2.1, -2.5, 30), K(1901, 0, -2.5, 3.4, 2.1, 2.1, -2.5, 30)],
  dec23: [K(1902, 0, -2.5, 3.6, 2.1, 2.1, -2.5, 30), K(2027, 0, -2.5, 3.4, 2.1, 2.1, -2.5, 30)],
  senate: [K(2028, -90, 0.5, 9, 2.4, 2, -3, 44), K(2166, -90, 0.5, 8.6, 2.4, 2, -3, 44)],
  clock: [K(2167, -90, -5.3, 6.4, 3.4, 3.4, -5.3, 30), K(2306, -90, -5.3, 6.2, 3.4, 3.4, -5.3, 30)],
  question: [K(2307, 0, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(2428, 0, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  payoff: [K(2429, 0, 0.5, 11, 2.4, 4, -10, 46), K(2542, 0, 0.5, 10.4, 2.4, 4, -10, 46)],
  petition: [
    { f: 1511, pos: [43.2, 2.2, 1.5], look: [44.7, 1.9, -1.3], fov: 32 },
    { f: 1565, pos: [43.4, 2.2, 1.3], look: [44.7, 1.9, -1.3], fov: 32 },
  ],
};
// NOTE: camFromKeys interpolates between the two keys by frame — the f values
// above are placeholders (0); the fill step sets them to each shot's a/b.
const KICKS = [{ f: 2307, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'question' ? KICKS : [] });
  // white flashes for the place jumps (set changes only) — TODO: fill from shot a-frames
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(201), flash(376), flash(590), flash(900), flash(1079), flash(1190), flash(1346), flash(1436), flash(1511), flash(1566), flash(1731), flash(1814), flash(2028), flash(2307));
  const CAP = ['sue', 'returns', 'dec23', 'question', 'payoff'];
  const OFF = ['why-again', 'first-law', 'no-teeth', 'second-bill', 'redaction', 'petition', 'nov11'];
  const CHA = ['hook', 'judge', 'forced', 'big218', 'democrats', 'four'];
  const ARC = ['pages-out', 'still-hidden', 'privileges'];
  const SEN = ['senate', 'clock'];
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
  const WS = ['forced', 'senate', 'payoff', 'sue'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// penK: 0..1 pen sweeping the paper (petition shot). doorK: 0..1 chamber doors opening (forced shot).
// pagesK: 0..1 pages rising (pages-out shot). clockK: 0..1 clock hands turning (clock shot).
export const worldAt = (f) => {
  const S = shotAt(f);
  let penK = 0, doorK = 0, pagesK = 0, clockK = 0;
  if (S.id === 'petition') penK = smooth(ramp(f, S.a, S.b));
  if (S.id === 'forced') doorK = smooth(ramp(f, S.a, S.b));
  if (S.id === 'pages-out') pagesK = smooth(ramp(f, S.a, S.b));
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
    case 'hook': break; // prop only: 427-1 tally board
    case 'why-again': {
      clerk({ expr: 'squint', R: 'up', L: 'hang', look: 0.4 });
      break;
    }
    case 'first-law': break; // prop only: first-law FX card
    case 'pages-out': {
      staffer({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [90, 0, 0.5]);
      break;
    }
    case 'still-hidden': break; // prop only: redacted stack CU
    case 'no-teeth': break; // prop only: NO TEETH FX card
    case 'second-bill': break; // prop only: bill FX card
    case 'sue': {
      // Group shifted +0.2 and camera widened (d 7.5, fov 44): citizen2's card was half-cropped at d 6.5.
      reporter({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [0.9, 0, 0.5]);
      citizen({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-0.3, 0, 0.8]);
      citizen2({ expr: 'smile', R: 'hang', L: 'hang', look: 0.4 }, [-1.0, 0, 1.0]);
      break;
    }
    case 'judge': break; // prop only: judge FX card (lawmaker stood inside the speaker desk and was invisible)
    case 'privileges': break; // prop only: redacted file CU
    case 'redaction': break; // prop only: redaction FX card
    case 'forced': break; // prop only: chamber doors opening
    case 'petition': break; // prop only: petition FX (pen sweeps the paper)
    case 'big218': break; // prop only: giant 218 FX
    case 'democrats': {
      // Centre aisle: local x -0.5 / +0.3 — desks at local x ±1.5 hide figures standing behind them.
      lawmaker({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-44.7, 0, -0.5]);
      citizen({ expr: 'smile', R: 'up', L: 'hang', look: 0.4 }, [-45.5, 0, -0.5]);
      break;
    }
    case 'four': {
      // 3 visible figures — the 4th (staffer at local x 1.4) stood inside a desk and read as a floating head.
      lawmaker2({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 }, [-45.6, 0, 0.5]);
      citizen({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-44.9, 0, 0.8]);
      citizen2({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-44.2, 0, 1.0]);
      break;
    }
    case 'nov11': break; // prop only: NOV 11 calendar FX
    case 'returns': break; // prop only: NOV 30 calendar FX
    case 'dec23': break; // prop only: DEC 2-3 calendar FX
    case 'senate': {
      lawmaker({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-90, 0, 0.5]);
      lawmaker2({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-88.5, 0, 0.8]);
      break;
    }
    case 'clock': break; // prop only: the wall clock
    case 'question': {
      reporter({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [0.7, 0, 0.5]);
      citizen({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-0.5, 0, 0.8]);
      break;
    }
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
    out.push(FX('tally', (p) => T.fxTally(p), [-42.3, 1.30, -5.0], 0.9));
  }
  if (S.id === 'first-law') {
    out.push(FX('firstlaw', (p) => T.fxCard(p, "THE FIRST LAW", "NOVEMBER 2025"), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'no-teeth') {
    out.push(FX('noteeth', (p) => T.fxCard(p, "NO TEETH", "NO PUNISHMENT IF THEY DON'T COMPLY"), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'second-bill') {
    out.push(FX('bill', (p) => T.fxBill(p), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'judge') {
    out.push(FX('judge', (p) => T.fxCard(p, "A JUDGE CAN ORDER", "THE FILES RELEASED"), [-42.3, 1.30, -5.0], 0.9));
  }
  if (S.id === 'privileges') {
    out.push(FX('redacted', (p) => T.fxRedacted(p), [90, 1.30, -1.0], 0.7));
  }
  if (S.id === 'still-hidden') {
    out.push(FX('redacted', (p) => T.fxRedacted(p), [90.6, 1.30, -0.6], 0.7));
  }
  if (S.id === 'redaction') {
    out.push(FX('redact', (p) => T.fxCard(p, "EVERY REDACTION", "NEEDS A WRITTEN REASON"), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'petition') {
    out.push(FX('petition', (p) => T.fxPetition(p), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'big218') {
    out.push(FX('big218', (p) => T.fxBig218(p), [-45, 1.30, -3.0], 0.7));
  }
  if (S.id === 'nov11') {
    out.push(FX('cal-nov11', (p) => T.fxCalendar(p, "11", "NOVEMBER"), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'returns') {
    out.push(FX('cal-nov30', (p) => T.fxCalendar(p, "30", "NOVEMBER"), [0, 1.30, -2.5], 0.7));
  }
  if (S.id === 'dec23') {
    out.push(FX('cal-dec23', (p) => T.fxCalendar(p, "2-3", "DECEMBER"), [0, 1.30, -2.5], 0.7));
  }
  if (S.id === 'pages-out') {
    const t = q((f - S.a) / 60, 2);
    out.push(FX('pages' + t, (p) => T.fxPages(p, t), [90, 1.0, -1.5], 1.2));
  }
  return out;
};

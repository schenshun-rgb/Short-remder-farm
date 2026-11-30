// Shot plan for "From America's Enemy to America's Military Partner in 10 Months" — video #20.
// Narration: Chatterbox Brian clone, 180 words, 27 sentences, TOTAL = TBD (round(duration x 30)).
// Script TRIMMED 2026-11-30 ~13:25 WIB: the first 231-word script rendered at 2.19 wps
// (chunks 1-6), projecting ~109 s — over the 90 s cap. The July-assessment beat was cut
// (sentences "And the drugs kept flowing." + "A July assessment found the strikes had not
// cut the supply."); the full script is kept at script-full.txt. Expected ~85 s.
// Timing: work/phrases.json (timing.py, silence-align) — SHOTS a/b filled from it (see work/PLAN.md).
// Sentence -> shot map (0-indexed sentences):
//   hook: 0+1 | seizure: 2 | takeover: 3 | threat: 4 | flip: 5 | boats: 6 | pentagon: 7
//   killed: 8 | evidence: 9 | oct30: 10 | apure: 11 | intel: 12+13 | denied: 14
//   bigger: 15 | sofa: 16 | bases: 17+18 | landing: 19 | signing: 20 | partner-quote: 21+22
//   ten-months: 23+24 | war-not-over: 25 | vote: 26
// (27 sentences: the two "..." pauses split sentences 17/18 and 21/22 — same split as clone-narrate.)
// Sets: CAPITOL (0,0,0) | OFFICE painted (45,0,0) | OFFICE-3D (45,0,0) | CHAMBER (-45,0,0)
//   | ARCHIVE (90,0,0) | SENATE (-90,0,0). 3D shots: pentagon, intel, sofa, partner-quote.
// Cameras copied from #19's verified coordinates (same set positions). Chamber actors
// stay in the centre aisle (local x -0.75..+0.75) — desks at local +/-1.5 hide figures.
// CAMS keys use RELATIVE f (0 = shot start, 1 = shot end); camAt() scales to [a, b].
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2267, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 189, light: 'day', set: 'cap' },
  { id: 'seizure', a: 190, b: 353, light: 'night', set: 'cap' },
  { id: 'takeover', a: 354, b: 423, light: 'day', set: 'off' },
  { id: 'threat', a: 424, b: 510, light: 'night', set: 'off' },
  { id: 'flip', a: 511, b: 565, light: 'golden', set: 'cha' },
  { id: 'boats', a: 566, b: 669, light: 'day', set: 'cap' },
  { id: 'pentagon', a: 670, b: 749, light: 'day', set: 'off3d', set3d: true },
  { id: 'killed', a: 750, b: 863, light: 'night', set: 'arc' },
  { id: 'evidence', a: 864, b: 920, light: 'night', set: 'arc' },
  { id: 'oct30', a: 921, b: 976, light: 'day', set: 'cha' },
  { id: 'apure', a: 977, b: 1093, light: 'golden', set: 'cha' },
  { id: 'intel', a: 1094, b: 1283, light: 'day', set: 'off3d', set3d: true },
  { id: 'denied', a: 1284, b: 1339, light: 'night', set: 'off' },
  { id: 'bigger', a: 1340, b: 1432, light: 'golden', set: 'cap' },
  { id: 'sofa', a: 1433, b: 1566, light: 'day', set: 'off3d', set3d: true },
  { id: 'bases', a: 1567, b: 1691, light: 'night', set: 'cha' },
  { id: 'landing', a: 1692, b: 1826, light: 'golden', set: 'cap' },
  { id: 'signing', a: 1827, b: 1925, light: 'day', set: 'off' },
  { id: 'partner-quote', a: 1926, b: 2026, light: 'sunset', set: 'off3d', set3d: true },
  { id: 'ten-months', a: 2027, b: 2146, light: 'sunset', set: 'sen' },
  { id: 'war-not-over', a: 2147, b: 2211, light: 'night', set: 'cha' },
  { id: 'vote', a: 2212, b: 2266, light: 'sunset', set: 'cap' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------- lights (same as #19) ----------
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
  if (S.id === 'hook' || S.id === 'vote' || S.id === 'landing') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// f is RELATIVE here (0 = shot start, 1 = shot end); camAt() scales to [a, b].
// Sets: CAPITOL (0,0,0) | OFFICE (45,0,0) painted + 3D | CHAMBER (-45,0,0) | ARCHIVE (90,0,0) | SENATE (-90,0,0).
// MS ~4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.8 m @ fov 30 (face 80%+), WS ~8.8-13 m @ fov 42-46.
// 3D-office two-person framing (smoke test): pos z 10.4, look z 2.4, fov 34.
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, 0, 0.5, 3.6, 2.1, 2.1, 0.5, 30), K(1, 0, 0.5, 3.4, 2.1, 2.1, 0.5, 30)],
  seizure: [K(0, 0, -2.5, 5.6, 1.7, 1.3, -2.5, 38), K(1, 0, -2.5, 5.4, 1.7, 1.3, -2.5, 38)],
  takeover: [K(0, 45, 0.5, 3.4, 1.6, 1.55, 0.5, 28), K(1, 45, 0.5, 3.2, 1.6, 1.55, 0.5, 28)],
  threat: [K(0, 44.7, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(1, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  // 3/4 angle on the double doors (local x -4.85, back wall z -5.35): the swing reads
  // in profile; slight push-in over the shot. (Straight-on K() hid the swing.)
  flip: [
    { f: 0, pos: [-45.5, 2.1, 1.5], look: [-49.85, 1.4, -5.35], fov: 40 },
    { f: 1, pos: [-45.7, 2.1, 1.2], look: [-49.85, 1.4, -5.35], fov: 40 },
  ],
  boats: [K(0, 0, 0.5, 3.6, 2.1, 2.1, 0.5, 30), K(1, 0, 0.5, 3.4, 2.1, 2.1, 0.5, 30)],
  pentagon: [K(0, 45, 2.4, 8.0, 1.5, 1.3, 2.4, 34), K(1, 45, 2.4, 7.7, 1.45, 1.3, 2.4, 33.5)],
  killed: [K(0, 90, -1, 3.6, 2.1, 2.1, -1, 30), K(1, 90, -1, 3.4, 2.1, 2.1, -1, 30)],
  // cx MUST match the FX x (90) — 90.6 put the redacted page half off-frame (stills check).
  evidence: [K(0, 90, -0.6, 3.2, 2.1, 2.1, -0.6, 28), K(1, 90, -0.6, 3.0, 2.1, 2.1, -0.6, 28)],
  oct30: [K(0, -45, -3, 3.2, 2.1, 2.1, -3, 30), K(1, -45, -3, 3.0, 2.1, 2.1, -3, 30)],
  apure: [K(0, -45, -3, 3.2, 2.1, 2.1, -3, 30), K(1, -45, -3, 3.0, 2.1, 2.1, -3, 30)],
  intel: [K(0, 45, 2.4, 8.0, 1.5, 1.3, 2.4, 34), K(1, 45, 2.4, 7.7, 1.45, 1.3, 2.4, 33.5)],
  denied: [K(0, 44.7, -1.3, 3.6, 2.1, 2.1, -1.3, 30), K(1, 44.7, -1.3, 3.4, 2.1, 2.1, -1.3, 30)],
  bigger: [K(0, 0, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1, 0, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  sofa: [K(0, 45, 2.4, 8.0, 1.5, 1.3, 2.4, 34), K(1, 45, 2.4, 7.7, 1.45, 1.3, 2.4, 33.5)],
  bases: [K(0, -45, -3, 3.2, 2.1, 2.1, -3, 30), K(1, -45, -3, 3.0, 2.1, 2.1, -3, 30)],
  landing: [K(0, 0, 0.5, 11, 2.4, 4, -10, 46), K(1, 0, 0.5, 10.4, 2.4, 4, -10, 46)],
  signing: [
    { f: 0, pos: [43.2, 2.2, 1.5], look: [44.7, 1.9, -1.3], fov: 32 },
    { f: 1, pos: [43.4, 2.2, 1.3], look: [44.7, 1.9, -1.3], fov: 32 },
  ],
  'partner-quote': [K(0, 45, 2.4, 3.8, 1.6, 1.3, 2.4, 30), K(1, 45, 2.4, 3.6, 1.6, 1.3, 2.4, 30)],
  'ten-months': [K(0, -90, 0.5, 9, 2.4, 2, -3, 44), K(1, -90, 0.5, 8.6, 2.4, 2, -3, 44)],
  'war-not-over': [K(0, -45.05, -0.6, 5.6, 1.7, 1.3, -0.6, 38), K(1, -45.05, -0.6, 5.4, 1.7, 1.3, -0.6, 38)],
  vote: [K(0, 0, 0.5, 11, 2.4, 4, -10, 46), K(1, 0, 0.5, 10.4, 2.4, 4, -10, 46)],
};
export const camAt = (f) => {
  const S = shotAt(f);
  const keys = CAMS[S.id].map((k) => ({ ...k, f: S.a + k.f * (S.b - S.a) }));
  const c = camFromKeys(keys, f, { kicks: S.id === 'partner-quote' ? [{ f: S.a, a: 0.05 }] : [] });
  // white flashes for the place jumps (set changes only, computed from SHOTS)
  let fl = 0;
  for (let i = 1; i < SHOTS.length; i++) {
    if (SHOTS[i].set !== SHOTS[i - 1].set) {
      const a = SHOTS[i].a;
      if (f >= a && f < a + 6) fl = Math.max(fl, (1 - (f - a) / 6) * 0.85);
    }
  }
  c.flash = fl;
  const SH = { cap: [0, 1.5, 0], off: [45, 1.5, 0], off3d: [45, 1.5, 0], cha: [-45, 1.5, 0], arc: [90, 1.5, 0], sen: [-90, 1.5, 0] };
  c.shadowAt = SH[S.set];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['flip', 'ten-months', 'vote', 'landing'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// penK: 0..1 pen sweeping the paper (signing shot, painted office prop). doorK: 0..1 chamber doors opening (flip shot).
export const worldAt = (f) => {
  const S = shotAt(f);
  let penK = 0, doorK = 0;
  if (S.id === 'signing') penK = smooth(ramp(f, S.a, S.b));
  if (S.id === 'flip') doorK = smooth(ramp(f, S.a, S.b));
  return { id: S.id, set3d: !!S.set3d, penK, doorK, pagesK: 0, clockK: 0 };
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
  switch (S.id) {
    case 'hook': break; // prop only: ENEMY -> PARTNER flip card
    case 'seizure': break; // prop only: JANUARY 3 card
    case 'takeover': {
      clerk({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 });
      break;
    }
    case 'threat': break; // prop only: narco-terrorist label card
    case 'flip': break; // prop only: chamber doors opening
    case 'boats': break; // prop only: boat scene card
    case 'pentagon': {
      // 3D office, two-person framing (smoke test): actors at z 2.4, x 44.45 / 45.55.
      lawmaker({ expr: 'stern', R: 'point', L: 'hang', look: 0.4 }, [44.45, 0, 2.4]);
      clerk({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.4 }, [45.55, 0, 2.6]);
      break;
    }
    case 'killed': break; // prop only: 240+ card
    case 'evidence': break; // prop only: redacted page
    case 'oct30': break; // prop only: 30 OCTOBER calendar
    case 'apure': break; // prop only: 23 DEAD card
    case 'intel': {
      clerk({ expr: 'squint', R: 'up', L: 'hang', look: 0.4 }, [44.45, 0, 2.4]);
      reporter({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [45.55, 0, 2.6]);
      break;
    }
    case 'denied': break; // prop only: NEITHER GOVERNMENT card
    case 'signing': break; // prop only: petition prop + pen sweep + deal card
    case 'bigger': {
      reporter({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [0.7, 0, 0.5]);
      citizen({ expr: 'smile', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [-0.5, 0, 0.8]);
      break;
    }
    case 'sofa': {
      lawmaker({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 }, [44.45, 0, 2.4]);
      lawmaker2({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [45.55, 0, 2.6]);
      break;
    }
    case 'bases': break; // prop only: WAY, WAY DOWN THE ROAD card
    case 'landing': break; // prop only: wide capitol exterior
    case 'partner-quote': {
      lawmaker({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [45, 0, 2.4]);
      break;
    }
    case 'ten-months': {
      lawmaker({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-90, 0, 0.5]);
      lawmaker2({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-88.5, 0, 0.8]);
      break;
    }
    case 'war-not-over': {
      // Centre aisle: local x -0.5 / +0.3 — desks at local x +/-1.5 hide figures standing behind them.
      reporter({ expr: 'stern', R: 'hang', L: 'hang', look: 0.4 }, [-44.7, 0, -0.5]);
      citizen({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-45.5, 0, -0.5]);
      break;
    }
    case 'vote': {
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
    out.push(FX('flip', (p) => T.fxFlip(p), [0, 1.30, 0.5], 0.9));
  }
  if (S.id === 'seizure') {
    out.push(FX('seizure', (p) => T.fxCard(p, "JANUARY 3, 2026", "THE PRESIDENT SEIZED", "#a32e2e"), [0, 1.30, -2.5], 0.7));
  }
  if (S.id === 'threat') {
    out.push(FX('threat', (p) => T.fxCard(p, "WASHINGTON'S LABEL", "NARCO-TERRORIST THREAT", "#a32e2e"), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'boats') {
    out.push(FX('boat', (p) => T.fxBoat(p), [0, 1.30, 0.5], 0.9));
  }
  if (S.id === 'killed') {
    out.push(FX('big240', (p) => T.fxBig(p, "240+", "PEOPLE KILLED", "AT SEA SINCE SEPT 2025"), [90, 1.30, -1.0], 0.7));
  }
  if (S.id === 'evidence') {
    out.push(FX('redacted', (p) => T.fxRedacted(p), [90, 1.30, -1.0], 0.7));
  }
  if (S.id === 'oct30') {
    out.push(FX('cal-oct30', (p) => T.fxCalendar(p, "30", "OCTOBER"), [-45, 1.30, -3.0], 0.7));
  }
  if (S.id === 'apure') {
    out.push(FX('big23', (p) => T.fxBig(p, "23", "DEAD IN APURE", "COUNTED BY A RIGHTS GROUP"), [-45, 1.30, -3.0], 0.7));
  }
  if (S.id === 'denied') {
    out.push(FX('denied', (p) => T.fxCard(p, "NEITHER GOVERNMENT", "HAS ADMITTED IT"), [44.7, 1.30, -1.3], 0.7));
  }
  if (S.id === 'bases') {
    out.push(FX('bases', (p) => T.fxCard(p, "BASES ARE", "WAY, WAY DOWN THE ROAD"), [-45, 1.30, -3.0], 0.7));
  }
  if (S.id === 'signing') {
    out.push(FX('deal', (p) => T.fxDeal(p), [44.7, 1.30, -1.3], 0.7));
  }
  return out;
};

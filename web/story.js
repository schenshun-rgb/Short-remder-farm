// #23 — "The War America Is Already Fighting (That Nobody Talks About)"
// Narration DONE: voice.mp3 82.72s, 24/24 sentences, English. TOTAL = round(82.72*30) = 2482.
// ASR check 2026-12-01: 222 expected / 220 heard, ratio 0.982 — 5 flags, all
// spelling/homophone/Whisper-number artefacts (kilometres/kilometers, strait/straight,
// '1,700' read as 'seventeen hundred', '$93' for '93 dollars'). No re-narration.
// Sets: GAS (0,0,0) painted gas station, day | STRAIT (-45,0,0) painted map room |
//       SEA (-90,0,0) painted night sea + warships | BASE (45,0,0) painted Bahrain base, dusk.
// Cast: generic figures ONLY — no real living person is depicted as a character.
// Motion: charmotion §4.5a (speak + chained gestures, never-stops) + camera moves §4.5b.
// Lemo A1–A13 landed in the canonical kit (flash cap 0.6, caption pop-in, asr_check).
// REBUILD 2026-12-01 ~21:00 (SHOW, DON'T WRITE): text cards replaced by object visuals
// (5 barrels/1 gold, wallet insert, missile rows, ship convoys, calendar APR, diegetic $93
// pump display, map CU for iran-b, two-shot for comment). TOTAL and shot ranges UNCHANGED.
import { charActor, MOTION_ON } from './charmotion.js';
import { shotCam, idle, blinkAt } from './motion.js';

export const FPS = 30, TOTAL = 2482, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 113, light: 'gasday', set: 'gas',
    motion: {
              you: [{ type: 'speak', at: 0.096, dur: 0.901, words: [[0.361, 0.574], [0.574, 0.786], [0.786, 0.998], [0.998, 1.21], [1.21, 1.422], [1.422, 1.846], [1.846, 2.058], [2.058, 2.27], [2.27, 2.482], [2.482, 2.694], [2.694, 2.907], [2.907, 3.331], [3.331, 3.755]] }, { type: 'look', at: 0.119, dur: 0.212, to: 0.6 }, { type: 'point', at: 0.239, dur: 0.398, arm: "R", look: 0.6 }, { type: 'nod', at: 0.584, dur: 0.159, n: 2 }, { type: 'turn', at: 0.796, dur: 0.159, to: -0.3 }]
            },
    move: { type: 'push', amount: 0.4 }  },
  { id: 'nowar', a: 114, b: 179, light: 'gasday', set: 'gas',
    motion: {
              you: [{ type: 'speak', at: 0.27, dur: 0.734, words: [[0.585, 1.116], [1.116, 1.646], [1.646, 1.823], [1.823, 2.0], [2.0, 2.176]] }, { type: 'shake', at: 0.277, dur: 0.369 }, { type: 'look', at: 0.554, dur: 0.323, to: -0.4 }]
            },
    move: { type: 'pull', amount: 0.3 }  },
  { id: 'ninemonths', a: 180, b: 234, light: 'straitmap', set: 'strait',
    motion: {
              analyst: [{ type: 'speak', at: 0.396, dur: 0.598, words: [[0.712, 0.927], [0.927, 1.143], [1.143, 1.358], [1.358, 1.789]] }, { type: 'turn', at: 0.167, dur: 0.389, to: 0.5 }, { type: 'point', at: 0.389, dur: 0.5, arm: "R", look: 0.5 }]
            },
    move: { type: 'zoom', dfov: -3 }  },
  { id: 'jets-a', a: 235, b: 286, light: 'seanight', set: 'sea',
    move: { type: 'tilt', dy: 0.4 }  },
  { id: 'jets-b', a: 287, b: 352, light: 'seanight', set: 'sea',
    move: { type: 'push', amount: 0.5 }  },
  { id: 'neverended', a: 353, b: 413, light: 'seanight', set: 'sea',
    move: { type: 'push', amount: 0.4 }  },
  { id: 'april', a: 414, b: 465, light: 'straitmap', set: 'strait',
    move: { type: 'push', amount: 0.3 }  },
  { id: 'wardidnot', a: 466, b: 527, light: 'straitmap', set: 'strait',
    motion: {
              analyst: [{ type: 'speak', at: 0.286, dur: 0.714, words: [[0.581, 0.944], [0.944, 1.307], [1.307, 1.67], [1.67, 2.033]] }, { type: 'shake', at: 0.246, dur: 0.344 }, { type: 'look', at: 0.492, dur: 0.344, to: 0.3 }]
            },
    move: { type: 'push', amount: 0.4 }  },
  { id: 'strait-a', a: 528, b: 581, light: 'straitmap', set: 'strait',
    move: { type: 'push', amount: 0.3 }  },
  { id: 'strait-b', a: 582, b: 645, light: 'straitmap', set: 'strait',
    move: { type: 'push', amount: 0.5 }  },
  { id: 'oneinfive', a: 646, b: 748, light: 'seanight', set: 'sea',
    move: { type: 'push', amount: 0.4 }  },
  { id: 'oritdid', a: 749, b: 779, light: 'seanight', set: 'sea' },
  { id: 'november', a: 780, b: 819, light: 'straitmap', set: 'strait',
    move: { type: 'push', amount: 0.3 }  },
  { id: 'ships226', a: 820, b: 863, light: 'seanight', set: 'sea',
    move: { type: 'push', amount: 0.4 }  },
  { id: 'twoweeks', a: 864, b: 901, light: 'seanight', set: 'sea' },
  { id: 'only125', a: 902, b: 939, light: 'seanight', set: 'sea',
    move: { type: 'push', amount: 0.4 }  },
  { id: 'blockade-a', a: 940, b: 1022, light: 'seanight', set: 'sea',
    move: { type: 'pan', dx: 0.8 }  },
  { id: 'blockade-b', a: 1023, b: 1090, light: 'seanight', set: 'sea',
    move: { type: 'push', amount: 0.5 }  },
  { id: 'turned147', a: 1091, b: 1159, light: 'seanight', set: 'sea',
    move: { type: 'push', amount: 0.4 }  },
  { id: 'disabled5', a: 1160, b: 1223, light: 'seanight', set: 'sea',
    move: { type: 'orbit', deg: 10 }  },
  { id: 'nooil', a: 1224, b: 1301, light: 'seanight', set: 'sea',
    move: { type: 'pull', amount: 0.5 }  },
  { id: 'bahrain-a', a: 1302, b: 1366, light: 'basedusk', set: 'base',
    move: { type: 'push', amount: 0.5 }  },
  { id: 'bahrain-b', a: 1367, b: 1424, light: 'basedusk', set: 'base',
    motion: {
              sailor: [{ type: 'speak', at: -0.003, dur: 1.007, words: [[-0.006, 0.185], [0.185, 0.951], [0.951, 1.334], [1.334, 1.525], [1.525, 1.908]] }, { type: 'look', at: 0.105, dur: 0.316, to: 0.6 }, { type: 'surprise', at: 0.368, dur: 0.368 }]
            },
    move: { type: 'tilt', dy: 0.4 }  },
  { id: 'threetimes', a: 1425, b: 1486, light: 'basedusk', set: 'base',
    move: { type: 'push', amount: 0.4 }  },
  { id: 'missiles1700', a: 1487, b: 1578, light: 'straitmap', set: 'strait',
    move: { type: 'push', amount: 0.5 }  },
  { id: 'intel', a: 1579, b: 1623, light: 'straitmap', set: 'strait',
    move: { type: 'push', amount: 0.3 }  },
  { id: 'fiftymonth', a: 1624, b: 1690, light: 'straitmap', set: 'strait',
    move: { type: 'push', amount: 0.4 }  },
  { id: 'winning', a: 1691, b: 1750, light: 'gasday', set: 'gas',
    motion: {
              you: [{ type: 'speak', at: 0.292, dur: 0.707, words: [[0.575, 0.853], [0.853, 1.131], [1.131, 1.409], [1.409, 1.965]] }, { type: 'look', at: 0.102, dur: 0.305, to: 0 }, { type: 'nod', at: 0.458, dur: 0.254, n: 2 }]
            },
    move: { type: 'zoom', dfov: -4 }  },
  { id: 'president-a', a: 1751, b: 1829, light: 'seanight', set: 'sea',
    move: { type: 'pan', dx: 0.6 }  },
  { id: 'president-b', a: 1830, b: 1894, light: 'seanight', set: 'sea',
    move: { type: 'push', amount: 0.4 }  },
  { id: 'iran-a', a: 1895, b: 1949, light: 'straitmap', set: 'strait',
    motion: {
              analyst: [{ type: 'speak', at: 0.364, dur: 0.662, words: [[0.655, 1.132], [1.132, 1.37], [1.37, 1.608], [1.608, 1.846]] }, { type: 'look', at: 0.111, dur: 0.333, to: -0.5 }, { type: 'point', at: 0.278, dur: 0.611, arm: "L", look: -0.5 }]
            },
    move: { type: 'pan', dx: 0.6 }  },
  { id: 'iran-b', a: 1950, b: 2015, light: 'straitmap', set: 'strait',
    move: { type: 'push', amount: 0.4 }  },
  { id: 'oil93', a: 2016, b: 2095, light: 'gasday', set: 'gas',
    move: { type: 'push', amount: 0.3 }  },
  { id: 'twist', a: 2096, b: 2140, light: 'gasday', set: 'gas',
    motion: {
              you: [{ type: 'speak', at: 0.265, dur: 0.73, words: [[0.389, 0.657], [0.657, 0.924], [0.924, 1.192], [1.192, 1.46]] }, { type: 'lean', at: 0.205, dur: 0.409, amt: 0.15 }, { type: 'look', at: 0.545, dur: 0.273, to: 0 }]
            },
    move: { type: 'push', amount: 0.6 }  },
  { id: 'missilesno', a: 2141, b: 2228, light: 'seanight', set: 'sea',
    move: { type: 'orbit', deg: 10 }  },
  { id: 'wallet', a: 2229, b: 2278, light: 'gasday', set: 'gas',
    move: { type: 'push', amount: 0.6 }  },
  { id: 'tonight', a: 2279, b: 2337, light: 'gasday', set: 'gas',
    motion: {
              you: [{ type: 'speak', at: 0.231, dur: 0.766, words: [[0.446, 0.939], [0.939, 1.186], [1.186, 1.433], [1.433, 1.679], [1.679, 1.926]] }, { type: 'look', at: 0.103, dur: 0.31, to: 0.6 }, { type: 'point', at: 0.31, dur: 0.517, arm: "R", look: 0.6 }],
              civB: [{ type: 'look', at: 0.155, dur: 0.362, to: -0.5 }, { type: 'nod', at: 0.517, dur: 0.259, n: 1 }]
            },
    move: { type: 'push', amount: 0.5 }  },
  { id: 'comment', a: 2338, b: 2391, light: 'gasday', set: 'gas',
    motion: {
              you: [{ type: 'speak', at: 0.076, dur: 0.918, words: [[0.135, 0.297], [0.297, 0.622], [0.622, 0.784], [0.784, 1.108], [1.108, 1.27], [1.27, 1.432], [1.432, 1.757]] }, { type: 'look', at: 0.113, dur: 0.34, to: 0.6 }, { type: 'point', at: 0.34, dur: 0.566, arm: "R", look: 0.6 }],
              civB: [{ type: 'look', at: 0.17, dur: 0.396, to: -0.5 }, { type: 'nod', at: 0.566, dur: 0.283, n: 1 }]
            },
    move: { type: 'zoom', dfov: -3 }  },
  { id: 'paysmost', a: 2392, b: 2481, light: 'gasday', set: 'gas',
    motion: {
              you: [{ type: 'speak', at: 0.197, dur: 0.691, words: [[0.584, 0.742], [0.742, 0.899], [0.899, 1.057], [1.057, 1.215], [1.215, 1.372], [1.372, 1.53], [1.53, 1.688], [1.688, 2.161], [2.161, 2.318], [2.318, 2.634]] }, { type: 'look', at: 0.067, dur: 0.236, to: 0 }, { type: 'nod', at: 0.371, dur: 0.202, n: 2 }]
            },
    move: { type: 'push', amount: 0.6 }  },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
// gasday: warm morning. straitmap: moody teal map room. seanight: dark sea. basedusk: golden dusk.
export const LIGHTS = {
  gasday: { az: 140, el: 50, sky: '#a8c8e8', ground: '#6a6a5a', hemi: 1.2, sun: '#fff1dc', sunI: 2.6, fog: '#c8d0d8', fogNear: 40, fogFar: 220,
    skyTop: '#5a8ac8', skyHor: '#cfe0f0', sunDisc: '#fff8e0', sunSize: 0.008, sat: 1.0, contrast: 1.07, lift: '#06060c', warm: '#ffe8c0', cool: '#dfe8ff',
    waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 16 },
  straitmap: { az: 200, el: 30, sky: '#7a6a8a', ground: '#4a4a5a', hemi: 1.5, sun: '#cfe0ff', sunI: 2.2, fog: '#1e2830', fogNear: 40, fogFar: 200,
    skyTop: '#1e2830', skyHor: '#2a3540', sat: 1.0, contrast: 1.08,
    waterDeep: '#0e1a2a', waterShal: '#1e3a5a', glint: '#9fb4ff', vig: 0.26, shadowExt: 14 },
  seanight: { az: 30, el: 50, sky: '#4a5a8a', ground: '#2a2a3a', hemi: 1.1, sun: '#9fb4ff', sunI: 1.6, fog: '#0e1424', fogNear: 50, fogFar: 400,
    skyTop: '#05070f', skyHor: '#1a2340', sunDisc: '#dfe8ff', sunSize: 0.005, sat: 1.0, contrast: 1.06, lift: '#05050a', warm: '#ffe0b0', cool: '#dfe8ff',
    waterDeep: '#0a1420', waterShal: '#16324a', glint: '#8fa8ff', vig: 0.28, shadowExt: 14 },
  basedusk: { az: 250, el: 28, sky: '#8a6a8a', ground: '#4a3a3a', hemi: 1.6, sun: '#ffb46c', sunI: 2.8, fog: '#2a1a2a', fogNear: 40, fogFar: 220,
    skyTop: '#2a1a3a', skyHor: '#ff9a4a', sunDisc: '#ffb46c', sunSize: 0.015, sat: 1.0, contrast: 1.07, lift: '#06060c', warm: '#ffd9a0', cool: '#ffe8d0',
    waterDeep: '#0e1a2a', waterShal: '#1e3a5a', glint: '#ffb46c', vig: 0.26, shadowExt: 14 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// Static base framing per shot; shotCam applies S.move on top.
// MS ~4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.8 m @ fov 30, WS ~8.8-13 m @ fov 42-46.
// Two-person 9:16 shots need ~8 m at fov 34.
const CAMS = {
  'hook': { pos: [0, 1.5, 4.4], look: [0.3, 1.45, 0.5], fov: 30 },
  'nowar': { pos: [0, 1.5, 4.4], look: [0.3, 1.45, 0.5], fov: 30 },
  'ninemonths': { pos: [-45.5, 1.6, 5.8], look: [-45.5, 1.5, -0.5], fov: 36 },
  'jets-a': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'jets-b': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'neverended': { pos: [-90, 3.4, 6.0], look: [-90, 0.8, -14], fov: 36 },
  'april': { pos: [-45, 1.9, 3.0], look: [-45, 1.9, -1], fov: 32 },
  'wardidnot': { pos: [-45.5, 1.6, 5.8], look: [-45.5, 1.5, -0.5], fov: 36 },
  'strait-a': { pos: [-46.0, 1.9, 2.0], look: [-46.0, 1.9, -3.8], fov: 32 },
  'strait-b': { pos: [-45, 1.9, 3.0], look: [-45, 1.9, -1], fov: 32 },
  'oneinfive': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'oritdid': { pos: [-90, 3.4, 6.0], look: [-90, 0.8, -14], fov: 36 },
  'november': { pos: [-45, 1.9, 3.0], look: [-45, 1.9, -1], fov: 32 },
  'ships226': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'twoweeks': { pos: [-90, 3.4, 6.0], look: [-90, 0.8, -14], fov: 36 },
  'only125': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'blockade-a': { pos: [-90, 3.4, 6.0], look: [-90, 0.8, -14], fov: 36 },
  'blockade-b': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'turned147': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'disabled5': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'nooil': { pos: [-90, 3.4, 6.0], look: [-90, 0.8, -14], fov: 36 },
  'bahrain-a': { pos: [45, 1.9, 3.0], look: [45, 1.9, -1], fov: 32 },
  'bahrain-b': { pos: [45, 1.6, 5.8], look: [45, 1.5, -0.5], fov: 36 },
  'threetimes': { pos: [45, 1.9, 3.0], look: [45, 1.9, -1], fov: 32 },
  'missiles1700': { pos: [-45, 1.9, 3.0], look: [-45, 1.9, -1], fov: 32 },
  'intel': { pos: [-45, 1.9, 3.0], look: [-45, 1.9, -1], fov: 32 },
  'fiftymonth': { pos: [-45, 1.9, 3.0], look: [-45, 1.9, -1], fov: 32 },
  'winning': { pos: [0.3, 1.6, 3.2], look: [0.3, 1.5, 0.5], fov: 30 },
  'president-a': { pos: [-90, 3.4, 6.0], look: [-90, 0.8, -14], fov: 36 },
  'president-b': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'iran-a': { pos: [-45.5, 1.6, 5.8], look: [-45.5, 1.5, -0.5], fov: 36 },
  'iran-b': { pos: [-46.0, 1.9, 2.0], look: [-46.0, 1.9, -3.8], fov: 32 },
  'oil93': { pos: [0, 1.9, 3.0], look: [0, 1.9, -1], fov: 32 },
  'twist': { pos: [0.3, 1.6, 3.2], look: [0.3, 1.5, 0.5], fov: 30 },
  'missilesno': { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 32 },
  'wallet': { pos: [0, 1.9, 3.0], look: [0, 1.9, -1], fov: 32 },
  'tonight': { pos: [0, 1.6, 6.0], look: [0, 1.5, 0.4], fov: 34 },
  'comment': { pos: [0, 1.6, 6.0], look: [0, 1.5, 0.4], fov: 34 },
  'paysmost': { pos: [0.3, 1.6, 3.2], look: [0.3, 1.5, 0.5], fov: 30 },
};
export const camAt = (f) => {
  const S = shotAt(f);
  const c = shotCam(S, f, CAMS[S.id]);
  // white flashes for the place jumps (set changes only, computed from SHOTS)
  let fl = 0;
  for (let i = 1; i < SHOTS.length; i++) {
    if (SHOTS[i].set !== SHOTS[i - 1].set) {
      const a = SHOTS[i].a;
      if (f >= a && f < a + 6) fl = Math.max(fl, (1 - (f - a) / 6) * 0.85);
    }
  }
  c.flash = fl;
  const SH = { gas: [0, 1.5, 0], strait: [-45, 1.5, 0], sea: [-90, 1.5, 0], base: [45, 1.5, 0] };
  c.shadowAt = SH[S.set];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['tonight', 'comment', 'neverended', 'blockade-a', 'president-a', 'nooil'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  return { id: S.id, set: S.set, set3d: false, helmet: null };
};

// ---------- actors ----------
// Generic figures only — NO real named people as characters (narration names real people as facts).
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const S = shotAt(f), fs = f - S.a, len = S.b - S.a + 1, out = [];
  const m = S.motion || {};
  const tint = S.light === 'seanight' ? '#c8d4ff' : S.light === 'basedusk' ? '#ffd9a8' : '#ffffff';
  const A = (who, base, pos, track, extra = {}) => {
    if (MOTION_ON) out.push(charActor(T, who, { ...base, blink: blinkAt(f, base.seed) }, pos, track, fs, len, f, { tint, ...extra }));
    else out.push(R(T, who, { ...base, blink: blinkAt(f, base.seed), ...idle(f, base.seed) }, pos, { tint, ...extra }));
  };
  switch (S.id) {
    case 'hook':
      A('you', { seed: 3, expr: 'dazed', facing: 1 }, [0.3, 0, 0.5], m.you);
      break;
    case 'nowar':
      A('you', { seed: 3, expr: 'nervous', facing: 1 }, [0.3, 0, 0.5], m.you);
      break;
    case 'ninemonths':
      A('analyst', { seed: 11, expr: 'stern', facing: 1 }, [-45.5, 0, 0.5], m.analyst);
      break;
    case 'wardidnot':
      A('analyst', { seed: 11, expr: 'stern', facing: 1 }, [-45.5, 0, 0.5], m.analyst);
      break;
    case 'bahrain-b':
      A('sailor', { seed: 15, expr: 'nervous', facing: 1 }, [45, 0, 0.5], m.sailor);
      break;
    case 'winning':
      A('you', { seed: 3, expr: 'stern', facing: 1 }, [0.3, 0, 0.5], m.you);
      break;
    case 'iran-a':
      A('analyst', { seed: 11, expr: 'neutral', facing: 1 }, [-45.5, 0, 0.5], m.analyst);
      break;
    case 'twist':
      A('you', { seed: 3, expr: 'shock', facing: 1 }, [0.3, 0, 0.5], m.you);
      break;
    case 'tonight':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [-0.6, 0, 0.5], m.you);
      A('civB', { seed: 5, expr: 'neutral', facing: 1 }, [0.6, 0, 0.5], m.civB);
      break;
    case 'comment':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [-0.6, 0, 0.5], m.you);
      A('civB', { seed: 5, expr: 'neutral', facing: 1 }, [0.6, 0, 0.5], m.civB);
      break;
    case 'paysmost':
      A('you', { seed: 3, expr: 'stern', facing: 1 }, [0.3, 0, 0.5], m.you);
      break;
    default:
      break; // prop-only shots
  }
  return out;
};

// ---------- 2D effects ----------
// FX Y rule (learned on #8/#10): design centre (dy 500) lands at mesh.y + scale*1.065,
// so every FX y = targetCentreY - scale*1.065. Card centre 1.9, s 0.7 -> y 1.30.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'jets-a') {
    out.push(FX('jets-a-fxMissile', (p) => T.fxMissile(p), [-90, 1.3, -1], 0.9));
  }
  if (S.id === 'jets-b') {
    out.push(FX('jets-b-fxMissile', (p) => T.fxMissile(p), [-90, 1.3, -1], 0.9));
  }
  if (S.id === 'strait-a') {
    out.push(FX('strait-a-fxMapHormuz', (p) => T.fxMapHormuz(p), [-46.0, 0.835, -3.8], 1.0));
  }
  if (S.id === 'iran-b') {
    out.push(FX('iran-b-fxMapHormuz', (p) => T.fxMapHormuz(p), [-46.0, 0.835, -3.8], 1.0));
  }
  if (S.id === 'strait-b') {
    out.push(FX('strait-b-fxStraitNarrows', (p) => T.fxStraitNarrows(p), [-45, 1.3, -1], 1.0));
  }
  if (S.id === 'oneinfive') {
    out.push(FX('oneinfive-fxBarrels5', (p) => T.fxBarrels5(p), [-90, 1.3, -1], 1.0));
  }
  if (S.id === 'april') {
    out.push(FX('april-fxCalendar', (p) => T.fxCalendar(p, "APR", "2026", "APR 2026"), [-45, 1.0, -1], 0.85));
  }
  if (S.id === 'november') {
    out.push(FX('november-fxCalendar', (p) => T.fxCalendar(p, "NOV", "2026", "NOV 2026"), [-45, 1.0, -1], 0.85));
  }
  if (S.id === 'ships226') {
    out.push(FX('ships226-fxShipConvoy', (p) => T.fxShipConvoy(p, 9), [-90, 1.3, -1], 1.0));
  }
  if (S.id === 'only125') {
    out.push(FX('only125-fxShipConvoy', (p) => T.fxShipConvoy(p, 2), [-90, 1.3, -1], 1.0));
  }
  if (S.id === 'blockade-b') {
    out.push(FX('blockade-b-fxBlockade', (p) => T.fxBlockade(p), [-90, 1.3, -1], 1.0));
  }
  if (S.id === 'turned147') {
    out.push(FX('turned147-fxShipsTurn', (p) => T.fxShipsTurn(p), [-90, 1.3, -1], 1.0));
  }
  if (S.id === 'disabled5') {
    out.push(FX('disabled5-fxShipsDisabled', (p) => T.fxShipsDisabled(p), [-90, 1.3, -1], 1.0));
  }
  if (S.id === 'bahrain-a') {
    out.push(FX('bahrain-a-fxMissile', (p) => T.fxMissile(p), [45, 1.3, -1], 0.9));
  }
  if (S.id === 'threetimes') {
    out.push(FX('threetimes-fxTripleStrike', (p) => T.fxTripleStrike(p), [45, 1.3, -1], 1.0));
  }
  if (S.id === 'missiles1700') {
    out.push(FX('missiles1700-fxMissileRow', (p) => T.fxMissileRow(p), [-45, 1.3, -1], 1.0));
  }
  if (S.id === 'intel') {
    out.push(FX('intel-fxDocument', (p) => T.fxDocument(p), [-45, 1.3, -1], 1.0));
  }
  if (S.id === 'fiftymonth') {
    out.push(FX('fiftymonth-fxMissileLine', (p) => T.fxMissileLine(p), [-45, 1.3, -1], 1.0));
  }
  if (S.id === 'president-b') {
    out.push(FX('president-b-fxWarshipFlag', (p) => T.fxWarshipFlag(p), [-90, 1.3, -1], 1.0));
  }
  if (S.id === 'oil93') {
    out.push(FX('oil93-fxPriceSign', (p) => T.fxPriceSign(p), [0, 1.3, -1], 1.0));
  }
  if (S.id === 'missilesno') {
    out.push(FX('missilesno-fxMissile', (p) => T.fxMissile(p), [-90, 1.3, -1], 0.9));
  }
  if (S.id === 'wallet') {
    out.push(FX('wallet-fxWallet', (p) => T.fxWallet(p), [0, 1.3, -1], 1.0));
  }
  if (S.set === 'strait' && S.id !== 'strait-a' && S.id !== 'iran-b') {
    out.push(FX('map-hormuz-wall', (p) => T.fxMapHormuz(p), [-46.5, 0.62, -3.8], 1.2));
  }
  return out;
};

// #22 — "Putin Said He's Ready for Peace. Then Came the Biggest Attack of the Year."
// Narration DONE: voice.mp3 87.68s, 27/27 sentences, English. TOTAL = round(87.68*30) = 2630.
// FIRST video with BOTH motion systems: charmotion §4.5a + camera moves §4.5b.
// Sets: KYIV (0,0,0) painted night street + bedroom | SUMMIT (45,0,0) 3D office re-dressed
//       WAR ROOM (-45,0,0) painted map room | SKY (-90,0,0) painted night sky + Dnipro.
// Cast: generic figures ONLY — no real living person is depicted as a character.
import { charActor, MOTION_ON } from './charmotion.js';
import { shotCam, idle, blinkAt } from './motion.js';

export const FPS = 30, TOTAL = 2630, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 88, light: 'kyiv', set: 'kyiv',
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'tilt', at: 0.55, dur: 0.35, deg: 4 }] },
    move: { type: 'push', amount: 0.4 } },
  { id: 'skyflash', a: 89, b: 141, light: 'flash', set: 'kyiv',
    move: { type: 'zoom', dfov: -4 } },
  { id: 'notone', a: 142, b: 226, light: 'skynight', set: 'sky',
    move: { type: 'tilt', dy: 0.4 } },
  { id: 'drones404', a: 227, b: 284, light: 'skynight', set: 'sky',
    move: { type: 'push', amount: 0.5 } },
  { id: 'missiles111', a: 285, b: 341, light: 'skynight', set: 'sky',
    move: { type: 'orbit', deg: 10 } },
  { id: 'ballistic27', a: 342, b: 419, light: 'skynight', set: 'sky',
    move: { type: 'push', amount: 0.4 } },
  { id: 'killed8', a: 420, b: 518, light: 'kyiv', set: 'kyiv',
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: -0.4 }, { type: 'shake', at: 0.5, dur: 0.4 }] },
    move: { type: 'push', amount: 0.6 } },
  { id: 'bridges', a: 519, b: 596, light: 'skynight', set: 'sky',
    move: { type: 'pan', dx: 0.8 } },
  { id: 'powercut', a: 597, b: 652, light: 'kyiv', set: 'kyiv',
    motion: { you: [{ type: 'look', at: 0.1, dur: 0.3, to: 0.6 }, { type: 'lean', at: 0.55, dur: 0.35, amt: 0.15 }] },
    move: { type: 'pull', amount: 0.5 } },
  { id: 'strange', a: 653, b: 687, light: 'kyiv', set: 'kyiv',
    motion: { you: [{ type: 'shrug', at: 0.15, dur: 0.5 }, { type: 'tilt', at: 0.5, dur: 0.4, deg: -4 }] } },
  { id: 'shenzhen-a', a: 688, b: 762, light: 'summit', set: 'summit', set3d: true,
    motion: { suitA: [{ type: 'nod', at: 0.1, dur: 0.3, n: 2 }],
              suitB: [{ type: 'look', at: 0.2, dur: 0.3, to: 0.5 }],
              suitC: [{ type: 'look', at: 0.35, dur: 0.3, to: -0.5 }] },
    move: { type: 'pan', dx: 0.8 } },
  { id: 'shenzhen-b', a: 763, b: 837, light: 'summit', set: 'summit', set3d: true,
    motion: { suitA: [{ type: 'point', at: 0.15, dur: 0.5, arm: 'R', look: 0.4 }],
              suitB: [{ type: 'nod', at: 0.5, dur: 0.25, n: 1 }],
              suitC: [{ type: 'look', at: 0.1, dur: 0.3, to: 0.4 }] },
    move: { type: 'push', amount: 0.4 } },
  { id: 'ninety', a: 838, b: 909, light: 'summit', set: 'summit', set3d: true,
    move: { type: 'push', amount: 0.3 } },
  { id: 'tired-a', a: 910, b: 984, light: 'warroom', set: 'warroom',
    motion: { analyst: [{ type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'look', at: 0.6, dur: 0.3, to: 0 }] },
    move: { type: 'pan', dx: 0.6 } },
  { id: 'tired-b', a: 985, b: 1044, light: 'warroom', set: 'warroom',
    move: { type: 'push', amount: 0.3 } },
  { id: 'why', a: 1045, b: 1153, light: 'kyiv', set: 'kyiv',
    motion: { you: [{ type: 'reach', at: 0.1, dur: 0.5, arm: 'R' }, { type: 'look', at: 0.6, dur: 0.3, to: 0 }] },
    move: { type: 'tilt', dy: 0.4 } },
  { id: 'notfailing', a: 1154, b: 1232, light: 'warroom', set: 'warroom',
    motion: { analyst: [{ type: 'shake', at: 0.1, dur: 0.4 }, { type: 'look', at: 0.55, dur: 0.3, to: 0.3 }] },
    move: { type: 'push', amount: 0.5 } },
  { id: 'message', a: 1233, b: 1295, light: 'skynight', set: 'sky',
    move: { type: 'push', amount: 0.8 } },
  { id: 'donbas-a', a: 1296, b: 1402, light: 'warroom', set: 'warroom',
    move: { type: 'zoom', dfov: -3 } },
  { id: 'donbas-b', a: 1403, b: 1446, light: 'warroom', set: 'warroom',
    motion: { analyst: [{ type: 'point', at: 0.1, dur: 0.6, arm: 'R', look: 0.5 }] },
    move: { type: 'push', amount: 0.4 } },
  { id: 'onlythen', a: 1447, b: 1525, light: 'summit', set: 'summit', set3d: true,
    motion: { suitA: [{ type: 'look', at: 0.1, dur: 0.3, to: 0.4 }],
              suitB: [{ type: 'nod', at: 0.3, dur: 0.3, n: 1 }],
              suitC: [{ type: 'look', at: 0.5, dur: 0.3, to: -0.4 }] },
    move: { type: 'pull', amount: 0.8 } },
  { id: 'twopaths', a: 1526, b: 1603, light: 'warroom', set: 'warroom',
    motion: { analyst: [{ type: 'point', at: 0.15, dur: 0.4, arm: 'R', look: 0.5 }, { type: 'nod', at: 0.6, dur: 0.25, n: 2 }] },
    move: { type: 'orbit', deg: 12 } },
  { id: 'pathone', a: 1604, b: 1715, light: 'warroom', set: 'warroom',
    move: { type: 'push', amount: 0.4 } },
  { id: 'pathtwo', a: 1716, b: 1789, light: 'warroom', set: 'warroom',
    move: { type: 'orbit', deg: 8 } },
  { id: 'guarantees', a: 1790, b: 1875, light: 'warroom', set: 'warroom',
    move: { type: 'push', amount: 0.3 } },
  { id: 'kushner', a: 1876, b: 1930, light: 'summit', set: 'summit', set3d: true,
    motion: { envoy: [{ type: 'nod', at: 0.1, dur: 0.35, n: 2 }, { type: 'look', at: 0.5, dur: 0.3, to: 0.4 }] },
    move: { type: 'push', amount: 0.4 } },
  { id: 'comfortable', a: 1931, b: 2000, light: 'summit', set: 'summit', set3d: true,
    motion: { envoy: [{ type: 'nod', at: 0.1, dur: 0.3, n: 2 }, { type: 'lean', at: 0.5, dur: 0.35, amt: 0.12 }] },
    move: { type: 'orbit', deg: -10 } },
  { id: 'public', a: 2001, b: 2073, light: 'warroom', set: 'warroom',
    motion: { analyst: [{ type: 'shake', at: 0.1, dur: 0.4 }, { type: 'lean', at: 0.55, dur: 0.3, amt: 0.18 }] },
    move: { type: 'orbit', deg: 12 } },
  { id: 'oneweek', a: 2074, b: 2110, light: 'skynight', set: 'sky',
    move: { type: 'push', amount: 0.3 } },
  { id: 'launched', a: 2111, b: 2202, light: 'skynight', set: 'sky',
    move: { type: 'push', amount: 0.5 } },
  { id: 'bombs', a: 2203, b: 2283, light: 'skynight', set: 'sky',
    move: { type: 'orbit', deg: 10 } },
  { id: 'meanwhile', a: 2284, b: 2327, light: 'warroom', set: 'warroom',
    motion: { analyst: [{ type: 'look', at: 0.1, dur: 0.3, to: -0.5 }, { type: 'nod', at: 0.55, dur: 0.3, n: 1 }] } },
  { id: 'patriots', a: 2328, b: 2413, light: 'warroom', set: 'warroom',
    move: { type: 'push', amount: 0.4 } },
  { id: 'tonight', a: 2414, b: 2526, light: 'kyiv', set: 'kyiv',
    motion: { you: [{ type: 'point', at: 0.15, dur: 0.45, arm: 'R', look: 0.5 }, { type: 'nod', at: 0.65, dur: 0.25, n: 2 }] },
    move: { type: 'push', amount: 0.5 } },
  { id: 'price', a: 2527, b: 2629, light: 'kyiv', set: 'kyiv',
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: 0 }, { type: 'nod', at: 0.5, dur: 0.3, n: 2 }] },
    move: { type: 'push', amount: 0.6 } },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
// kyiv/flash: night street + bedroom. summit: warm 3D office interior.
// warroom: moody teal map room. skynight: dark sky + river.
export const LIGHTS = {
  kyiv: { az: 30, el: 32, sky: '#5a6a9a', ground: '#3a3a4a', hemi: 1.15, sun: '#8fa8ff', sunI: 1.2, fog: '#141a30', fogNear: 40, fogFar: 300,
    skyTop: '#0b1026', skyHor: '#1c2440', sunDisc: '#dfe8ff', sunSize: 0.006, sat: 1.0, contrast: 1.06, lift: '#06060c', warm: '#ffe0b0', cool: '#dfe8ff',
    waterDeep: '#0e1a2a', waterShal: '#1e3a5a', glint: '#9fb4ff', vig: 0.28, shadowExt: 14 },
  flash: { az: 30, el: 32, sky: '#8a6a5a', ground: '#4a3a2a', hemi: 1.3, sun: '#ffb46c', sunI: 2.2, fog: '#4a2a18', fogNear: 40, fogFar: 300,
    skyTop: '#3a1a10', skyHor: '#ff7a2a', sunDisc: '#ffb46c', sunSize: 0.02, sat: 1.0, contrast: 1.06, lift: '#06060c', warm: '#ffd9a0', cool: '#ffe8d0',
    waterDeep: '#0e1a2a', waterShal: '#1e3a5a', glint: '#ffb46c', vig: 0.28, shadowExt: 14 },
  summit: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#3a3630', fogNear: 40, fogFar: 200,
    skyTop: '#3a3630', skyHor: '#4a4238', sat: 1.0, contrast: 1.08,
    waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 18 },
  warroom: { az: 200, el: 30, sky: '#7a6a8a', ground: '#4a4a5a', hemi: 1.5, sun: '#cfe0ff', sunI: 2.2, fog: '#1e2830', fogNear: 40, fogFar: 200,
    skyTop: '#1e2830', skyHor: '#2a3540', sat: 1.0, contrast: 1.08,
    waterDeep: '#0e1a2a', waterShal: '#1e3a5a', glint: '#9fb4ff', vig: 0.26, shadowExt: 14 },
  skynight: { az: 30, el: 50, sky: '#4a5a8a', ground: '#2a2a3a', hemi: 1.1, sun: '#9fb4ff', sunI: 1.6, fog: '#0e1424', fogNear: 50, fogFar: 400,
    skyTop: '#05070f', skyHor: '#1a2340', sunDisc: '#dfe8ff', sunSize: 0.005, sat: 1.0, contrast: 1.06, lift: '#05050a', warm: '#ffe0b0', cool: '#dfe8ff',
    waterDeep: '#0a1420', waterShal: '#16324a', glint: '#8fa8ff', vig: 0.28, shadowExt: 14 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// Static base framing per shot; shotCam applies S.move on top.
// MS ~4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.8 m @ fov 30, WS ~8.8-13 m @ fov 42-46.
// 3D-office two-person framing: pos z 10.4, look z 2.4, fov 34 (from #20).
const CAMS = {
  hook: { pos: [0, 1.5, 4.4], look: [0.3, 1.45, 0.5], fov: 30 },
  skyflash: { pos: [0.8, 0.6, 9.0], look: [1.2, 9.0, -4], fov: 42 },
  notone: { pos: [-90, 1.8, 3.0], look: [-90, 2.4, -1], fov: 34 },
  drones404: { pos: [-90, 1.9, 3.2], look: [-90, 1.9, -1], fov: 32 },
  missiles111: { pos: [-90, 1.9, 3.2], look: [-90, 1.9, -1], fov: 32 },
  ballistic27: { pos: [-90, 1.9, 3.2], look: [-90, 1.9, -1], fov: 32 },
  killed8: { pos: [-0.5, 1.6, 6.5], look: [-0.5, 1.4, 0.5], fov: 38 },
  bridges: { pos: [-82, 2.0, 2.0], look: [-90, 1.8, -6], fov: 40 },
  powercut: { pos: [0.5, 1.7, 3.6], look: [0.3, 1.6, 0.5], fov: 34 },
  strange: { pos: [-0.3, 1.55, 3.9], look: [-0.3, 1.5, 0.5], fov: 30 },
  'shenzhen-a': { pos: [45, 1.6, 11.2], look: [45, 1.35, 2.4], fov: 34 },
  'shenzhen-b': { pos: [45, 1.8, 6.0], look: [45, 1.2, 1.8], fov: 32 },
  ninety: { pos: [45, 1.9, 4.2], look: [45, 1.9, 0.8], fov: 30 },
  'tired-a': { pos: [-45.5, 1.6, 5.8], look: [-45.5, 1.5, -0.5], fov: 36 },
  'tired-b': { pos: [-45, 1.9, 1.8], look: [-45, 1.9, -1.5], fov: 30 },
  why: { pos: [-0.3, 1.2, 4.5], look: [-0.3, 1.9, 0.5], fov: 34 },
  notfailing: { pos: [-45.3, 1.6, 4.6], look: [-45.3, 1.5, 0.5], fov: 30 },
  message: { pos: [-90, 1.9, 3.2], look: [-90, 1.9, -1], fov: 30, roll: 2 },
  'donbas-a': { pos: [-45, 1.9, 1.5], look: [-45, 1.9, -3.8], fov: 32 },
  'donbas-b': { pos: [-45.2, 1.6, 3.2], look: [-45.4, 1.5, -2], fov: 34 },
  onlythen: { pos: [45, 1.8, 10.5], look: [45, 1.3, 2.4], fov: 38 },
  twopaths: { pos: [-45.3, 1.6, 4.8], look: [-45.3, 1.7, 0.3], fov: 34 },
  pathone: { pos: [-45, 1.9, 2.8], look: [-45, 1.9, -1.5], fov: 30 },
  pathtwo: { pos: [-45, 1.9, 2.8], look: [-45, 1.9, -1.5], fov: 30 },
  guarantees: { pos: [-45, 1.9, 2.8], look: [-45, 1.9, -1.5], fov: 30 },
  kushner: { pos: [45, 1.6, 6.4], look: [45, 1.4, 2.4], fov: 30 },
  comfortable: { pos: [46.2, 1.7, 5.8], look: [45, 1.4, 2.4], fov: 30 },
  public: { pos: [-45.3, 1.6, 4.8], look: [-45.3, 1.7, 0.3], fov: 34 },
  oneweek: { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 30 },
  launched: { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 30 },
  bombs: { pos: [-90, 1.9, 3.0], look: [-90, 1.9, -1], fov: 30 },
  meanwhile: { pos: [-45.3, 1.6, 5.6], look: [-45.5, 1.4, 0.5], fov: 32 },
  patriots: { pos: [-45, 1.9, 2.8], look: [-45, 1.9, -1.5], fov: 30 },
  tonight: { pos: [0, 1.6, 7.0], look: [0, 1.5, 0.4], fov: 38 },
  price: { pos: [-0.3, 1.55, 4.0], look: [-0.3, 1.5, 0.5], fov: 30 },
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
  const SH = { kyiv: [0, 1.5, 0], summit: [45, 1.5, 0], warroom: [-45, 1.5, 0], sky: [-90, 1.5, 0] };
  c.shadowAt = SH[S.set];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['killed8', 'bridges', 'shenzhen-a', 'onlythen', 'tonight'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  return { id: S.id, set: S.set, set3d: !!S.set3d, helmet: null };
};

// ---------- actors ----------
// Generic figures only — NO real named people as characters (narration names real people as facts).
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const S = shotAt(f), fs = f - S.a, len = S.b - S.a + 1, out = [];
  const m = S.motion || {};
  const tint = S.light === 'kyiv' || S.light === 'skynight' ? '#c8d4ff' : S.light === 'flash' ? '#ffd9a8' : '#ffffff';
  // A(): one actor, motion-aware. MOTION_ON false (static stills run, #static) falls
  // back to the old fixed pose + drawn idle, exactly like the charmotion trial.
  const A = (who, base, pos, track, extra = {}) => {
    if (MOTION_ON) out.push(charActor(T, who, { ...base, blink: blinkAt(f, base.seed) }, pos, track, fs, len, f, { tint, ...extra }));
    else out.push(R(T, who, { ...base, blink: blinkAt(f, base.seed), ...idle(f, base.seed) }, pos, { tint, ...extra }));
  };
  switch (S.id) {
    case 'hook':
      A('you', { seed: 3, expr: 'dazed', facing: 1 }, [0.3, 0, 0.5], m.you);
      break;
    case 'killed8':
      A('you', { seed: 3, expr: 'pained', facing: 1 }, [-0.5, 0, 0.5], m.you);
      break;
    case 'powercut':
      A('you', { seed: 3, expr: 'nervous', facing: 1 }, [0.3, 0, 0.5], m.you);
      break;
    case 'strange':
      A('you', { seed: 3, expr: 'nervous', facing: 1 }, [-0.3, 0, 0.5], m.you);
      break;
    case 'shenzhen-a':
      A('suitA', { seed: 5, expr: 'stern', facing: 1 }, [44.1, 0, 2.4], m.suitA);
      A('suitB', { seed: 7, expr: 'neutral', facing: 1 }, [45, 0, 2.4], m.suitB);
      A('suitC', { seed: 9, expr: 'neutral', facing: 1 }, [45.9, 0, 2.4], m.suitC);
      break;
    case 'shenzhen-b':
      A('suitA', { seed: 5, expr: 'stern', facing: 1 }, [44.1, 0, 2.4], m.suitA);
      A('suitB', { seed: 7, expr: 'neutral', facing: 1 }, [45, 0, 2.4], m.suitB);
      A('suitC', { seed: 9, expr: 'neutral', facing: 1 }, [45.9, 0, 2.4], m.suitC);
      break;
    case 'tired-a':
      A('analyst', { seed: 11, expr: 'stern', facing: 1 }, [-45.5, 0, 0.5], m.analyst);
      break;
    case 'why':
      A('you', { seed: 3, expr: 'nervous', facing: 1 }, [-0.3, 0, 0.5], m.you);
      break;
    case 'notfailing':
      A('analyst', { seed: 11, expr: 'stern', facing: 1 }, [-45.3, 0, 0.5], m.analyst);
      break;
    case 'donbas-b':
      A('analyst', { seed: 11, expr: 'stern', facing: 1 }, [-45.4, 0, 0.5], m.analyst);
      break;
    case 'onlythen':
      A('suitA', { seed: 5, expr: 'stern', facing: 1 }, [44.1, 0, 2.4], m.suitA);
      A('suitB', { seed: 7, expr: 'neutral', facing: 1 }, [45, 0, 2.4], m.suitB);
      A('suitC', { seed: 9, expr: 'neutral', facing: 1 }, [45.9, 0, 2.4], m.suitC);
      break;
    case 'twopaths':
      A('analyst', { seed: 11, expr: 'neutral', facing: 1 }, [-45.3, 0, 0.5], m.analyst);
      break;
    case 'kushner':
      A('envoy', { seed: 13, expr: 'neutral', facing: 1 }, [45, 0, 2.4], m.envoy);
      break;
    case 'comfortable':
      A('envoy', { seed: 13, expr: 'smile', facing: 1 }, [45, 0, 2.4], m.envoy);
      break;
    case 'public':
      A('analyst', { seed: 11, expr: 'stern', facing: 1 }, [-45.3, 0, 0.5], m.analyst);
      break;
    case 'meanwhile':
      A('analyst', { seed: 11, expr: 'neutral', facing: 1 }, [-45.5, 0, 0.5], m.analyst);
      break;
    case 'tonight':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [-0.8, 0, 0.5], m.you);
      break;
    case 'price':
      A('you', { seed: 3, expr: 'stern', facing: 1 }, [-0.3, 0, 0.5], m.you);
      break;
    default:
      break; // prop-only shots: skyflash, notone, drones404, missiles111, ballistic27,
             // bridges, ninety, tired-b, message, donbas-a, pathone, pathtwo,
             // guarantees, oneweek, launched, bombs, patriots
  }
  return out;
};

// ---------- 2D effects ----------
// FX Y rule (learned on #8/#10): design centre (dy 500) lands at mesh.y + scale*1.065,
// so every FX y = targetCentreY - scale*1.065. Card centre 1.9, s 0.7 -> y 1.30.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'notone') {
    out.push(FX('missile', (p) => T.fxMissile(p), [-90, 1.30, -1], 0.9));
  }
  if (S.id === 'drones404') {
    out.push(FX('big404', (p) => T.fxBig(p, "404", "DRONES", "IN ONE NIGHT"), [-90, 1.30, -1], 1.0));
  }
  if (S.id === 'missiles111') {
    out.push(FX('big111', (p) => T.fxBig(p, "111", "MISSILES", "AT UKRAINE"), [-90, 1.30, -1], 1.0));
  }
  if (S.id === 'ballistic27') {
    out.push(FX('big27', (p) => T.fxBig(p, "27", "BALLISTIC", "MISSILES"), [-90, 1.30, -1], 1.0));
  }
  if (S.id === 'shenzhen-b') {
    // name plates stand on the table top in the GAPS between delegates (z 1.75),
    // so the suits' bodies don't hide them; s 0.45 keeps the text readable in CU.
    out.push(FX('plate-usa', (p) => T.fxPlate(p, "USA"), [44.55, 0.68, 1.75], 0.45));
    out.push(FX('plate-rus', (p) => T.fxPlate(p, "RUSIA"), [45.45, 0.68, 1.75], 0.45));
  }
  if (S.id === 'ninety') {
    out.push(FX('ninety', (p) => T.fxCard(p, "90 MINUTES", "TALKING PEACE", "#2b4a8a"), [45, 1.30, 0.8], 0.7));
  }
  if (S.id === 'tired-b') {
    out.push(FX('deal', (p) => T.fxCard(p, "DEAL BY JANUARY", "TRUMP'S PROMISE", "#2b4a8a"), [-45, 1.30, -1.5], 0.9));
  }
  if (S.id === 'message') {
    out.push(FX('message', (p) => T.fxCard(p, "THE ATTACK WAS\nTHE MESSAGE", null, "#a32e2e"), [-90, 1.30, -1], 1.0));
  }
  // The Ukraine map is wall dressing: it hangs in EVERY war-room shot (the analyst
  // points at it in tired-a / donbas-b / twopaths). donbas-a gets the big close-up.
  if (S.set === 'warroom') {
    out.push(FX('map', (p) => T.fxMap(p), [-45, 0.62, -3.8], S.id === 'donbas-a' ? 1.5 : 1.2));
  }
  if (S.id === 'twopaths') {
    out.push(FX('twopaths', (p) => T.fxCard(p, "TWO PATHS", "WASHINGTON FLOATS BOTH", "#2b4a8a"), [-45, 1.30, -1.5], 0.9));
  }
  if (S.id === 'pathone') {
    out.push(FX('path1', (p) => T.fxBig(p, "1", "GIVE UP THE DONBAS", "AND JOIN NATO"), [-45, 1.30, -1.5], 1.0));
  }
  if (S.id === 'pathtwo') {
    out.push(FX('path2', (p) => T.fxBig(p, "2", "FRONT LINE FREEZES", "NO LAND GIVEN UP"), [-45, 1.30, -1.5], 1.0));
  }
  if (S.id === 'guarantees') {
    out.push(FX('guarantees', (p) => T.fxCard(p, "ARTICLE 5-STYLE", "GUARANTEES", "#2b4a8a"), [-45, 1.30, -1.5], 0.9));
  }
  if (S.id === 'public') {
    // card back at x -45, raised to y 1.45 so its bottom clears the analyst's head;
    // the orbit move shifts it sideways relative to the head (as in twopaths).
    out.push(FX('rejected', (p) => T.fxCard(p, "MOSCOW REJECTS IT", "IN PUBLIC", "#a32e2e"), [-45, 1.45, -1.5], 0.9));
  }
  if (S.id === 'oneweek') {
    out.push(FX('oneweek', (p) => T.fxCalendar(p, "1", "WEEK"), [-90, 1.30, -1], 1.0));
  }
  if (S.id === 'launched') {
    out.push(FX('big1960', (p) => T.fxBig(p, "1,960", "DRONES", "IN ONE WEEK"), [-90, 1.30, -1], 1.0));
  }
  if (S.id === 'bombs') {
    out.push(FX('big1600', (p) => T.fxBig(p, "1,600", "BOMBS", "IN ONE WEEK"), [-90, 1.30, -1], 1.0));
  }
  if (S.id === 'patriots') {
    out.push(FX('patriots', (p) => T.fxCard(p, "60 PATRIOTS", "STILL HELD UP", "#a32e2e"), [-45, 1.30, -1.5], 0.9));
  }
  if (S.id === 'tonight') {
    out.push(FX('map-small', (p) => T.fxMap(p), [0.9, 1.26, 0.3], 0.6));
  }
  return out;
};

// Shot plan for "Why Does Ice Float When Solid Things Sink?" (#9) — timed to voice.mp3 (86.10 s, 30 fps).
// Narration: Brian, 235 words, 41 phrases, TOTAL = 2583 frames (30 fps).
// Phrases: 0 "Drop a stone in a pond," 0.00-1.32 | 1 "and it sinks." 1.46-2.18 |
// 2 "Drop a block of ice in the same pond," 2.78-4.99 | 3 "and it floats." 5.49-6.28 |
// 4 "Almost everything gets denser when it freezes." 6.84-9.34 | 5 "Water breaks the rule." 10.28-11.43 |
// 6 "To see why," 11.92-12.83 | 7 "look closer." 13.29-14.13 |
// 8 "A water molecule is two hydrogen atoms," 14.67-17.40 | 9 "stuck to one oxygen." 17.56-18.90 |
// 10 "And it is bent like a tiny boomerang." 19.44-21.39 | 11 "That bend charges each end." 22.08-23.70 |
// 12 "So molecules hold hands," 24.07-25.52 | 13 "in a grip called a hydrogen bond." 25.88-27.60 |
// 14 "In liquid water, those handshakes break as fast as they form." 28.14-31.21 |
// 15 "They slide past each other," 31.70-32.95 | 16 "and pack in tight." 33.14-33.94 |
// 17 "But as the water cools, the handshakes hold." 34.57-36.73 |
// 18 "At four degrees, water is at its heaviest." 37.20-39.30 |
// 19 "Below that, the bonds win," 39.87-41.30 | 20 "and they spread out." 41.49-42.29 |
// 21 "When it freezes, every molecule locks hands with four neighbours." 42.98-46.00 |
// 22 "They form an open honeycomb, full of empty space." 46.53-49.11 |
// 23 "Same weight," 49.65-50.22 | 24 "but more room between them." 50.44-51.70 |
// 25 "So ice is nine percent lighter than water." 52.49-54.63 | 26 "Nine percent." 55.44-56.19 |
// 27 "That is all it takes to float." 56.82-58.25 | 28 "And that tiny difference saves whole lakes." 58.75-60.91 |
// 29 "In winter, the surface freezes first," 61.51-63.49 | 30 "and the ice stays on top." 63.91-65.10 |
// 31 "Below, the water stays liquid at four degrees all winter." 65.86-68.63 |
// 32 "Fish swim below," 69.42-70.57 | 33 "safe under their roof of ice." 70.92-72.47 |
// 34 "If ice sank, lakes would freeze from the bottom up." 73.04-75.53 |
// 35 "Instead, one bent molecule keeps the water open." 76.20-78.97 |
// 36 "So next time your ice cubes clink," 79.48-81.14 | 37 "remember." 81.33-81.82 |
// 38 "They float on a mistake." 82.30-83.43 | 39 "A mistake that makes life possible." 83.91-85.68
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2583, DECK = 0;
export const SHOTS = [
  { id: 'hookstone', a: 0, b: 82, light: 'frost' },
  { id: 'icefloats', a: 83, b: 204, light: 'frost' },
  { id: 'denser', a: 205, b: 307, light: 'lab' },
  { id: 'breaksrule', a: 308, b: 356, light: 'lab' },
  { id: 'lookcloser', a: 357, b: 439, light: 'lab' },
  { id: 'molecule', a: 440, b: 566, light: 'lab' },
  { id: 'boomerang', a: 567, b: 641, light: 'lab' },
  { id: 'charges', a: 642, b: 721, light: 'lab' },
  { id: 'holdhands', a: 722, b: 828, light: 'lab' },
  { id: 'liquid', a: 829, b: 936, light: 'lab' },
  { id: 'slidepack', a: 937, b: 1035, light: 'lab' },
  { id: 'cools', a: 1036, b: 1115, light: 'lab' },
  { id: 'fourdeg', a: 1116, b: 1195, light: 'lab' },
  { id: 'belowthat', a: 1196, b: 1288, light: 'lab' },
  { id: 'freezes', a: 1289, b: 1394, light: 'lab' },
  { id: 'honeycomb', a: 1395, b: 1488, light: 'lab' },
  { id: 'sameweight', a: 1489, b: 1573, light: 'lab' },
  { id: 'ninepct', a: 1574, b: 1703, light: 'lab' },
  { id: 'float', a: 1704, b: 1761, light: 'frost' },
  { id: 'saveslakes', a: 1762, b: 1844, light: 'frost' },
  { id: 'winter', a: 1845, b: 1974, light: 'frost' },
  { id: 'below', a: 1975, b: 2116, light: 'frost' },
  { id: 'fish', a: 2117, b: 2190, light: 'frost' },
  { id: 'ifsank', a: 2191, b: 2284, light: 'frost' },
  { id: 'bentmol', a: 2285, b: 2383, light: 'lab' },
  { id: 'clink', a: 2384, b: 2467, light: 'lamp' },
  { id: 'mistake', a: 2468, b: 2582, light: 'lamp' },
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
  if (S.id === 'hookstone' || S.id === 'saveslakes') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.6-4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.6 m @ fov 30 (face 80%+), WS ~8.8 m @ fov 42.
// POND (0,0,0): hero (0,0,0.5), meltwater pool (0,0,3.0), lake slice diorama (3.4,0,-3.0), ice sheet (0,0,-8).
// LAB (-45,0,0): scientist (-45,0,0.5), hero glass bench (-45,0,-2.0), molecule model (-42.5,1.35,-2.5), easel board (-45,1.9,-2.6).
// KITCHEN (45,0,0): hero (45,0,0.5), table + tall glass (45,0,-1.5), window (-3.5,2.4,-4.75) local.
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hookstone: [K(0, 0, 0.5, 7.8, 2.2, 2.0, -2.0, 42), K(82, 0, 0.5, 7.6, 2.2, 2.0, -2.0, 42)],
  icefloats: [K(83, 0, 0.5, 4.8, 0.9, 1.2, 0.5, 34), K(204, 0, 0.5, 4.6, 0.9, 1.2, 0.5, 34)],
  denser: [K(205, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(307, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  breaksrule: [K(308, -45, 0.5, 3.2, 1.6, 1.55, 0.5, 28), K(356, -45, 0.5, 3.0, 1.6, 1.55, 0.5, 28)],
  lookcloser: [K(357, -45, -2.0, 3.6, 1.31, 1.31, -2.0, 30), K(439, -45, -2.0, 3.4, 1.31, 1.31, -2.0, 30)],
  molecule: [K(440, -42.5, -2.5, 3.6, 1.35, 1.35, -2.5, 30), K(566, -42.5, -2.5, 3.4, 1.35, 1.35, -2.5, 30)],
  boomerang: [K(567, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(641, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  charges: [K(642, -42.5, -2.5, 3.4, 1.35, 1.35, -2.5, 30), K(721, -42.5, -2.5, 3.2, 1.35, 1.35, -2.5, 30)],
  holdhands: [K(722, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(828, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  liquid: [K(829, -45, -1.2, 3.6, 1.2, 1.2, -1.2, 30), K(936, -45, -1.2, 3.4, 1.2, 1.2, -1.2, 30)],
  slidepack: [K(937, -45, -1.2, 3.4, 1.2, 1.2, -1.2, 30), K(1035, -45, -1.2, 3.2, 1.2, 1.2, -1.2, 30)],
  cools: [K(1036, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1115, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  fourdeg: [K(1116, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(1195, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  belowthat: [K(1196, -46.5, -1.6, 3.6, 1.3, 1.3, -1.6, 30), K(1288, -46.5, -1.6, 3.4, 1.3, 1.3, -1.6, 30)],
  freezes: [K(1289, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(1394, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  honeycomb: [K(1395, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30), K(1488, -45, -2.6, 3.2, 1.9, 1.9, -2.6, 30)],
  sameweight: [K(1489, -45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1573, -45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  ninepct: [K(1574, -45, -2.6, 3.6, 1.9, 1.9, -2.6, 30), K(1703, -45, -2.6, 3.4, 1.9, 1.9, -2.6, 30)],
  float: [K(1704, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1761, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  saveslakes: [K(1762, 0, 0.5, 8.8, 2.0, 1.8, -2.0, 42), K(1844, 0, 0.5, 8.6, 2.0, 1.8, -2.0, 42)],
  winter: [K(1845, 3.4, -3.0, 2.2, 6.5, 0.7, -3.0, 42), K(1974, 3.4, -3.0, 2.2, 6.3, 0.7, -3.0, 42)],
  below: [K(1975, 3.1, -3.0, 4.2, 0.9, 0.7, -3.0, 30), K(2116, 3.1, -3.0, 4.0, 0.9, 0.7, -3.0, 30)],
  fish: [K(2117, 3.1, -3.0, 3.8, 0.9, 0.7, -3.0, 30), K(2190, 3.1, -3.0, 3.6, 0.9, 0.7, -3.0, 30)],
  ifsank: [K(2191, 3.1, -3.0, 4.2, 0.9, 0.7, -3.0, 30), K(2284, 3.1, -3.0, 4.0, 0.9, 0.7, -3.0, 30)],
  bentmol: [K(2285, -42.5, -2.5, 3.6, 1.35, 1.35, -2.5, 30), K(2383, -42.5, -2.5, 3.2, 1.35, 1.35, -2.5, 30)],
  clink: [K(2384, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2467, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  mistake: [K(2468, 45, -1.5, 3.6, 1.22, 1.22, -1.5, 30), K(2582, 45, -1.5, 3.2, 1.22, 1.22, -1.5, 30)],
};
const KICKS = [{ f: 2468, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'mistake' ? KICKS : [] });
  // white flashes for the place jumps
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(205), flash(1704), flash(2285), flash(2384));
  if (['hookstone', 'icefloats', 'float', 'saveslakes', 'winter', 'below', 'fish', 'ifsank'].includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (['denser', 'breaksrule', 'lookcloser', 'molecule', 'boomerang', 'charges', 'holdhands', 'liquid', 'slidepack', 'cools', 'fourdeg', 'belowthat', 'freezes', 'honeycomb', 'sameweight', 'ninepct', 'bentmol'].includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (['clink', 'mistake'].includes(S.id)) c.shadowAt = [45, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const cinf = (S.id === 'hookstone' || S.id === 'saveslakes') ? 9 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// sinkK: 0..1 ice cubes sink in the lake slice (the "what if" shot).
// latticeK: 0..1 lattice FX links drawn in. densityK: 0..1 ice bar grows.
export const worldAt = (f) => {
  const S = shotAt(f);
  let sinkK = 0, latticeK = 0, densityK = 0;
  if (S.id === 'ifsank') sinkK = smooth(ramp(f, S.a + 10, S.b));
  if (S.id === 'freezes') latticeK = smooth(ramp(f, S.a, S.a + 40));
  if (S.id === 'honeycomb') latticeK = 1;
  if (S.id === 'ninepct') densityK = smooth(ramp(f, S.a, S.a + 50));
  return { sinkK, latticeK, densityK, flag: Math.sin(f * 0.06) };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'night' ? '#c8d4ff' : S.light === 'lamp' ? '#ffd9a0' : S.light === 'sunset' ? '#ffd9a8' : '#ffffff';
  const watcher = (o, pos = [0, 0, 0.5], extra = {}) => out.push(R(T, 'watcher', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const scientist = (o, pos = [-45, 0, 0.5], extra = {}) => out.push(R(T, 'scientist', { seed: 5, blink: blinkAt(f, 5), ...idle(f, 5), ...o }, pos, { tint, ...extra }));
  const kWatcher = (o, pos = [45, 0, 0.5], extra = {}) => out.push(R(T, 'watcher', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hookstone': {
      // watcher points down at the pool as the stone drops
      watcher({ expr: 'neutral', R: 'point', L: 'hang', look: 0.3, headTilt: 5 });
      break;
    }
    case 'icefloats': {
      // low angle: watcher amazed at the floating ice cube
      watcher({ expr: 'grin', R: 'up', L: 'hang', look: 0.6, headTilt: -4 });
      break;
    }
    case 'denser': {
      // scientist holds up two hands: everything gets denser
      scientist({ expr: 'neutral', R: 'up', L: 'up', look: 0.3 });
      break;
    }
    case 'breaksrule': {
      // face fills the frame: water breaks the rule
      scientist({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 3 });
      break;
    }
    case 'lookcloser': break; // prop only: the hero glass + floating cube
    case 'molecule': break; // prop only: the H2O model
    case 'boomerang': break; // prop only: the H2O diagram FX
    case 'charges': break; // prop only: the H2O model push-in
    case 'holdhands': {
      // scientist waves both hands: molecules holding hands
      scientist({ expr: 'smile', R: 'wave', L: 'wave', look: 0.2, wv: f * 0.25 });
      break;
    }
    case 'liquid': break; // prop only: jostling molecule dots
    case 'slidepack': break; // prop only: dots packing tight
    case 'cools': {
      // scientist hugs himself: cold
      scientist({ expr: 'squint', R: 'belly', L: 'hang', look: 0.3, headTilt: 2 });
      break;
    }
    case 'fourdeg': break; // prop only: thermometer FX
    case 'belowthat': break; // prop only: lattice dots
    case 'freezes': break; // prop only: lattice FX
    case 'honeycomb': break; // prop only: lattice FX push-in
    case 'sameweight': {
      // scientist holds his hands like scales: same weight
      scientist({ expr: 'neutral', R: 'up', L: 'up', look: 0.3 });
      break;
    }
    case 'ninepct': break; // prop only: density bars FX
    case 'float': {
      // watcher at the pool, ice cube floating, thumbs up
      watcher({ expr: 'grin', R: 'thumb', L: 'hang', look: 0.5, headTilt: -3 });
      break;
    }
    case 'saveslakes': {
      // watcher under the wide frozen lake, arms out
      watcher({ expr: 'grin', R: 'wave', L: 'wave', look: 0.5, headTilt: -3, wv: f * 0.2 });
      break;
    }
    case 'winter': break; // prop only: top-down over the lake slice
    case 'below': break; // prop only: lake slice CU, fish below
    case 'fish': break; // prop only: lake slice push-in
    case 'ifsank': break; // prop only: ice cubes sink in the slice
    case 'bentmol': break; // prop only: molecule model CU
    case 'clink': {
      // watcher at the kitchen table, reaching for the glass
      kWatcher({ expr: 'smile', R: 'reach', L: 'hang', look: 0.4, headTilt: -2 });
      break;
    }
    case 'mistake': break; // prop only: the kitchen glass CU, payoff
  }
  return out;
};

// ---------- 2D effects ----------
// FX Y rule (learned on #8): design centre (dy 500) lands at mesh.y + scale*1.065,
// so every FX y = targetCentreY - scale*1.065. Easel charts: centre 1.9, s 0.7 -> y 1.15.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const W_ = worldAt(f);
  if (S.id === 'boomerang') {
    out.push(FX('mol', (p) => T.fxMolecule(p), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'fourdeg') {
    out.push(FX('thermo', (p) => T.fxThermo(p), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'freezes') {
    const k = W_.latticeK;
    out.push(FX('lattice' + q(k, 2), (p) => T.fxLattice(p, k), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'honeycomb') {
    out.push(FX('lattice1', (p) => T.fxLattice(p, 1), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'ninepct') {
    const k = W_.densityK;
    out.push(FX('density' + q(k, 2), (p) => T.fxDensity(p, k), [-45, 1.30, -2.45], 0.7));
  }
  if (S.id === 'clink') {
    out.push(FX('clink', (p) => T.fxClink(p), [45.9, 0.65, -1.2], 0.7));
  }
  return out;
};

// Shot plan for "Why Is It So Hard to Say No When We Want To?" (#14) — REAL timing.
// Narration: Brian, 218 words, script.txt. REAL 85.357 s, TOTAL = 2561 frames (30 fps).
// Timing fitted 2026-11-29 to work/phrases.json (42 phrases, silence-align cost 2.20).
// SHOTS are CONTIGUOUS (b+1 = next a): shotAt falls back to the LAST shot in a gap, so gaps
// would flash the payoff scene — never leave a gap. Every cut lands on a phrase pause.
// Real phrase starts (f = round(s*30)):
// 0 f0 decided | 1 f40 answer-no | 2 f81 mouth-says | 3 f130 yes | 4 f159 familiar |
// 5 f209 cover | 6 f307 tired | 7 f374 mouth-says2 | 8 f407 sure | 9 f463 why |
// 10 f506 not-weakness | 11 f554 brain-protect | 12 f680 reason1 | 13 f727 insult |
// 14 f792 trust | 15 f854 i-trust-you | 16 f893 no-sounds | 17 f944 dont-trust-back |
// 18 f1003 fear-name | 19 f1060 insinuation | 20 f1138 reason2 | 21 f1181 brain-pain |
// 22 f1257 literally | 23 f1295 scanner | 24 f1408 ball-stop | 25 f1475 pain-areas |
// 26 f1563 proof | 27 f1608 pickle-ask | 28 f1738 in-pen | 29 f1766 library-book |
// 30 f1819 guessed | 31 f1907 reality | 32 f1996 twist | 33 f2041 ten-seconds |
// 34 f2125 weekend-cost | 35 f2203 next-time | 36 f2237 full-sentence | 37 f2293 no-cant |
// 38 f2347 just-no | 39 f2384 respect | 40 f2464 rest | 41 f2520 your-yes.
// TOTAL 2561 (last phrase ends f2552, 9-frame tail).
// FACTS (verified by web search 2026-11-29): Vanessa Bohns (Cornell): library-book study —
// requesters predicted 28% would agree to write "pickle" in pen inside a library book;
// in reality 64% agreed. Eisenberger, Lieberman & Williams (Science, 2003, Cyberball):
// social exclusion in a ball-toss game activated the dACC + anterior insula — the same
// areas that process physical pain. "Insinuation anxiety" (Sunita Sah, Cornell): saying no
// feels like insinuating something negative about the asker (refusing a phone implies you
// do not trust them). Goffman's "facework": we protect each other's public face.
// Sets: OFFICE (0,0,0) day | HOME (45,0,0) evening | BRAINLAB (-45,0,0) night |
// LIBRARY (-90,0,0) day | WEEKEND (90,0,0) golden -> sunset. 5 sets, lights change per shot group.
// Camera: MS = 4.8-5.6 m @ fov 34-38 (hero ~60%), CU = 3.2-4.4 m @ fov 28-32,
// WS = 8.8-9.5 m @ fov 42-44. MS rule: subject x within ~0.8 m of camera look x at 5 m.
// FX cards: camera looks at the card centre, FX y = centreY - s*1.07. Flash cuts on set jumps only.
// LESSONS (from #13 Sheets A/B/C — apply, do not re-learn):
// - NEVER trust traveller()/worker()/etc default pos for a non-ISLAND set — pass the set pos explicitly.
// - When the camera looks at a background prop (look z well behind the actors), actors must stand
//   AT the prop's depth, not at z 0.5 — otherwise they are giant and blurred (focus is at look distance).
// - For any FX card with a hero in front of it, check the card's text lines, not just the hero
//   (occlusion trap: hero hid AUSTRALIA/AMERICA on the fourlands card in #13).
// - 1 m = ~506 px at fov 38 depth in this vertical frame; keep actors/cards clear of frame edges.
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2561, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 80, light: 'day' },
  { id: 'mouthyes', a: 81, b: 158, light: 'day' },
  { id: 'familiar', a: 159, b: 208, light: 'day' },
  { id: 'cover', a: 209, b: 306, light: 'day' },
  { id: 'tired', a: 307, b: 373, light: 'evening' },
  { id: 'mouthsays', a: 374, b: 462, light: 'day' },
  { id: 'why', a: 463, b: 505, light: 'day' },
  { id: 'notweak', a: 506, b: 553, light: 'day' },
  { id: 'brainprotect', a: 554, b: 679, light: 'night' },
  { id: 'reason1', a: 680, b: 726, light: 'night' },
  { id: 'insult', a: 727, b: 791, light: 'day' },
  { id: 'trust', a: 792, b: 892, light: 'day' },
  { id: 'nosounds', a: 893, b: 1002, light: 'day' },
  { id: 'fearname', a: 1003, b: 1137, light: 'day' },
  { id: 'reason2', a: 1138, b: 1180, light: 'night' },
  { id: 'brainpain', a: 1181, b: 1294, light: 'night' },
  { id: 'scanner', a: 1295, b: 1407, light: 'night' },
  { id: 'ballstop', a: 1408, b: 1474, light: 'night' },
  { id: 'painareas', a: 1475, b: 1562, light: 'night' },
  { id: 'proof', a: 1563, b: 1607, light: 'day' },
  { id: 'pickleask', a: 1608, b: 1722, light: 'day' },
  { id: 'picklepage', a: 1723, b: 1818, light: 'day' },
  { id: 'guessed', a: 1819, b: 1906, light: 'day' },
  { id: 'reality', a: 1907, b: 1995, light: 'day' },
  { id: 'twist', a: 1996, b: 2040, light: 'golden' },
  { id: 'tensec', a: 2041, b: 2124, light: 'golden' },
  { id: 'weekendcost', a: 2125, b: 2202, light: 'day' },
  { id: 'nexttime', a: 2203, b: 2292, light: 'day' },
  { id: 'fullsentence', a: 2293, b: 2366, light: 'day' },
  { id: 'respect', a: 2367, b: 2463, light: 'day' },
  { id: 'rest', a: 2464, b: 2560, light: 'sunset' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.0, contrast: 1.08, glint: '#effaff', vig: 0.2, shadowExt: 18 },
  overcast: { az: 200, el: 38, sky: '#8a96a0', ground: '#6a7a6a', hemi: 1.35, sun: '#dfe4e8', sunI: 1.7, fog: '#a8b8c0', fogNear: 60, fogFar: 800,
    skyTop: '#5a6a7a', skyHor: '#b8c4cc', sat: 0.95, contrast: 1.06, glint: '#dfe8f0', vig: 0.22, shadowExt: 18 },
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
  museum: { az: 140, el: 38, sky: '#7a86b0', ground: '#5a5478', hemi: 2.2, sun: '#ffe8c8', sunI: 2.8, fog: '#4a5478', fogNear: 45, fogFar: 600,
    skyTop: '#3a4468', skyHor: '#7a86b0', sat: 1.0, contrast: 1.08, glint: '#ffe2a8', vig: 0.26, shadowExt: 14 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'brainprotect' || S.id === 'scanner' || S.id === 'weekendcost' || S.id === 'rest') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.8-5.6 m @ fov 34-38 (hero ~60%), CU ~3.2-4.4 m @ fov 28-32 (face 80%+), WS ~8.8-9.5 m @ fov 42-44.
// OFFICE (0,0,0): desk (0,0.78,-0.8), chairs (+-1.4,0,-0.6), wall calendar (0.6,2.0,-3.9),
//   window (-2.8,2.3,-4.4), plant (-3.2,0,-1.5), rug (0,0,0.8).
// HOME (45,0,0): sofa (45,0,-1.2), coffee table (45.7,0,0.85) + mug, floor lamp (43.2,0,-1.0),
//   wall planner (43.4,2.0,-4.4), rug (45,0,0.6).
// BRAINLAB (-45,0,0): brain pedestal (-45,0,-2.2) brain y 1.5, scanner arch (-45,0,-3.5) + bed,
//   desk with ball (-44,0,-2.0), shelves with jars (-46.9,0,-3.0), minis toss ball at z -1.0.
// LIBRARY (-90,0,0): tall shelves (-92.6/-87.4,0,-3.6), reading table (-90,0,-1.5),
//   big open "PICKLE" book (-90,1.03,-1.5), chart easel (-90,0,-2.2, 'guessed'/'reality' only).
// WEEKEND (90,0,0): bench (88,0,-1.5), path (90,0,-2), trees (+-4,0,-5), clock prop (90,1.6,-1.5).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(80, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  mouthyes: [K(81, 0, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(158, 0, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  familiar: [K(159, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(208, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  cover: [K(209, 0.6, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(306, 0.6, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  tired: [K(307, 45, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(373, 45, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  mouthsays: [K(374, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(462, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  why: [K(463, 0, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(505, 0, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  notweak: [K(506, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(553, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  brainprotect: [K(554, -45, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(679, -45, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  reason1: [K(680, -45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(726, -45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  insult: [K(727, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(791, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  trust: [K(792, 0.3, -1.0, 4.2, 1.7, 1.4, -1.0, 32), K(892, 0.3, -1.0, 4.0, 1.7, 1.4, -1.0, 32)],
  nosounds: [K(893, 0, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1002, 0, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  fearname: [K(1003, -90.25, -1.5, 5.4, 1.7, 1.6, -1.5, 34), K(1137, -90.25, -1.5, 5.2, 1.7, 1.6, -1.5, 34)],
  reason2: [K(1138, -45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1180, -45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  brainpain: [K(1181, -45.4, -2.0, 5.6, 1.7, 1.8, -2.0, 38), K(1294, -45.4, -2.0, 5.4, 1.7, 1.8, -2.0, 38)],
  scanner: [K(1295, -45, -3.5, 7.6, 2.2, 1.6, -3.5, 42), K(1407, -45, -3.5, 7.4, 2.2, 1.6, -3.5, 42)],
  ballstop: [K(1408, -45, -1.0, 6.0, 1.7, 1.3, -1.0, 38), K(1474, -45, -1.0, 5.8, 1.7, 1.3, -1.0, 38)],
  painareas: [K(1475, -45.4, -2.0, 5.6, 1.7, 1.8, -2.0, 38), K(1562, -45.4, -2.0, 5.4, 1.7, 1.8, -2.0, 38)],
  proof: [K(1563, -90, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1607, -90, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  pickleask: [K(1608, -90, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1722, -90, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  picklepage: [K(1723, -90, -1.5, 4.2, 1.7, 0.95, -1.5, 30), K(1818, -90, -1.5, 4.0, 1.7, 0.95, -1.5, 30)],
  guessed: [K(1819, -90, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1906, -90, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  reality: [K(1907, -90, -1.0, 4.4, 1.7, 1.6, -1.0, 32), K(1995, -90, -1.0, 4.2, 1.7, 1.6, -1.0, 32)],
  twist: [K(1996, 90, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2040, 90, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  tensec: [K(2041, 90, -1.5, 4.2, 1.7, 1.6, -1.5, 30), K(2124, 90, -1.5, 4.0, 1.7, 1.6, -1.5, 30)],
  weekendcost: [K(2125, 0, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(2202, 0, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  nexttime: [K(2203, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2292, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  fullsentence: [K(2293, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2366, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  respect: [K(2367, 0, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(2463, 0, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  rest: [K(2464, 90, -2, 8.8, 2.4, 2.0, -2, 44), K(2560, 90, -2, 8.4, 2.4, 2.0, -2, 44)],
};
const KICKS = [{ f: 1996, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'twist' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(307), flash(374), flash(554), flash(727), flash(1003), flash(1138), flash(1563), flash(1996), flash(2125), flash(2464));
  const OF = ['hook', 'mouthyes', 'familiar', 'cover', 'mouthsays', 'why', 'notweak', 'insult', 'trust', 'nosounds', 'weekendcost', 'nexttime', 'fullsentence', 'respect'];
  const HM = ['tired'];
  const BL = ['brainprotect', 'reason1', 'reason2', 'brainpain', 'scanner', 'ballstop', 'painareas'];
  const LB = ['fearname', 'proof', 'pickleask', 'picklepage', 'guessed', 'reality'];
  const WK = ['twist', 'tensec', 'rest'];
  if (OF.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (HM.includes(S.id)) c.shadowAt = [45, 1.5, 0];
  if (BL.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (LB.includes(S.id)) c.shadowAt = [-90, 1.5, 0];
  if (WK.includes(S.id)) c.shadowAt = [90, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['brainprotect', 'scanner', 'weekendcost', 'rest'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// wave: frame number — the brain overlay pulses and the tossed ball arcs (main.js).
export const worldAt = (f) => {
  const S = shotAt(f);
  return { wave: f };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'evening' ? '#ffd9a8' : S.light === 'night' ? '#c8d4ff' : S.light === 'sunset' ? '#ffd9a8' : S.light === 'overcast' ? '#e8e8e8' : S.light === 'torch' ? '#ffd9a0' : '#ffffff';
  const traveller = (o, pos = [0, 0, 0.5], extra = {}) => out.push(R(T, 'traveller', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const coworker = (o, pos = [0.9, 0, 0.5], extra = {}) => out.push(R(T, 'diplomat', { seed: 6, blink: blinkAt(f, 6), ...idle(f, 6), ...o }, pos, { tint, ...extra }));
  const scientist = (o, pos = [-45, 0, 0.5], extra = {}) => out.push(R(T, 'archaeologist', { seed: 7, blink: blinkAt(f, 7), ...idle(f, 7), ...o }, pos, { tint, ...extra }));
  const librarian = (o, pos = [-90, 0, 0.5], extra = {}) => out.push(R(T, 'civB', { seed: 8, blink: blinkAt(f, 8), ...idle(f, 8), ...o }, pos, { tint, ...extra }));
  const mini = (who, seed, pos, o = {}) => out.push(R(T, who, { seed, blink: blinkAt(f, seed), ...idle(f, seed), ...o }, pos, { tint, s: 0.45 }));
  switch (S.id) {
    case 'hook': {
      // determined, arms crossed, head shake f12-68
      const shake = f >= 12 && f <= 68 ? 6 * Math.sin((f - 12) / 56 * Math.PI * 3) : 0;
      traveller({ expr: 'stern', R: 'cross', L: 'cross', look: 0.3, headTilt: q(shake, 1) });
      break;
    }
    case 'mouthyes': {
      traveller({ expr: 'shock', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 });
      break;
    }
    case 'familiar': {
      traveller({ expr: 'squint', R: 'up', L: 'up', look: 0.3 });
      coworker({ expr: 'grin', R: 'hang', L: 'hang', look: 0.3 }, [0.5, 0, 0.5]);
      break;
    }
    case 'cover': {
      // coworker points at the wall calendar (0.6, 2.0, -3.9); hero listens
      traveller({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-0.1, 0, 0.5]);
      coworker({ expr: 'smile', R: 'up', L: 'hang', look: 0.5 }, [0.85, 0, 0.5]);
      break;
    }
    case 'tired': {
      // slumped in front of the sofa, droopy eyes
      traveller({ expr: 'dazed', R: 'hang', L: 'hang', look: 0.1, headTilt: 10, tilt: 5 }, [45, 0, 0.5]);
      break;
    }
    case 'mouthsays': {
      traveller({ expr: 'smile', R: 'thumb', L: 'hang', look: 0.4 }, [-0.4, 0, 0.5]);
      coworker({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15 }, [0.4, 0, 0.5]);
      break;
    }
    case 'why': {
      traveller({ expr: 'squint', R: 'cheek', L: 'hang', look: 0.4, headTilt: -8 });
      break;
    }
    case 'notweak': {
      // hand on chest, head shake f515-545
      const shake = f >= 515 && f <= 545 ? 6 * Math.sin((f - 515) / 30 * Math.PI * 3) : 0;
      traveller({ expr: 'stern', R: 'belly', L: 'hang', look: 0.3, headTilt: q(shake, 1) });
      break;
    }
    case 'brainprotect': {
      // both stand AT the brain pedestal's depth (z -2.2), flanking the brain model —
      // hero moved further left: at -45.6 the brain covered half his face (Sheet A)
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [-46.3, 0, -2.2]);
      scientist({ expr: 'smile', R: 'point', L: 'hang', look: 0.5 }, [-44.2, 0, -2.2]);
      break;
    }
    case 'reason1': {
      traveller({ expr: 'smile', R: 'up', L: 'hang', look: 0.4 }, [-45.4, 0, 0.5]);
      scientist({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3, headTilt: q(4 * Math.sin(f * 0.3), 1) }, [-44.6, 0, 0.5]);
      break;
    }
    case 'insult': {
      traveller({ expr: 'pained', R: 'hang', L: 'hang', look: 0.3 }, [-0.4, 0, 0.5]);
      coworker({ expr: 'pained', R: 'hang', L: 'hang', look: 0.3, headTilt: 6, tilt: -4 }, [0.4, 0, 0.5]);
      break;
    }
    case 'trust': {
      // face each other at the look depth (z -1.0); card floats above, clear of heads
      traveller({ expr: 'smile', R: 'hang', L: 'hang', look: 0.4 }, [0, 0, -1.0]);
      coworker({ expr: 'smile', R: 'belly', L: 'hang', look: 0.4 }, [0.6, 0, -1.0]);
      break;
    }
    case 'nosounds': {
      traveller({ expr: 'pained', R: 'up', L: 'hang', look: 0.3 }, [-0.45, 0, 0.5]);
      coworker({ expr: 'shock', R: 'hang', L: 'hang', look: 0.3, headTilt: 5, tilt: -5 }, [0.55, 0, 0.5]);
      break;
    }
    case 'fearname': {
      // hero points at the anxiety book card; card centre x -90, hero clear of its text
      traveller({ expr: 'grin', R: 'point', L: 'hang', look: 0.4 }, [-90.5, 0, -1.5]);
      break;
    }
    case 'reason2': {
      traveller({ expr: 'smile', R: 'up', L: 'up', look: 0.4 }, [-45.4, 0, 0.5]);
      scientist({ expr: 'smile', R: 'point', L: 'hang', look: 0.5 }, [-44.6, 0, 0.5]);
      break;
    }
    case 'brainpain': {
      // hero beside the brain at its depth (z -2.2); red overlay pulses (worldState)
      // hero at -45.5 was half cut at the frame edge (Sheet A) — moved left, camera widened
      traveller({ expr: 'pained', R: 'hang', L: 'hang', look: 0.3, headTilt: 6 }, [-45.9, 0, -2.2]);
      break;
    }
    case 'scanner': {
      // two minis toss the ball at z -1.0; no scientist here — at the arch he was
      // sliced by the pillar (Sheet B) and the brain + ball game carry the shot
      mini('civA', 11, [-45.8, 0, -1.0], { expr: 'grin', R: 'up', L: 'hang' });
      mini('civC', 12, [-44.2, 0, -1.0], { expr: 'smile', R: 'up', L: 'hang' });
      break;
    }
    case 'ballstop': {
      // hero mini left out, arms out; ball freezes mid-air at f1440 (worldState)
      mini('traveller', 10, [-45.95, 0, -1.0], { expr: 'pained', R: 'up', L: 'up' });
      mini('civA', 11, [-45.3, 0, -1.0], { expr: 'neutral', R: 'up', L: 'hang' });
      mini('civC', 12, [-44.5, 0, -1.0], { expr: 'neutral', R: 'up', L: 'hang' });
      break;
    }
    case 'painareas': {
      // hero at -45.9 (was -45.5, half cut at the frame edge in Sheet A); camera widened
      traveller({ expr: 'pained', R: 'point', L: 'hang', look: 0.4 }, [-45.9, 0, -2.2]);
      break;
    }
    case 'proof': {
      traveller({ expr: 'smile', R: 'up', L: 'hang', look: 0.4 }, [-90.4, 0, 0.5]);
      librarian({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3, headTilt: q(4 * Math.sin(f * 0.3), 1) }, [-89.6, 0, 0.5]);
      break;
    }
    case 'pickleask': {
      // librarian reaches toward the big book on the reading table (z -1.5); hero watches
      traveller({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-90.5, 0, 0.5]);
      librarian({ expr: 'neutral', R: 'reach', L: 'hang', look: 0.4, lift: 0.6 }, [-89.5, 0, 0.5]);
      break;
    }
    case 'picklepage': break; // prop only: open book, page reads "PICKLE" in red pen
    case 'guessed': {
      traveller({ expr: 'squint', R: 'up', L: 'up', look: 0.3 }, [-90.4, 0, 0.5]);
      librarian({ expr: 'smile', R: 'up', L: 'hang', look: 0.4 }, [-89.6, 0, 0.5]);
      break;
    }
    case 'reality': break; // prop only: chart easel + "REALITY: 64%" card
    case 'twist': {
      traveller({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 3 }, [90, 0, 0.5]);
      break;
    }
    case 'tensec': break; // prop only: park clock, second hand at 10 seconds
    // (hero removed — at 89.55 he was half cut at the left frame edge in Sheet A)
    case 'weekendcost': {
      // hero alone, slumped at the desk (front edge z -0.3), calendar behind
      traveller({ expr: 'dazed', R: 'hang', L: 'hang', look: 0.2, headTilt: 10, tilt: 5 }, [0, 0, -0.1]);
      break;
    }
    case 'nexttime': {
      traveller({ expr: 'stern', R: 'up', L: 'hang', look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'fullsentence': {
      // coworker surprised, then nods from f2330 on
      traveller({ expr: 'stern', R: 'up', L: 'hang', look: 0.4 }, [-0.3, 0, 0.5]);
      coworker({ expr: f < 2330 ? 'shock' : 'smile', R: 'hang', L: 'hang', look: 0.3, headTilt: f < 2330 ? 0 : q(4 * Math.sin(f * 0.3), 1) }, [0.5, 0, 0.5]);
      break;
    }
    case 'respect': {
      // handshake: hero reaches right, coworker reaches left
      traveller({ expr: 'grin', R: 'reach', L: 'hang', look: 0.4, lift: 0.3 }, [-0.4, 0, 0.5]);
      coworker({ expr: 'grin', R: 'hang', L: 'reach', look: 0.4, lift: 0.3 }, [0.4, 0, 0.5]);
      break;
    }
    case 'rest': {
      // hero walks free down the path (z 0.5 -> -0.9), waving
      const w = walk(f, 2464);
      traveller({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15, step: w.phase }, [90, 0, 0.5 - w.dist * 0.4]);
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
// FX Y rule: design centre (dy 500) lands at mesh.y + scale*1.07,
// so every FX y = targetCentreY - scale*1.07.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'cover') {
    // above the wall calendar (0.6, 2.0, -3.9); hero at x -0.1, clear of the text
    out.push(FX('saturday', (p) => T.fxBig(p, 'SATURDAY'), [0.6, 2.30, -2.0], 0.65));
  }
  if (S.id === 'trust') {
    // card centre y 2.4 (box 2.02..2.78), above both heads, inside the CU frame
    out.push(FX('trust', (p) => T.fxBig(p, 'I TRUST YOU'), [0.3, 1.76, -2.0], 0.6));
  }
  if (S.id === 'nosounds') {
    // hero at x -0.45: text lines sit at y 2.94/3.11, well above his head
    out.push(FX('nosounds', (p) => T.fxBig(p, 'NO SOUNDS LIKE', "'I DON'T TRUST YOU'"), [0, 2.30, -2.0], 0.65));
  }
  if (S.id === 'fearname') {
    // book-cover card, centre y 1.6 at the look point; hero at x -90.5, clear of "INSINUATION"
    out.push(FX('anxiety', (p) => T.fxAnxiety(p), [-90, 0.85, -1.5], 0.7));
  }
  if (S.id === 'painareas') {
    // small card above the brain (top 2.0); centre y 2.45, box 2.16..2.73, inside the CU frame
    out.push(FX('painareas', (p) => T.fxBig(p, 'SAME AREAS', 'AS PHYSICAL PAIN'), [-45, 1.97, -2.0], 0.45));
  }
  if (S.id === 'guessed') {
    // above the chart easel; hero shrugs at x -90.4, clear of the text
    out.push(FX('guessed', (p) => T.fxBig(p, 'GUESSED: 28%'), [-90, 2.30, -2.0], 0.65));
  }
  if (S.id === 'reality') {
    // card at the chart's depth (z -1.0), centre y 2.3; box 1.88..2.70, inside the CU frame
    out.push(FX('reality', (p) => T.fxBig(p, 'REALITY: 64%', 'SAID YES'), [-90, 1.60, -1.0], 0.65));
  }
  return out;
};

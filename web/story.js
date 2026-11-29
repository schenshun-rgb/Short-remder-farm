// Shot plan for "Why Does Scrolling Your Phone Feel Fast but Studying Feels Slow?" (#15)
// Narration: Brian, 219 words, script.txt. REGENERATED 2026-11-29 (original 87.632 s voice.mp3
// was overwritten by a template-copy accident; same script, same voice/settings).
// REAL 86.192 s, TOTAL = 2586 frames (30 fps). NEVER over 90 s.
// Timing fitted 2026-11-29 to work/phrases.json (50 phrases, silence-align cost 2.68).
// SHOTS are CONTIGUOUS (b+1 = next a): shotAt falls back to the LAST shot in a gap, so gaps
// would flash the payoff scene — never leave a gap. Every cut lands on a phrase pause.
// Real phrase starts (f = round(s*30)):
// 0 f0 scroll-ten | 1 f74 study-day | 2 f156 what-going | 3 f203 no-sense |
// 4 f272 no-organ | 5 f314 eyes-light | 6 f357 ears-sound | 7 f402 but-minutes |
// 8 f434 build-them | 9 f486 clock-head | 10 f547 ticks-watch | 11 f620 watch-drags |
// 12 f706 ignore-it | 13 f730 hours-vanish | 14 f777 open-phone | 15 f815 joke |
// 16 f843 dance | 17 f876 cat | 18 f907 ad | 19 f945 every-second |
// 20 f971 grabs-attention | 21 f1040 brain-busy | 22 f1087 choosing | 23 f1119 reacting |
// 24 f1151 swiping | 25 f1193 nothing-left | 26 f1270 clock-quiet | 27 f1324 collapses |
// 28 f1400 opposite | 29 f1453 one-page | 30 f1515 nothing-new | 31 f1592 drifts-back |
// 32 f1651 tick1 | 33 f1678 tick2 | 34 f1706 tick3 | 35 f1740 counted |
// 36 f1787 feels-long | 37 f1847 TWIST gone-twice | 38 f1946 in-moment | 39 f1974 never-counted |
// 40 f2022 nothing-stuck | 41 f2076 dozens | 42 f2125 landmark | 43 f2195 nothing-happened |
// 44 f2235 fix-landmarks | 45 f2286 short-bursts | 46 f2342 real-break | 47 f2393 remember |
// 48 f2464 time-flies | 49 f2521 stops-counting.
// TOTAL 2586 (last phrase ends f2574, 12-frame tail).
// FACTS (verified by web search, LMU Munich MSense Lab / Prof. Zhuanghua Shi, preliminary
// study under peer review — frame numbers as a lab finding, not settled fact): the brain has
// no time organ; internal clock = pacemaker-accumulator model (Zakay & Block), ticks only
// while attention watches it; in the lab a 60-second scrolling block felt like ~28 seconds,
// passive watching ~31s, a static image ~39s; studying leaves attention free to watch the
// clock so every minute is counted; in retrospect scrolling leaves almost no memory
// landmarks, so the hour collapses in memory too — "your phone steals time twice".
// Sets: BEDROOM (0,0,0) night | STUDY (45,0,0) day | CLOCKWORK (-45,0,0) night/torch |
// PARK (90,0,0) golden -> sunset. 4 sets, lights change per shot group.
// Camera: MS = 4.8-5.6 m @ fov 34-38 (hero ~60%), CU = 3.2-4.4 m @ fov 28-32,
// WS = 8.8-9.5 m @ fov 42-44. MS rule: subject x within ~0.8 m of camera look x at 5 m.
// FX cards: camera looks at the card centre, FX y = centreY - s*1.07. Flash cuts on set jumps only.
// LESSONS (from #13/#14 Sheets — apply, do not re-learn):
// - NEVER trust traveller()/etc default pos for a non-BEDROOM set — pass the set pos explicitly.
// - When the camera looks at a background prop (look z well behind the actors), actors must stand
//   AT the prop's depth, not at z 0.5 — otherwise they are giant and blurred (focus is at look distance).
// - For any FX card with a hero in front of it, check the card's text lines, not just the hero
//   (occlusion trap: hero hid AUSTRALIA/AMERICA on the fourlands card in #13).
// - 1 m = ~506 px at fov 38 depth in this vertical frame; keep actors/cards clear of frame edges.
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2586, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 73, light: 'night' },
  { id: 'studyhour', a: 74, b: 155, light: 'day' },
  { id: 'whatgoing', a: 156, b: 202, light: 'day' },
  { id: 'nosense', a: 203, b: 271, light: 'night' },
  { id: 'noorgan', a: 272, b: 343, light: 'night' },
  { id: 'earsminutes', a: 344, b: 433, light: 'night' },
  { id: 'buildthem', a: 434, b: 485, light: 'night' },
  { id: 'clockhead', a: 486, b: 546, light: 'night' },
  { id: 'tickswatch', a: 547, b: 619, light: 'night' },
  { id: 'watchdrags', a: 620, b: 705, light: 'day' },
  { id: 'ignorevanish', a: 706, b: 776, light: 'night' },
  { id: 'openphone', a: 777, b: 814, light: 'night' },
  { id: 'jokedance', a: 815, b: 875, light: 'night' },
  { id: 'catad', a: 876, b: 944, light: 'night' },
  { id: 'grabs', a: 945, b: 1039, light: 'night' },
  { id: 'brainbusy', a: 1040, b: 1086, light: 'night' },
  { id: 'choosingswipe', a: 1087, b: 1192, light: 'night' },
  { id: 'nothingleft', a: 1193, b: 1269, light: 'night' },
  { id: 'clockquiet', a: 1270, b: 1323, light: 'night' },
  { id: 'collapses', a: 1324, b: 1399, light: 'night' },
  { id: 'opposite', a: 1400, b: 1452, light: 'day' },
  { id: 'onepage', a: 1453, b: 1514, light: 'day' },
  { id: 'nothingnew', a: 1515, b: 1591, light: 'day' },
  { id: 'driftsback', a: 1592, b: 1650, light: 'day' },
  { id: 'ticks', a: 1651, b: 1739, light: 'day' },
  { id: 'counted', a: 1740, b: 1786, light: 'day' },
  { id: 'feelslong', a: 1787, b: 1846, light: 'day' },
  { id: 'twist', a: 1847, b: 1945, light: 'golden' },
  { id: 'nevercounted', a: 1946, b: 2021, light: 'night' },
  { id: 'nothingstuck', a: 2022, b: 2075, light: 'night' },
  { id: 'dozens', a: 2076, b: 2124, light: 'night' },
  { id: 'landmark', a: 2125, b: 2194, light: 'golden' },
  { id: 'nothinghappened', a: 2195, b: 2234, light: 'golden' },
  { id: 'fix', a: 2235, b: 2285, light: 'golden' },
  { id: 'bursts', a: 2286, b: 2341, light: 'day' },
  { id: 'realbreak', a: 2342, b: 2392, light: 'golden' },
  { id: 'remember', a: 2393, b: 2463, light: 'golden' },
  { id: 'timeflies', a: 2464, b: 2520, light: 'sunset' },
  { id: 'stopscounting', a: 2521, b: 2585, light: 'sunset' },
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
  if (S.id === 'nosense' || S.id === 'clockhead' || S.id === 'collapses' || S.id === 'timeflies' || S.id === 'stopscounting') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.8-5.6 m @ fov 34-38 (hero ~60%), CU ~3.2-4.4 m @ fov 28-32 (face 80%+), WS ~8.8-9.5 m @ fov 42-44.
// BEDROOM (0,0,0): bed (0,0,-1.2), nightstand (-2.2,0,-1.5) + lamp, window (-2.8,2.3,-4.4) moon,
//   wall clock (2.2,2.0,-4.4, fades in 'ignorevanish'), rug (0,0,0.8), phone prop (0.15,1.15,0.2).
// STUDY (45,0,0): desk (45,0.78,-0.8), chair (45,0,-0.1), wall clock (45,2.0,-4.4) + second hand,
//   window (42.2,2.3,-4.4) day, bookshelf (47.6,0,-3.6), open book "PAGE 1" (45,1.03,-1.5),
//   kitchen timer (45.6,0.9,-0.7, 'bursts' only), rug (45,0,0.8).
// CLOCKWORK (-45,0,0): giant clock face (-45,2.2,-3.5) r1.3, gears (-45.9/-44.1,1.6,-3.2),
//   pendulum (-45,0,-2.6) swings, brass floor, feed cards drift (shots 30-31).
// PARK (90,0,0): bench (88,0,-1.5), path (90,0,-2), trees (+-4,0,-5), landmark map easel (90,0,-2.2).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  hook: [K(0, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(73, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  studyhour: [K(74, 45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(155, 45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  whatgoing: [K(156, 45, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(202, 45, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  nosense: [K(203, -45, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(271, -45, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  noorgan: [K(272, -45.55, -2.0, 4.4, 1.7, 1.8, -2.0, 32), K(343, -45.55, -2.0, 4.2, 1.7, 1.8, -2.0, 32)],
  earsminutes: [K(344, -45.55, -2.0, 4.4, 1.7, 1.8, -2.0, 32), K(433, -45.55, -2.0, 4.2, 1.7, 1.8, -2.0, 32)],
  buildthem: [K(434, -45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(485, -45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  clockhead: [K(486, -45, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(546, -45, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  tickswatch: [K(547, -45.55, -2.0, 4.4, 1.7, 1.8, -2.0, 32), K(619, -45.55, -2.0, 4.2, 1.7, 1.8, -2.0, 32)],
  watchdrags: [K(620, 45, -1.5, 4.2, 1.7, 1.6, -1.5, 30), K(705, 45, -1.5, 4.0, 1.7, 1.6, -1.5, 30)],
  ignorevanish: [K(706, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(776, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  openphone: [K(777, 0.15, 0.85, 3.6, 1.7, 1.2, 0.85, 30), K(814, 0.15, 0.85, 3.4, 1.7, 1.2, 0.85, 30)],
  jokedance: [K(815, 0.15, 0.85, 3.6, 1.7, 1.2, 0.85, 30), K(875, 0.15, 0.85, 3.4, 1.7, 1.2, 0.85, 30)],
  catad: [K(876, 0.15, 0.85, 3.6, 1.7, 1.2, 0.85, 30), K(944, 0.15, 0.85, 3.4, 1.7, 1.2, 0.85, 30)],
  grabs: [K(945, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1039, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  brainbusy: [K(1040, -45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1086, -45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  choosingswipe: [K(1087, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1192, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  nothingleft: [K(1193, -45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1269, -45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  clockquiet: [K(1270, -45.55, -2.0, 4.4, 1.7, 1.8, -2.0, 32), K(1323, -45.55, -2.0, 4.2, 1.7, 1.8, -2.0, 32)],
  collapses: [K(1324, -45, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(1399, -45, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  opposite: [K(1400, 45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1452, 45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  onepage: [K(1453, 45, -1.5, 4.2, 1.7, 0.95, -1.5, 30), K(1514, 45, -1.5, 4.0, 1.7, 0.95, -1.5, 30)],
  nothingnew: [K(1515, 45, 0.5, 5.6, 1.7, 1.3, 0.5, 38), K(1591, 45, 0.5, 5.4, 1.7, 1.3, 0.5, 38)],
  driftsback: [K(1592, 45, -1.5, 4.2, 1.7, 1.6, -1.5, 30), K(1650, 45, -1.5, 4.0, 1.7, 1.6, -1.5, 30)],
  ticks: [K(1651, 45, -1.5, 4.2, 1.7, 1.6, -1.5, 30), K(1739, 45, -1.5, 4.0, 1.7, 1.6, -1.5, 30)],
  counted: [K(1740, 45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1786, 45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  feelslong: [K(1787, 45, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(1846, 45, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  twist: [K(1847, 90, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1945, 90, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  nevercounted: [K(1946, -45.55, -2.0, 4.4, 1.7, 1.8, -2.0, 32), K(2021, -45.55, -2.0, 4.2, 1.7, 1.8, -2.0, 32)],
  nothingstuck: [K(2022, -45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2075, -45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  dozens: [K(2076, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2124, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  landmark: [K(2125, 90, -2.2, 4.2, 1.7, 1.6, -2.2, 30), K(2194, 90, -2.2, 4.0, 1.7, 1.6, -2.2, 30)],
  nothinghappened: [K(2195, 90, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2234, 90, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  fix: [K(2235, 90, -2.2, 4.2, 1.7, 1.6, -2.2, 30), K(2285, 90, -2.2, 4.0, 1.7, 1.6, -2.2, 30)],
  bursts: [K(2286, 45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2341, 45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  realbreak: [K(2342, 90, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2392, 90, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  remember: [K(2393, 90, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(2463, 90, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  timeflies: [K(2464, 90, -2, 8.8, 2.4, 2.0, -2, 44), K(2520, 90, -2, 8.4, 2.4, 2.0, -2, 44)],
  stopscounting: [K(2521, 90, -2, 8.8, 2.4, 2.0, -2, 44), K(2585, 90, -2, 8.4, 2.4, 2.0, -2, 44)],
};
const KICKS = [{ f: 1847, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'twist' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(203), flash(620), flash(706), flash(1040), flash(1400), flash(1847), flash(1946), flash(2076), flash(2125), flash(2286), flash(2342));
  const BD = ['hook', 'ignorevanish', 'openphone', 'jokedance', 'catad', 'grabs', 'choosingswipe', 'dozens'];
  const ST = ['studyhour', 'whatgoing', 'watchdrags', 'opposite', 'onepage', 'nothingnew', 'driftsback', 'ticks', 'counted', 'feelslong', 'bursts'];
  const CW = ['nosense', 'noorgan', 'earsminutes', 'buildthem', 'clockhead', 'tickswatch', 'brainbusy', 'nothingleft', 'clockquiet', 'collapses', 'nevercounted', 'nothingstuck'];
  const PK = ['twist', 'landmark', 'nothinghappened', 'fix', 'realbreak', 'remember', 'timeflies', 'stopscounting'];
  if (BD.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (ST.includes(S.id)) c.shadowAt = [45, 1.5, 0];
  if (CW.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (PK.includes(S.id)) c.shadowAt = [90, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['nosense', 'clockhead', 'collapses', 'timeflies', 'stopscounting'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// wave: frame number — gears spin, pendulum swings, clock shrinks, feed swaps (main.js).
export const worldAt = (f) => {
  const S = shotAt(f);
  return { wave: f };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'evening' ? '#ffd9a8' : S.light === 'night' ? '#c8d4ff' : S.light === 'sunset' ? '#ffd9a8' : S.light === 'overcast' ? '#e8e8e8' : S.light === 'torch' ? '#ffd9a0' : '#ffffff';
  const hero = (o, pos = [0, 0, 0.5], extra = {}) => out.push(R(T, 'traveller', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': {
      // sits on the bed edge, scrolling: eyes down, slight smile, thumb taps
      hero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.1, headTilt: 8, tilt: 4 }, [0, 0, 0.5]);
      break;
    }
    case 'studyhour': {
      // slumped at the desk, head on the book, droopy eyes
      hero({ expr: 'dazed', R: 'hang', L: 'hang', look: 0.1, headTilt: 10, tilt: 5 }, [45, 0, 0.5]);
      break;
    }
    case 'whatgoing': {
      hero({ expr: 'squint', R: 'cheek', L: 'hang', look: 0.4, headTilt: -8 }, [45, 0, 0.5]);
      break;
    }
    case 'nosense': {
      // stands AT the giant clock's depth (z -2.5), pointing up at it
      hero({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [-45.6, 0, -2.5]);
      break;
    }
    case 'noorgan': {
      // beside the gears at their depth (z -2.0), points at them, eye wide
      hero({ expr: 'shock', R: 'point', L: 'hang', look: 0.4 }, [-45.6, 0, -2.0]);
      break;
    }
    case 'earsminutes': {
      // cups ear, then shrugs at "But minutes?"
      hero({ expr: f < 402 ? 'neutral' : 'squint', R: f < 402 ? 'cheek' : 'up', L: f < 402 ? 'hang' : 'up', look: 0.4 }, [-45.6, 0, -2.0]);
      break;
    }
    case 'buildthem': {
      hero({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [-45.4, 0, 0.5]);
      break;
    }
    case 'clockhead': {
      hero({ expr: 'smile', R: 'up', L: 'hang', look: 0.4 }, [-45.6, 0, -2.5]);
      break;
    }
    case 'tickswatch': {
      hero({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.4, headTilt: q(4 * Math.sin(f * 0.2), 1) }, [-45.6, 0, -2.0]);
      break;
    }
    case 'watchdrags': break; // prop only: wall clock
    case 'ignorevanish': {
      hero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.1, headTilt: 8, tilt: 4 }, [0, 0, 0.5]);
      break;
    }
    case 'openphone': {
      // holds the phone up toward the camera (phone prop at z 0.2, hero behind it at z 0.5)
      hero({ expr: 'grin', R: 'up', L: 'hang', look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'jokedance': {
      hero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.2, headTilt: q(3 * Math.sin(f * 0.25), 1) }, [0, 0, 0.5]);
      break;
    }
    case 'catad': {
      // eyeroll at the ad (f >= 907)
      hero({ expr: f < 907 ? 'grin' : 'squint', R: 'hang', L: 'hang', look: 0.2, headTilt: f < 907 ? 0 : 6 }, [0, 0, 0.5]);
      break;
    }
    case 'grabs': {
      // swiping fast: thumb flicks, head bobs with each new card
      hero({ expr: 'grin', R: 'up', L: 'hang', look: 0.3, wv: f * 0.2 }, [0, 0, 0.5]);
      break;
    }
    case 'brainbusy': {
      hero({ expr: 'shock', R: 'up', L: 'up', look: 0.4 }, [-45.4, 0, 0.5]);
      break;
    }
    case 'choosingswipe': {
      // three swipes: arm flicks on the phrase starts (f1087/1119/1151)
      const flick = (f >= 1087 && f < 1105) || (f >= 1119 && f < 1137) || (f >= 1151 && f < 1169) ? 1 : 0;
      hero({ expr: 'grin', R: 'up', L: 'hang', look: 0.3, wv: flick ? f * 0.3 : 0 }, [0, 0, 0.5]);
      break;
    }
    case 'nothingleft': {
      // reaches toward the clock, gears slowing
      hero({ expr: 'pained', R: 'reach', L: 'hang', look: 0.4, lift: 0.5 }, [-45.4, 0, 0.5]);
      break;
    }
    case 'clockquiet': {
      // listens: hand to ear, head tilted at the silent clock
      hero({ expr: 'neutral', R: 'cheek', L: 'hang', look: 0.4, headTilt: -6 }, [-45.6, 0, -2.0]);
      break;
    }
    case 'collapses': {
      hero({ expr: 'shock', R: 'up', L: 'up', look: 0.5 }, [-45.6, 0, -2.5]);
      break;
    }
    case 'opposite': {
      hero({ expr: 'stern', R: 'up', L: 'hang', look: 0.4 }, [44.6, 0, 0.5]);
      break;
    }
    case 'onepage': break; // prop only: open book, page reads "PAGE 1"
    case 'nothingnew': {
      hero({ expr: 'squint', R: 'hang', L: 'hang', look: 0.2, headTilt: 6 }, [45, 0, 0.5]);
      break;
    }
    case 'driftsback': break; // prop only: wall clock (hero in the foreground was a giant blurry blob)
    case 'ticks': break; // prop only: wall clock, second hand ticks 3x
    case 'counted': {
      hero({ expr: 'smile', R: 'up', L: 'hang', look: 0.4, headTilt: q(4 * Math.sin(f * 0.3), 1) }, [45, 0, 0.5]);
      break;
    }
    case 'feelslong': {
      hero({ expr: 'dazed', R: 'hang', L: 'hang', look: 0.2, headTilt: 8, tilt: 3 }, [45, 0, 0.5]);
      break;
    }
    case 'twist': {
      // turns to camera, finger up, squint — music stops, sting, push-in
      hero({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 3 }, [90, 0, 0.5]);
      break;
    }
    case 'nevercounted': {
      hero({ expr: 'squint', R: 'up', L: 'hang', look: 0.3 }, [-45.6, 0, -2.0]);
      break;
    }
    case 'nothingstuck': {
      hero({ expr: 'pained', R: 'hang', L: 'hang', look: 0.3, headTilt: 6 }, [-45.4, 0, 0.5]);
      break;
    }
    case 'dozens': {
      hero({ expr: 'smile', R: 'up', L: 'hang', look: 0.2, wv: f * 0.2 }, [0, 0, 0.5]);
      break;
    }
    case 'landmark': break; // prop only: landmark map (hero at the board's depth was hidden behind it)
    case 'nothinghappened': {
      hero({ expr: 'squint', R: 'up', L: 'up', look: 0.3 }, [90, 0, 0.5]);
      break;
    }
    case 'fix': break; // prop only: landmark map with red X marks appearing
    case 'bursts': {
      // sets the kitchen timer on the desk, grins
      hero({ expr: 'grin', R: 'reach', L: 'hang', look: 0.4, lift: 0.3 }, [45.4, 0, 0.5]);
      break;
    }
    case 'realbreak': {
      // stretches on the bench, eyes closed, smile
      hero({ expr: 'smile', R: 'up', L: 'up', look: 0.1, headTilt: -6, tilt: -4 }, [88.5, 0, -1.5]);
      break;
    }
    case 'remember': {
      hero({ expr: 'grin', R: 'hang', L: 'hang', look: 0.4 }, [90, 0, 0.5]);
      break;
    }
    case 'timeflies': {
      // walks down the path (z 0.5 -> -0.9), waving
      const w = walk(f, 2464);
      hero({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15, step: w.phase }, [90, 0, 0.5 - w.dist * 0.4]);
      break;
    }
    case 'stopscounting': {
      const w = walk(f, 2521);
      hero({ expr: 'grin', R: 'wave', L: 'hang', look: 0.4, wv: f * 0.15, step: w.phase }, [90, 0, 0.5 - w.dist * 0.4]);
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
  if (S.id === 'nosense') {
    // above the giant clock; hero at x -45.6, clear of the text
    out.push(FX('nosense', (p) => T.fxBig(p, 'NO SENSE', 'FOR TIME'), [-45, 3.05, -2.0], 0.55));
  }
  if (S.id === 'buildthem') {
    out.push(FX('buildthem', (p) => T.fxBig(p, 'YOUR BRAIN', 'BUILDS THEM'), [-45, 2.30, -2.0], 0.70));
  }
  if (S.id === 'collapses') {
    // above the shrinking clock; hero at x -45.6, clear of the text
    out.push(FX('collapses', (p) => T.fxBig(p, 'AN HOUR', 'INTO 10 MINUTES'), [-45, 3.05, -2.0], 0.65));
  }
  if (S.id === 'twist') {
    // the payoff card: "GONE TWICE" above the hero, inside the push-in frame
    out.push(FX('twice', (p) => T.fxBig(p, 'GONE TWICE'), [90, 2.00, -2.0], 0.65));
  }
  if (S.id === 'nothingstuck') {
    out.push(FX('nothingstuck', (p) => T.fxBig(p, 'NOTHING STUCK'), [-45, 2.30, -2.0], 0.65));
  }
  if (S.id === 'fix') {
    out.push(FX('fix', (p) => T.fxBig(p, 'THE FIX IS', 'LANDMARKS'), [90, 2.30, -2.0], 0.65));
  }
  return out;
};

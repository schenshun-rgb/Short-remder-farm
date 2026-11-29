// Shot plan for "Why Do We Remember Bad Things More Than Good Things?" (#16)
// Narration: Brian, 245 words, script.txt. voice.mp3 84.520635 s, natural pace, NO speed-up.
// TOTAL = 2536 frames (30 fps). NEVER over 90 s.
// Timing fitted 2026-11-29 to work/phrases.json (37 phrases, silence-align cost 3.45).
// SHOTS are CONTIGUOUS (b+1 = next a): shotAt falls back to the LAST shot in a gap, so gaps
// would flash the payoff scene — never leave a gap. Every cut lands on a phrase pause.
// Real phrase starts (f = round(s*30)):
// 0 f0 ten-people | 1 f81 one-person | 2 f145 guess-which | 3 f209 not-mean |
// 4 f270 careful | 5 f322 negativity | 6 f415 oldest | 7 f521 danger |
// 8 f626 berries | 9 f687 tasty | 10 f760 simple-rule | 11 f827 bad-news-first |
// 12 f883 amygdala | 13 f1050 hurts | 14 f1082 embarrasses | 15 f1115 rings-bell |
// 16 f1151 tells-memory | 17 f1208 hippocampus | 18 f1244 write-ink | 19 f1287 not-pencil |
// 20 f1327 hormones | 21 f1380 glue | 22 f1474 clumsy | 23 f1596 happy-summer |
// 24 f1688 study | 25 f1732 fans-asked | 26 f1807 losers | 27 f1943 stuck-harder |
// 28 f2005 next-time | 29 f2094 remember-this | 30 f2133 not-broken | 31 f2182 guard-dog |
// 32 f2294 good-news | 33 f2345 train-it | 34 f2385 pause | 35 f2415 three-good |
// 36 f2478 rest.
// TOTAL 2536 (last phrase ends f2525, 11-frame tail).
// FACTS (verified by web search, frame as established psychology, not legend): negativity
// bias — the brain weights negative information more heavily than positive of equal size
// (missing a threat was historically costlier than missing a reward); the amygdala
// (almond-shaped alarm) boosts encoding into long-term memory via the hippocampus —
// "write it down in ink, not pencil"; stress hormones act like glue; Kensinger & Schacter
// 2006: after the 2004 Red Sox-Yankees series, fans of the LOSING team remembered more
// detail, more accurately, than fans of the winners; one critical comment can outweigh
// many compliments; losses are felt more intensely than equivalent gains (Kahneman &
// Tversky 1979); payoff: the brain is a guard dog barking at shadows — pause, name
// three good things, let the guard dog rest.
// Sets: LIVING (0,0,0) night | SAVANNA (45,0,0) day | BRAIN (90,0,0) night-blue |
// STADIUM (-45,0,0) golden | PARK (135,0,0) golden -> sunset. 5 sets, lights change per shot group.
// Camera: MS = 4.8-5.6 m @ fov 34-38 (hero ~60%), CU = 3.2-4.4 m @ fov 28-32,
// WS = 8.8-9.5 m @ fov 42-44. MS rule: subject x within ~0.8 m of camera look x at 5 m.
// FX cards: camera looks at the card centre, FX y = centreY - s*1.07. Flash cuts on set jumps only.
// LESSONS (from #13/#14/#15 Sheets — apply, do not re-learn):
// - NEVER trust traveller()/etc default pos for a non-LIVING set — pass the set pos explicitly.
// - When the camera looks at a background prop (look z well behind the actors), actors must stand
//   AT the prop's depth, not at z 0.5 — otherwise they are giant and blurred (focus is at look distance).
// - For any FX card with a hero in front of it, check the card's text lines, not just the hero
//   (occlusion trap: hero hid AUSTRALIA/AMERICA on the fourlands card in #13).
// - 1 m = ~506 px at fov 38 depth in this vertical frame; keep actors/cards clear of frame edges.
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2536, DECK = 0;
export const SHOTS = [
  { id: 'hook-ten', a: 0, b: 80, light: 'night' },
  { id: 'one-critic', a: 81, b: 144, light: 'night' },
  { id: 'guess-which', a: 145, b: 208, light: 'night' },
  { id: 'not-mean', a: 209, b: 269, light: 'night' },
  { id: 'careful', a: 270, b: 321, light: 'night' },
  { id: 'negbias-a', a: 322, b: 368, light: 'night' },
  { id: 'negbias-b', a: 369, b: 414, light: 'night' },
  { id: 'oldest-a', a: 415, b: 470, light: 'day' },
  { id: 'oldest-b', a: 471, b: 520, light: 'day' },
  { id: 'danger-a', a: 521, b: 575, light: 'day' },
  { id: 'danger-b', a: 576, b: 625, light: 'day' },
  { id: 'berries', a: 626, b: 686, light: 'day' },
  { id: 'tasty', a: 687, b: 759, light: 'day' },
  { id: 'simple-rule', a: 760, b: 826, light: 'day' },
  { id: 'inside-head', a: 827, b: 882, light: 'night' },
  { id: 'amygdala-a', a: 883, b: 960, light: 'night' },
  { id: 'amygdala-b', a: 961, b: 1049, light: 'night' },
  { id: 'hurts', a: 1050, b: 1135, light: 'night' },
  { id: 'hippocampus', a: 1151, b: 1232, light: 'night' },
  { id: 'ink', a: 1244, b: 1305, light: 'night' },
  { id: 'hormones', a: 1327, b: 1379, light: 'night' },
  { id: 'glue-a', a: 1380, b: 1425, light: 'night' },
  { id: 'glue-b', a: 1426, b: 1473, light: 'night' },
  { id: 'clumsy-a', a: 1474, b: 1535, light: 'night' },
  { id: 'clumsy-b', a: 1536, b: 1595, light: 'night' },
  { id: 'summer-a', a: 1596, b: 1645, light: 'golden' },
  { id: 'summer-b', a: 1646, b: 1687, light: 'golden' },
  { id: 'study', a: 1688, b: 1731, light: 'golden' },
  { id: 'fans', a: 1732, b: 1806, light: 'golden' },
  { id: 'losers-a', a: 1807, b: 1875, light: 'golden' },
  { id: 'losers-b', a: 1876, b: 1942, light: 'golden' },
  { id: 'stuck', a: 1943, b: 2004, light: 'golden' },
  { id: 'next-time', a: 2005, b: 2093, light: 'night' },
  { id: 'twist', a: 2094, b: 2174, light: 'night' },
  { id: 'guarddog-a', a: 2182, b: 2237, light: 'sunset' },
  { id: 'guarddog-b', a: 2238, b: 2293, light: 'sunset' },
  { id: 'good-news', a: 2294, b: 2365, light: 'sunset' },
  { id: 'pause-three', a: 2385, b: 2461, light: 'sunset' },
  { id: 'rest', a: 2478, b: 2535, light: 'sunset' },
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
  if (S.id === 'oldest-a' || S.id === 'inside-head' || S.id === 'study' || S.id === 'summer-b' || S.id === 'rest') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.8-5.6 m @ fov 34-38 (hero ~60%), CU ~3.2-4.4 m @ fov 28-32 (face 80%+), WS ~8.8-9.5 m @ fov 42-44.
// LIVING (0,0,0): sofa (0,0,-1.2), coffee table (1.2,0,-0.2), lamp (-2.2,0,-1.5), moon window (-2.8,2.3,-4.4),
//   rug (0,0,0.8), phone prop "GREAT JOB!" (0.35,1.05,0.85).
// SAVANNA (45,0,0): cave mouth (0,0,-3.0), berry bush (-1.2,0.6,-1.5), acacia trees (+-3.5,0,-4.5),
//   rocks, distant mountains, grass tufts.
// BRAIN (90,0,0): giant brain cluster (0,2.4,-3.5), amygdala almond (0.55,1.7,-2.2) + bell,
//   hippocampus tube (-0.9,1.6,-2.2), ink bottle on table (-0.9,0.95,-1.0),
//   glue bottle on table (0.9,0.95,-1.0).
// STADIUM (-45,0,0): scoreboard (0,2.2,-3.5), stands (0,0,-5), field, floodlights.
// PARK (135,0,0): bench (-2,0,-1.5), path (0,0,-2), trees (+-4,0,-5), notebook prop (0,1.05,-1.5),
//   ice cream cone on bench (0.4,0.9,-1.3).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  'hook-ten': [K(0, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(80, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  'one-critic': [K(81, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(144, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'guess-which': [K(145, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(208, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'not-mean': [K(209, 90, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(269, 90, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'careful': [K(270, 90.3, -2.2, 4.2, 1.7, 1.8, -2.2, 30), K(321, 90.3, -2.2, 4.0, 1.7, 1.8, -2.2, 30)],
  'negbias-a': [K(322, 90, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(368, 90, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  'negbias-b': [K(369, 90, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(414, 90, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'oldest-a': [K(415, 45, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(470, 45, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  'oldest-b': [K(471, 45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(520, 45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'danger-a': [K(521, 45, -2.0, 5.2, 1.7, 1.3, -2.0, 36), K(575, 45, -2.0, 5.0, 1.7, 1.3, -2.0, 36)],
  'danger-b': [K(576, 45, -2.0, 3.4, 1.6, 1.5, -2.0, 30), K(625, 45, -2.0, 3.2, 1.6, 1.5, -2.0, 30)],
  'berries': [K(626, 44.1, -1.5, 4.2, 1.7, 1.2, -1.5, 30), K(686, 44.1, -1.5, 4.0, 1.7, 1.2, -1.5, 30)],
  'tasty': [K(687, 45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(759, 45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'simple-rule': [K(760, 45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(826, 45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'inside-head': [K(827, 90, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(882, 90, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  'amygdala-a': [K(883, 90.3, -2.2, 4.2, 1.7, 1.8, -2.2, 30), K(960, 90.3, -2.2, 4.0, 1.7, 1.8, -2.2, 30)],
  'amygdala-b': [K(961, 90, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1049, 90, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'hurts': [K(1050, 90, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1135, 90, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'hippocampus': [K(1151, 89.4, -2.2, 4.2, 1.7, 1.8, -2.2, 30), K(1232, 89.4, -2.2, 4.0, 1.7, 1.8, -2.2, 30)],
  'ink': [K(1244, 89.3, -1.0, 4.2, 1.7, 1.1, -1.0, 30), K(1305, 89.3, -1.0, 4.0, 1.7, 1.1, -1.0, 30)],
  'hormones': [K(1327, 90, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1379, 90, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'glue-a': [K(1380, 90.9, -1.0, 4.2, 1.7, 1.1, -1.0, 30), K(1425, 90.9, -1.0, 4.0, 1.7, 1.1, -1.0, 30)],
  'glue-b': [K(1426, 90, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1473, 90, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'clumsy-a': [K(1474, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1535, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'clumsy-b': [K(1536, 0, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(1595, 0, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  'summer-a': [K(1596, 133, -1.5, 5.2, 1.7, 1.3, -1.5, 36), K(1645, 133, -1.5, 5.0, 1.7, 1.3, -1.5, 36)],
  'summer-b': [K(1646, 133, -2, 8.8, 2.4, 2.0, -2, 44), K(1687, 133, -2, 8.4, 2.4, 2.0, -2, 44)],
  'study': [K(1688, -45, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(1731, -45, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  'fans': [K(1732, -45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1806, -45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'losers-a': [K(1807, -45, -2.2, 4.2, 1.7, 1.8, -2.2, 30), K(1875, -45, -2.2, 4.0, 1.7, 1.8, -2.2, 30)],
  'losers-b': [K(1876, -45, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1942, -45, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'stuck': [K(1943, -45, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(2004, -45, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  'next-time': [K(2005, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2093, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'twist': [K(2094, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(2174, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  'guarddog-a': [K(2182, 135, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2237, 135, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'guarddog-b': [K(2238, 135, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(2293, 135, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  'good-news': [K(2294, 135, 0.5, 3.4, 1.6, 1.5, 0.5, 30), K(2365, 135, 0.5, 3.2, 1.6, 1.5, 0.5, 30)],
  'pause-three': [K(2385, 135, -1.5, 4.2, 1.7, 1.1, -1.5, 30), K(2461, 135, -1.5, 4.0, 1.7, 1.1, -1.5, 30)],
  'rest': [K(2478, 133, -2, 8.8, 2.4, 2.0, -2, 44), K(2535, 133, -2, 8.4, 2.4, 2.0, -2, 44)],
};
const KICKS = [{ f: 2094, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'twist' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(209), flash(415), flash(827), flash(1474), flash(1596), flash(1688), flash(2005), flash(2182));
  const LV = ['hook-ten', 'one-critic', 'guess-which', 'clumsy-a', 'clumsy-b', 'next-time', 'twist'];
  const SV = ['oldest-a', 'oldest-b', 'danger-a', 'danger-b', 'berries', 'tasty', 'simple-rule'];
  const BR = ['not-mean', 'careful', 'negbias-a', 'negbias-b', 'inside-head', 'amygdala-a', 'amygdala-b', 'hurts', 'hippocampus', 'ink', 'hormones', 'glue-a', 'glue-b'];
  const ST = ['study', 'fans', 'losers-a', 'losers-b', 'stuck'];
  const PK = ['summer-a', 'summer-b', 'guarddog-a', 'guarddog-b', 'good-news', 'pause-three', 'rest'];
  if (LV.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (SV.includes(S.id)) c.shadowAt = [45, 1.5, 0];
  if (BR.includes(S.id)) c.shadowAt = [90, 1.5, 0];
  if (ST.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (PK.includes(S.id)) c.shadowAt = [135, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['oldest-a', 'inside-head', 'study', 'rest'];
  // 'summer-b' blurs on purpose: the happy summer fades to a blur
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// wave: frame number — amygdala pulses, bell rings, glue squeezes, cave eyes glow (main.js).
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
  const cave = (o, pos = [45, 0, 0.5], extra = {}) => out.push(R(T, 'caveman', { seed: 4, blink: blinkAt(f, 4), ...idle(f, 4), ...o }, pos, { tint, ...extra }));
  const critic = (o, pos = [-0.5, 0, 0.2], extra = {}) => out.push(R(T, 'critic', { seed: 5, blink: blinkAt(f, 5), ...idle(f, 5), ...o }, pos, { tint, ...extra }));
  const fanwin = (o, pos = [-45.7, 0, 0.5], extra = {}) => out.push(R(T, 'fanwin', { seed: 6, blink: blinkAt(f, 6), ...idle(f, 6), ...o }, pos, { tint, ...extra }));
  const fanlose = (o, pos = [-44.3, 0, 0.5], extra = {}) => out.push(R(T, 'fanlose', { seed: 7, blink: blinkAt(f, 7), ...idle(f, 7), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook-ten': {
      // on the sofa, big smile, holds the phone up toward the camera
      hero({ expr: 'grin', R: 'up', L: 'hang', look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'one-critic': {
      // hero's smile fades as the critic points at him from behind
      hero({ expr: f < 110 ? 'smile' : 'pained', R: 'hang', L: 'hang', look: 0.2, headTilt: 6 }, [0.2, 0, 0.5]);
      critic({ expr: 'stern', R: 'point', L: 'hang', look: 0.4 }, [-0.55, 0, 0.5]);
      break;
    }
    case 'guess-which': {
      hero({ expr: 'squint', R: 'cheek', L: 'hang', look: 0.4, headTilt: -8 }, [0, 0, 0.5]);
      break;
    }
    case 'not-mean': {
      // shrugs: palms up, "not being mean"
      hero({ expr: 'neutral', R: 'up', L: 'up', look: 0.4 }, [90, 0, 0.5]);
      break;
    }
    case 'careful': {
      // points at the amygdala almond (at its depth, z -2.2)
      hero({ expr: 'shock', R: 'point', L: 'hang', look: 0.4 }, [90.15, 0, -2.2]);
      break;
    }
    case 'negbias-a': {
      hero({ expr: 'stern', R: 'up', L: 'hang', look: 0.4 }, [90, 0, 0.5]);
      break;
    }
    case 'negbias-b': {
      hero({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [90, 0, 0.5]);
      break;
    }
    case 'oldest-a': {
      // caveman walks across the savanna (z 0.5 -> -0.9), club on shoulder
      const w = walk(f, 415);
      cave({ expr: 'grin', R: 'up', L: 'hang', look: 0.4, wv: f * 0.15, step: w.phase }, [45, 0, 0.5 - w.dist * 0.4]);
      break;
    }
    case 'oldest-b': {
      cave({ expr: 'grin', R: 'up', L: 'hang', look: 0.4 }, [45, 0, 0.5]);
      break;
    }
    case 'danger-a': {
      // at the cave mouth's depth (z -2.0), wary, looking into the dark
      cave({ expr: 'squint', R: 'hang', L: 'hang', look: 0.4, headTilt: 6 }, [45, 0, -2.0]);
      break;
    }
    case 'danger-b': {
      cave({ expr: 'shock', R: 'hang', L: 'hang', look: 0.4 }, [45, 0, -2.0]);
      break;
    }
    case 'berries': {
      // reaches for the berries at the bush's depth (z -1.5)
      cave({ expr: 'squint', R: 'reach', L: 'hang', look: 0.4, lift: 0.3 }, [44.25, 0, -1.5]);
      break;
    }
    case 'tasty': {
      // eats a berry, smiles, shrugs — a less tasty afternoon, no big deal
      cave({ expr: 'smile', R: 'cheek', L: 'hang', look: 0.3, headTilt: 6 }, [45, 0, 0.5]);
      break;
    }
    case 'simple-rule': {
      cave({ expr: 'stern', R: 'up', L: 'hang', look: 0.4 }, [45, 0, 0.5]);
      break;
    }
    case 'inside-head': {
      // stands AT the giant brain's depth (z -2.5), pointing up at it
      hero({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [89.4, 0, -2.5]);
      break;
    }
    case 'amygdala-a': {
      // watches the almond alarm ring (at its depth, z -2.2)
      hero({ expr: 'shock', R: 'hang', L: 'hang', look: 0.4 }, [90.15, 0, -2.2]);
      break;
    }
    case 'amygdala-b': {
      hero({ expr: 'neutral', R: 'cheek', L: 'hang', look: 0.4 }, [90, 0, 0.5]);
      break;
    }
    case 'hurts': {
      // winces, then embarrassed (hand on face), then the bell rings
      const expr = f < 1082 ? 'pained' : f < 1115 ? 'squint' : 'shock';
      const pose = f < 1082 ? { R: 'belly', L: 'hang' } : f < 1115 ? { R: 'cheek', L: 'hang' } : { R: 'up', L: 'hang' };
      hero({ expr, ...pose, look: 0.4, headTilt: f < 1082 ? 8 : 0 }, [90, 0, 0.5]);
      break;
    }
    case 'hippocampus': {
      // points at the hippocampus tube (at its depth, z -2.2)
      hero({ expr: 'neutral', R: 'point', L: 'hang', look: 0.4 }, [89.6, 0, -2.2]);
      break;
    }
    case 'ink': {
      // watches the quill write (at the ink table's depth, z -1.0)
      hero({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.4, headTilt: 6 }, [89.5, 0, -1.0]);
      break;
    }
    case 'hormones': {
      // holds the glue bottle up, grinning
      hero({ expr: 'grin', R: 'up', L: 'hang', look: 0.4 }, [90, 0, 0.5]);
      break;
    }
    case 'glue-a': break; // prop only: glue bottle squeezes
    case 'glue-b': {
      // holds the "STUCK WITH GLUE" card, stuck fast
      hero({ expr: 'pained', R: 'hang', L: 'hang', look: 0.3, headTilt: 6 }, [90, 0, 0.5]);
      break;
    }
    case 'clumsy-a': {
      // winces, hand on stomach — the clumsy sentence from years ago
      hero({ expr: 'pained', R: 'belly', L: 'hang', look: 0.2, headTilt: 8, tilt: 4 }, [0, 0, 0.5]);
      break;
    }
    case 'clumsy-b': {
      hero({ expr: 'pained', R: 'belly', L: 'hang', look: 0.2, headTilt: 8 }, [0, 0, 0.5]);
      break;
    }
    case 'summer-a': {
      // on the bench with an ice cream, smiling at a happy summer
      hero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3, headTilt: -4 }, [133, 0, -1.5]);
      break;
    }
    case 'summer-b': {
      // small on the bench as the summer fades to a blur
      hero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 }, [133, 0, -1.5]);
      break;
    }
    case 'study': {
      // hero + two fans under the stands, wide reveal
      hero({ expr: 'neutral', R: 'up', L: 'hang', look: 0.4 }, [-45, 0, 0.5]);
      fanwin({ expr: 'grin', R: 'wave', L: 'hang', look: 0.3, wv: f * 0.2 }, [-45.7, 0, 0.5]);
      fanlose({ expr: 'pained', R: 'hang', L: 'hang', look: 0.2, headTilt: 6 }, [-44.3, 0, 0.5]);
      break;
    }
    case 'fans': {
      hero({ expr: 'neutral', R: 'up', L: 'hang', look: 0.4 }, [-45, 0, 0.5]);
      fanwin({ expr: 'grin', R: 'wave', L: 'hang', look: 0.3, wv: f * 0.2 }, [-45.7, 0, 0.5]);
      fanlose({ expr: 'pained', R: 'hang', L: 'hang', look: 0.2, headTilt: 6 }, [-44.3, 0, 0.5]);
      break;
    }
    case 'losers-a': break; // prop only: scoreboard
    case 'losers-b': {
      // the losing fan remembers every detail — eyes wide, finger up
      fanlose({ expr: 'shock', R: 'up', L: 'hang', look: 0.4 }, [-44.3, 0, 0.5]);
      hero({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-45, 0, 0.5]);
      break;
    }
    case 'stuck': {
      fanlose({ expr: 'stern', R: 'hang', L: 'hang', look: 0.4 }, [-45, 0, 0.5]);
      break;
    }
    case 'next-time': {
      hero({ expr: 'stern', R: 'up', L: 'hang', look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'twist': {
      // shakes head, smiles, palms up — "Your brain is not broken."
      hero({ expr: 'smile', R: 'up', L: 'up', look: 0.4, headTilt: q(4 * Math.sin(f * 0.25), 1) }, [0, 0, 0.5]);
      break;
    }
    case 'guarddog-a': {
      // walks down the path (z 0.5 -> -0.9), looking around for shadows
      const w = walk(f, 2182);
      hero({ expr: 'squint', R: 'hang', L: 'hang', look: 0.4, wv: f * 0.15, step: w.phase }, [135, 0, 0.5 - w.dist * 0.4]);
      break;
    }
    case 'guarddog-b': {
      hero({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 6 }, [135, 0, 0.5]);
      break;
    }
    case 'good-news': {
      hero({ expr: 'grin', R: 'hang', L: 'hang', look: 0.4, headTilt: -4 }, [135, 0, 0.5]);
      break;
    }
    case 'pause-three': break; // prop only: notebook "3 GOOD THINGS" (hero at the easel's depth was hidden behind it)
    case 'rest': {
      // on the bench, eyes closed, peaceful — the guard dog rests
      hero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.1, headTilt: -6, tilt: -4 }, [133, 0, -1.5]);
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
  if (S.id === 'guess-which') {
    out.push(FX('guess', (p) => T.fxBig(p, 'WHICH ONE?'), [0, 2.30, -2.0], 0.65));
  }
  if (S.id === 'negbias-b') {
    out.push(FX('negbias', (p) => T.fxBig(p, 'NEGATIVITY', 'BIAS'), [90, 2.30, -2.0], 0.65));
  }
  if (S.id === 'simple-rule') {
    out.push(FX('rule', (p) => T.fxBig(p, 'BAD NEWS', 'FIRST'), [45, 2.30, -2.0], 0.65));
  }
  if (S.id === 'ink') {
    out.push(FX('ink', (p) => T.fxBig(p, 'IN INK', 'NOT PENCIL'), [90, 2.30, -2.0], 0.65));
  }
  if (S.id === 'glue-b') {
    out.push(FX('glue', (p) => T.fxBig(p, 'STUCK', 'WITH GLUE'), [90, 2.30, -2.0], 0.65));
  }
  if (S.id === 'losers-b') {
    out.push(FX('remembers', (p) => T.fxBig(p, 'REMEMBERS', 'EVERY DETAIL'), [-45, 2.10, -2.0], 0.65));
  }
  if (S.id === 'twist') {
    // the payoff card: "NOT BROKEN" above the hero, inside the push-in frame
    out.push(FX('notbroken', (p) => T.fxBig(p, 'NOT BROKEN'), [0, 2.00, -2.0], 0.65));
  }
  if (S.id === 'guarddog-b') {
    out.push(FX('shadows', (p) => T.fxBig(p, 'BARKING AT', 'SHADOWS'), [135, 1.55, -2.0], 0.60));
  }
  return out;
};

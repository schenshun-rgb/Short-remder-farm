// Shot plan for "Why the Gaza 'Ceasefire' Never Stopped the Killing" (#18)
// Narration: Chatterbox Brian clone, 215 words (trimmed from 236), script.txt.
// voice.mp3 84.96 s (parts: 36.76 + 27.00 + 20.96 + 2x0.12 gaps), natural pace.
// TOTAL = 2549 frames (30 fps). NEVER over 90 s.
// Timing fitted 2026-11-30 to work/phrases.json (40 phrases, silence-align cost 3.11).
// SHOTS are CONTIGUOUS (b+1 = next a): shotAt falls back to the LAST shot in a gap, so gaps
// would flash the payoff scene — never leave a gap. Every cut lands on a phrase pause,
// except the mid-phrase camera change in shot 5b (split after "hundred", f480).
// Real phrase starts (f = floor(s*30), from phrases.json):
// 0 f0 hook | 1 f37 ceasefire | 2 f109 killing | 3 f166 tenth | 4 f243 leaders |
// 5 f322 guns | 6 f398 ministry | 7 f552 eighteen | 8 f650 israel-says | 9 f745 hamas |
// 10 f855 then | 11 f870 26th | 12 f923 raised | 13 f1014 disarm | 14 f1058 offensive |
// 15 f1109 chariots | 16 f1204 million | 17 f1271 again | 18 f1302 hamas-agreed |
// 19 f1341 july | 20 f1372 weapons | 21 f1430 pull-back | 22 f1479 israel-no |
// 23 f1525 disarm-first | 24 f1568 withdraw | 25 f1607 nothing | 26 f1650 meanwhile |
// 27 f1672 aid | 28 f1724 promised | 29 f1812 media-office | 30 f1923 own-figures |
// 31 f2008 storms | 32 f2081 seventy | 33 f2132 workers-say | 34 f2172 baby |
// 35 f2252 scored | 36 f2349 both-sides | 37 f2417 promise | 38 f2476 in-gaza |
// 39 f2506 counting. TOTAL 2549 (last phrase ends f2544, 4-frame tail).
// FACTS (verified by fresh web search 2026-11-30): ceasefire 10 Oct 2025, Trump's plan,
// Sharm El-Sheikh, UNSC Res 2803; Gaza health ministry counts nearly 1,700 killed since;
// 18 died in two days end of Nov; Katz 26 Nov: disarm or Operation Gideon's Chariots II
// + another evacuation of a million south; Hamas says it agreed in July to hand weapons
// over step by step as troops pull back; Israel says disarm first, withdraw later;
// deal promised ~600 aid trucks/day, Gaza media office says only ~a third arrived,
// Israel's own figures show about half; winter storms flooded 70,000 tents; a
// nine-month-old baby died of the cold; five aid groups scored the plan 4/26.
// Twist/payoff: "A ceasefire is a promise. ... In Gaza, people still count the dead."
// Sets: RUINS (0,0,0) evening | TABLE (90,0,0) day | MAP (-45,0,0) nightblue |
// GATE (135,0,0) golden | CAMP (-90,0,0) night. 5 sets, lights change per shot group.
// Camera: MS = 4.8-5.6 m @ fov 34-38 (hero ~60%), CU = 3.2-4.4 m @ fov 28-32,
// WS = 8.8-9.5 m @ fov 42-44. MS rule: subject x within ~0.8 m of camera look x at 5 m.
// FX cards: camera looks at the card centre, FX y = centreY - s*1.07. Flash cuts on set jumps only.
// LESSONS (from #13-#17 — apply, do not re-learn):
// - NEVER trust traveller()/etc default pos for a non-RUINS set — pass the set pos explicitly.
// - When the camera looks at a background prop (look z well behind the actors), actors must stand
//   AT the prop's depth, not at z 0.5 — otherwise they are giant and blurred (focus is at look distance).
// - For any FX card with a hero in front of it, check the card's text lines, not just the hero
//   (occlusion trap: hero hid AUSTRALIA/AMERICA on the fourlands card in #13).
// - 1 m = ~506 px at fov 38 depth in this vertical frame; keep actors/cards clear of frame edges.
// - NO real living person as a character: the officials are generic suited figures
//   (diplomat outfit, no likeness); Katz's words appear only as the "DISARM OR ELSE" FX card.
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2549, DECK = 0;
export const SHOTS = [
  { id: 'hook-ceasefire', a: 0, b: 108, light: 'evening' },
  { id: 'killing-never-stopped', a: 109, b: 165, light: 'evening' },
  { id: 'signed-plan', a: 166, b: 242, light: 'day' },
  { id: 'signing-doc', a: 243, b: 321, light: 'day' },
  { id: 'guns-silent', a: 322, b: 397, light: 'day' },
  { id: 'seventeen-hundred', a: 398, b: 479, light: 'nightblue' },
  { id: 'tally-board', a: 480, b: 551, light: 'nightblue' },
  { id: 'eighteen-dead', a: 552, b: 649, light: 'evening' },
  { id: 'israel-says', a: 650, b: 744, light: 'nightblue' },
  { id: 'hamas-breach', a: 745, b: 854, light: 'day' },
  { id: 'stakes-raised', a: 855, b: 922, light: 'nightblue' },
  { id: 'raised-stakes', a: 923, b: 1013, light: 'nightblue' },
  { id: 'disarm-or-else', a: 1014, b: 1108, light: 'nightblue' },
  { id: 'chariots-two', a: 1109, b: 1203, light: 'nightblue' },
  { id: 'million-south', a: 1204, b: 1301, light: 'evening' },
  { id: 'july-deal', a: 1302, b: 1371, light: 'day' },
  { id: 'checklist', a: 1372, b: 1478, light: 'day' },
  { id: 'israel-no', a: 1479, b: 1524, light: 'day' },
  { id: 'disarm-first', a: 1525, b: 1567, light: 'day' },
  { id: 'withdraw-later', a: 1568, b: 1606, light: 'day' },
  { id: 'nothing-moves', a: 1607, b: 1649, light: 'day' },
  { id: 'aid-not-arriving', a: 1650, b: 1723, light: 'golden' },
  { id: 'six-hundred', a: 1724, b: 1811, light: 'golden' },
  { id: 'one-third', a: 1812, b: 1922, light: 'golden' },
  { id: 'about-half', a: 1923, b: 2007, light: 'golden' },
  { id: 'storms-came', a: 2008, b: 2080, light: 'night' },
  { id: 'seventy-thousand', a: 2081, b: 2171, light: 'night' },
  { id: 'baby-cold', a: 2172, b: 2251, light: 'night' },
  { id: 'four-of-26', a: 2252, b: 2348, light: 'day' },
  { id: 'both-sides-call', a: 2349, b: 2416, light: 'day' },
  { id: 'promise', a: 2417, b: 2475, light: 'evening' },
  { id: 'counting-dead', a: 2476, b: 2548, light: 'evening' },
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
  nightblue: { az: 30, el: 32, sky: '#4a5a9a', ground: '#2e3448', hemi: 1.35, sun: '#9ab8ff', sunI: 2.2, fog: '#2a3a5e', fogNear: 50, fogFar: 700,
    skyTop: '#16223e', skyHor: '#3a4a7a', sunDisc: '#c8d8ff', sunSize: 0.006, sat: 1.0, contrast: 1.06, lift: '#060a14', warm: '#c8d4ff', cool: '#b8c8ff',
    glint: '#9ab8ff', vig: 0.28, shadowExt: 14 },
  sunset: { az: 120, el: 7, sky: '#7a6ab0', ground: '#5a4038', hemi: 1.1, sun: '#ff9a4c', sunI: 3.1, fog: '#f0a878', fogNear: 55, fogFar: 650,
    skyTop: '#4a4a8a', skyHor: '#ffb27e', sunDisc: '#fff0c8', sunSize: 0.005, sat: 1.02, contrast: 1.1, gain: '#ffe8d2', warm: '#ffe8c8', cool: '#e8e4ff',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  museum: { az: 140, el: 38, sky: '#7a86b0', ground: '#5a5478', hemi: 2.2, sun: '#ffe8c8', sunI: 2.8, fog: '#4a5478', fogNear: 45, fogFar: 600,
    skyTop: '#3a4468', skyHor: '#7a86b0', sat: 1.0, contrast: 1.08, glint: '#ffe2a8', vig: 0.26, shadowExt: 14 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (['hook-ceasefire', 'million-south', 'counting-dead'].includes(S.id)) L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.8-5.6 m @ fov 34-38 (hero ~60%), CU ~3.2-4.4 m @ fov 28-32 (face 80%+), WS ~8.8-9.5 m @ fov 42-44.
// RUINS (0,0,0): broken walls (z -3.5), rubble, bent streetlamp (-2.0,0,-1.0),
//   memorial candles (0.9,0,0.2), tally wall (2.2,0,-2.6), promise paper (0.55,1.15,0.7),
//   background tents (z -6.5).
// TABLE (90,0,0): table (0,0,-0.6), peace document (0,0.82,-0.6), checklist (0.95,0.82,-0.95),
//   torn doc (-0.95,0.82,-0.95), scale (1.7,0,-1.7), clock (-1.8,2.3,-4.05),
//   scorecard (2.5,0,-2.4). Officials stand behind the table at z -1.6.
// MAP (-45,0,0): wall map (0,1.9,-3.9), red south arrow (0.3,1.35,-3.8),
//   tally board (2.4,0,-2.2), side table (-2.2,0,-1.5).
// GATE (135,0,0): road along x, gate posts (2.6,0,-1.5/0.5), trucks x -5.2/-2.6/0.0 z -0.5,
//   crates (3.4,0,1.2), aid tally board (4.4,0,-2.4).
// CAMP (-90,0,0): tents in two rows, lamp tent (-1.5,0,-1.2), flood sign (2.8,0,-1.8).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  'hook-ceasefire': [K(0, 0, 0.5, 8.8, 2.6, 1.7, 0.5, 42), K(108, 0, 0.5, 8.4, 2.6, 1.7, 0.5, 42)],
  'killing-never-stopped': [K(109, 1.0, -1.2, 5.2, 1.7, 1.3, -1.2, 36), K(165, 1.0, -1.2, 5.0, 1.7, 1.3, -1.2, 36)],
  'signed-plan': [K(166, 90, -0.6, 5.2, 1.7, 1.3, -0.6, 36), K(242, 90, -0.6, 5.0, 1.7, 1.3, -0.6, 36)],
  'signing-doc': [K(243, 90, -0.6, 4.0, 1.4, 0.9, -0.6, 32), K(321, 90, -0.6, 3.8, 1.4, 0.9, -0.6, 32)],
  'guns-silent': [K(322, 90, -0.6, 5.2, 1.7, 1.3, -0.6, 36), K(397, 90, -0.6, 5.0, 1.7, 1.3, -0.6, 36)],
  'seventeen-hundred': [K(398, -45, -1.0, 5.2, 1.7, 1.3, -1.0, 36), K(479, -45, -1.0, 5.0, 1.7, 1.3, -1.0, 36)],
  'tally-board': [K(480, -42.6, -2.2, 3.4, 1.6, 1.3, -2.2, 30), K(551, -42.6, -2.2, 3.2, 1.6, 1.3, -2.2, 30)],
  'eighteen-dead': [K(552, 0.9, 0.2, 5.2, 1.7, 1.3, 0.2, 36), K(649, 0.9, 0.2, 5.0, 1.7, 1.3, 0.2, 36)],
  'israel-says': [K(650, -45.3, -3.0, 5.2, 1.7, 1.3, -3.0, 36), K(744, -45.3, -3.0, 5.0, 1.7, 1.3, -3.0, 36)],
  'hamas-breach': [K(745, 90, -0.6, 5.2, 1.7, 1.3, -0.6, 36), K(854, 90, -0.6, 5.0, 1.7, 1.3, -0.6, 36)],
  'stakes-raised': [K(855, -45, -2.0, 5.2, 1.7, 1.3, -2.0, 36), K(922, -45, -2.0, 5.0, 1.7, 1.3, -2.0, 36)],
  'raised-stakes': [K(923, -45.3, -3.0, 4.2, 1.6, 1.4, -3.0, 30), K(1013, -45.3, -3.0, 4.0, 1.6, 1.4, -3.0, 30)],
  'disarm-or-else': [K(1014, -45, -2.5, 5.2, 1.7, 1.3, -2.5, 36), K(1108, -45, -2.5, 5.0, 1.7, 1.3, -2.5, 36)],
  'chariots-two': [K(1109, -44.7, -3.8, 7.0, 1.6, 1.5, -3.8, 38), K(1203, -44.7, -3.8, 6.8, 1.6, 1.5, -3.8, 38)],
  'million-south': [K(1204, 0, 0.5, 8.8, 2.6, 1.7, 0.5, 42), K(1301, 0, 0.5, 8.4, 2.6, 1.7, 0.5, 42)],
  'july-deal': [K(1302, 90, -0.8, 5.2, 1.7, 1.3, -0.8, 36), K(1371, 90, -0.8, 5.0, 1.7, 1.3, -0.8, 36)],
  'checklist': [K(1372, 90.95, -0.95, 3.4, 1.4, 0.9, -0.95, 30), K(1478, 90.95, -0.95, 3.2, 1.4, 0.9, -0.95, 30)],
  'israel-no': [K(1479, 90.5, -1.6, 4.2, 1.6, 1.4, -1.6, 30), K(1524, 90.5, -1.6, 4.0, 1.6, 1.4, -1.6, 30)],
  'disarm-first': [K(1525, 91.7, -1.7, 5.2, 1.6, 1.1, -1.7, 36), K(1567, 91.7, -1.7, 5.0, 1.6, 1.1, -1.7, 36)],
  'withdraw-later': [K(1568, 92.0, -1.7, 5.2, 1.6, 1.1, -1.7, 36), K(1606, 92.0, -1.7, 5.0, 1.6, 1.1, -1.7, 36)],
  'nothing-moves': [K(1607, 90, -2.0, 6.4, 1.9, 1.5, -2.0, 38), K(1649, 90, -2.0, 6.2, 1.9, 1.5, -2.0, 38)],
  'aid-not-arriving': [K(1650, 135, -0.5, 8.8, 2.6, 1.7, -0.5, 42), K(1723, 135, -0.5, 8.4, 2.6, 1.7, -0.5, 42)],
  'six-hundred': [K(1724, 139.4, -1.0, 4.6, 1.6, 1.25, -1.0, 34), K(1811, 139.4, -1.0, 4.4, 1.6, 1.25, -1.0, 34)],
  'one-third': [K(1812, 139.4, -1.0, 4.6, 1.6, 1.25, -1.0, 34), K(1922, 139.4, -1.0, 4.4, 1.6, 1.25, -1.0, 34)],
  'about-half': [K(1923, 137.5, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2007, 137.5, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'storms-came': [K(2008, -90, -2.0, 8.8, 2.6, 1.7, -2.0, 42), K(2080, -90, -2.0, 8.4, 2.6, 1.7, -2.0, 42)],
  'seventy-thousand': [K(2081, -87.8, -1.8, 6.0, 1.7, 1.3, -1.8, 38), K(2171, -87.8, -1.8, 5.8, 1.7, 1.3, -1.8, 38)],
  'baby-cold': [K(2172, -91.5, -1.2, 6.0, 1.7, 1.2, -1.2, 36), K(2251, -91.5, -1.2, 5.8, 1.7, 1.2, -1.2, 36)],
  'four-of-26': [K(2252, 92.5, -2.4, 5.2, 1.7, 1.35, -2.4, 34), K(2348, 92.5, -2.4, 5.0, 1.7, 1.35, -2.4, 34)],
  'both-sides-call': [K(2349, 89.5, -0.8, 4.2, 1.6, 1.0, -0.8, 30), K(2416, 89.5, -0.8, 4.0, 1.6, 1.0, -0.8, 30)],
  'promise': [K(2417, 0.3, 0.7, 4.8, 1.7, 1.3, 0.7, 34), K(2475, 0.3, 0.7, 4.4, 1.7, 1.3, 0.7, 34)],
  'counting-dead': [K(2476, 1.0, -1.2, 8.8, 2.4, 1.6, -1.2, 44), K(2548, 1.0, -1.2, 8.4, 2.4, 1.6, -1.2, 44)],
};
const KICKS = [{ f: 2417, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'promise' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(166), flash(398), flash(552), flash(650), flash(855), flash(1204), flash(1302), flash(1650), flash(2008), flash(2252), flash(2417));
  const RU = ['hook-ceasefire', 'killing-never-stopped', 'eighteen-dead', 'million-south', 'promise', 'counting-dead'];
  const TA = ['signed-plan', 'signing-doc', 'guns-silent', 'hamas-breach', 'july-deal', 'checklist', 'israel-no', 'disarm-first', 'withdraw-later', 'nothing-moves', 'four-of-26', 'both-sides-call'];
  const MA = ['seventeen-hundred', 'tally-board', 'israel-says', 'stakes-raised', 'raised-stakes', 'disarm-or-else', 'chariots-two'];
  const GA = ['aid-not-arriving', 'six-hundred', 'one-third', 'about-half'];
  const CA = ['storms-came', 'seventy-thousand', 'baby-cold'];
  if (RU.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (TA.includes(S.id)) c.shadowAt = [90, 1.5, 0];
  if (MA.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (GA.includes(S.id)) c.shadowAt = [135, 1.5, 0];
  if (CA.includes(S.id)) c.shadowAt = [-90, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['hook-ceasefire', 'million-south', 'aid-not-arriving', 'storms-came', 'counting-dead'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// wave: frame number — rain falls, lamp glows (main.js).
export const worldAt = (f) => {
  const S = shotAt(f);
  return { wave: f };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'nightblue' ? '#b8ccff' : S.light === 'night' ? '#c8d4ff' : S.light === 'evening' ? '#ffd9a8' : S.light === 'sunset' ? '#ffd9a8' : '#ffffff';
  const hero = (o, pos = [0, 0, 0.5], extra = {}) => out.push(R(T, 'traveller', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const official = (seed, o, pos, extra = {}) => out.push(R(T, 'diplomat', { seed, blink: blinkAt(f, seed), ...idle(f, seed), ...o }, pos, { tint, ...extra }));
  const worker = (o, pos, extra = {}) => out.push(R(T, 'aidworker', { seed: 7, blink: blinkAt(f, 7), ...idle(f, 7), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook-ceasefire': {
      // wide: the hero stands in the ruined street at dusk, looking at the camera
      hero({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'killing-never-stopped': {
      // by the tally wall, head bowed — the count keeps growing
      hero({ expr: 'pained', R: 'belly', L: 'hang', look: 0.1, headTilt: -8 }, [1.0, 0, -1.2]);
      break;
    }
    case 'signed-plan': {
      // two generic officials behind the long table, the peace plan between them
      official(5, { expr: 'neutral', R: 'hang', L: 'hang', look: 0.4 }, [89.5, 0, -1.6]);
      official(6, { expr: 'neutral', R: 'hang', L: 'hang', look: 0.4 }, [90.5, 0, -1.6]);
      break;
    }
    case 'signing-doc': break; // prop only: the peace-plan document close-up
    case 'guns-silent': {
      // official A signs; official B watches, hopeful
      official(5, { expr: 'neutral', R: 'reach', L: 'hang', lift: 0.2, look: 0.5 }, [89.5, 0, -1.6]);
      official(6, { expr: 'smile', R: 'hang', L: 'hang', look: 0.4 }, [90.5, 0, -1.6]);
      break;
    }
    case 'seventeen-hundred': {
      // the hero stands before the big map, reading the toll
      hero({ expr: 'pained', R: 'hang', L: 'hang', look: 0.4 }, [-45, 0, -1.0]);
      break;
    }
    case 'tally-board': break; // prop only: the "1,700" tally board
    case 'eighteen-dead': {
      // kneeling by the memorial candles, head bowed
      hero({ expr: 'pained', R: 'belly', L: 'hang', look: 0.1, headTilt: -10 }, [0.9, 0, 0.2]);
      break;
    }
    case 'israel-says': {
      // a generic official points at the map (at its depth, z -3.0)
      official(5, { expr: 'neutral', R: 'point', L: 'hang', look: 0.5 }, [-45.3, 0, -3.0]);
      break;
    }
    case 'hamas-breach': {
      // the two officials face each other, disagreeing — one shakes his head
      official(5, { expr: 'squint', R: 'hang', L: 'hang', look: 0.4, headTilt: q(4 * Math.sin(f * 0.25), 1) }, [89.5, 0, -1.6]);
      official(6, { expr: 'squint', R: 'up', L: 'hang', look: 0.4 }, [90.5, 0, -1.6]);
      break;
    }
    case 'stakes-raised': {
      // the official raises a hand — the stakes go up
      official(5, { expr: 'shock', R: 'up', L: 'hang', look: 0.5 }, [-45.3, 0, -3.0]);
      break;
    }
    case 'raised-stakes': {
      // close on the official, hand still raised, stern
      official(5, { expr: 'squint', R: 'up', L: 'hang', look: 0.5 }, [-45.3, 0, -3.0]);
      break;
    }
    case 'disarm-or-else': {
      // the official stands under the "DISARM OR ELSE" card, arms crossed-ish
      official(5, { expr: 'squint', R: 'hip', L: 'hang', look: 0.4 }, [-45, 0, -2.5]);
      break;
    }
    case 'chariots-two': break; // prop only: the red south arrow on the map
    case 'million-south': {
      // a small group walks across the ruined street, slow drift south
      const d = 0.006 * (f - 1204);
      hero({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [-0.8 + d, 0, 0.5]);
      out.push(R(T, 'traveller', { seed: 8, blink: blinkAt(f, 8), ...idle(f, 8), expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [0.2 + d, 0, 0.9], { tint }));
      out.push(R(T, 'traveller', { seed: 9, blink: blinkAt(f, 9), ...idle(f, 9), expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [1.1 + d, 0, 0.2], { tint }));
      break;
    }
    case 'july-deal': {
      // official A shows the checklist to official B
      official(5, { expr: 'neutral', R: 'point', L: 'hang', look: 0.4 }, [89.5, 0, -1.6]);
      official(6, { expr: 'neutral', R: 'hang', L: 'hang', look: 0.4 }, [90.5, 0, -1.6]);
      break;
    }
    case 'checklist': break; // prop only: the step-by-step checklist
    case 'israel-no': {
      // official B shakes his head — "no"
      official(6, { expr: 'squint', R: 'hang', L: 'hang', look: 0.4, headTilt: q(5 * Math.sin(f * 0.3), 1) }, [90.5, 0, -1.6]);
      break;
    }
    case 'disarm-first': {
      // official A reaches toward the DISARM pan of the scale
      official(5, { expr: 'neutral', R: 'reach', L: 'hang', lift: 0.3, look: 0.4 }, [91.1, 0, -2.0]); // behind the scale so the DISARM label stays fully visible
      break;
    }
    case 'withdraw-later': {
      // official B reaches toward the WITHDRAW pan
      official(6, { expr: 'neutral', R: 'reach', L: 'hang', lift: 0.3, look: 0.4 }, [92.6, 0, -2.0]); // behind the scale so the WITHDRAW label stays fully visible
      break;
    }
    case 'nothing-moves': {
      // both officials frozen, arms down, the stopped clock behind them
      official(5, { expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [89.5, 0, -1.6]);
      official(6, { expr: 'neutral', R: 'hang', L: 'hang', look: 0.3 }, [90.5, 0, -1.6]);
      break;
    }
    case 'aid-not-arriving': {
      // the aid worker stands by the closed gate, hands up in a shrug
      worker({ expr: 'squint', R: 'up', L: 'up', look: 0.4 }, [137, 0, 0.8]);
      break;
    }
    case 'six-hundred': break; // prop only: the "600 A DAY" tally board
    case 'one-third': break; // prop only: the "~200 A DAY" tally board
    case 'about-half': {
      // the aid worker shrugs beside the crates
      worker({ expr: 'squint', R: 'up', L: 'hang', look: 0.4 }, [137, 0, 0.8]);
      break;
    }
    case 'storms-came': {
      // the hero stands in the rain among the tents, looking up
      hero({ expr: 'pained', R: 'temple', L: 'hang', look: 0.3 }, [-90, 0, -1.0]);
      break;
    }
    case 'seventy-thousand': {
      // the hero reads the flood sign, hand on his head
      hero({ expr: 'shock', R: 'temple', L: 'hang', look: 0.4 }, [-88.4, 0, -1.6]);
      break;
    }
    case 'baby-cold': {
      // kneeling by the lamp-lit tent, head bowed, quiet
      hero({ expr: 'pained', R: 'belly', L: 'hang', look: 0.1, headTilt: -10 }, [-91.5, 0, 0.2]);
      break;
    }
    case 'four-of-26': break; // prop only: the "4 / 26" scorecard
    case 'both-sides-call': {
      // the officials sit apart, looking away from each other, the torn document between them
      official(5, { expr: 'squint', R: 'hang', L: 'hang', look: 0.2, headTilt: -6 }, [89.5, 0, -1.6]);
      official(6, { expr: 'squint', R: 'hang', L: 'hang', look: 0.2, headTilt: 6 }, [90.5, 0, -1.6]);
      break;
    }
    case 'promise': {
      // the hero holds the "CEASEFIRE" paper up toward the camera
      hero({ expr: 'neutral', R: 'lift', L: 'hang', look: 0.5 }, [0.3, 0, 0.7]);
      break;
    }
    case 'counting-dead': {
      // wide: the hero stands by the tally wall at dusk — the count goes on
      hero({ expr: 'pained', R: 'hang', L: 'hang', look: 0.2, headTilt: -6 }, [1.0, 0, -1.2]);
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
  if (S.id === 'disarm-or-else') {
    out.push(FX('ultimatum', (p) => T.fxBig(p, 'DISARM', 'OR ELSE'), [-45, 1.8, -3.5], 0.65));
  }
  return out;
};

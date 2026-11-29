// Shot plan for "Why Does Your Phone Battery Drain So Fast Even After Charging?" (#17)
// Narration: Brian, 240 words, script.txt. voice.mp3 85.867392 s, natural pace, NO speed-up.
// TOTAL = 2576 frames (30 fps). NEVER over 90 s.
// Timing fitted 2026-11-29 to work/phrases.json (43 phrases, silence-align cost 1.88).
// SHOTS are CONTIGUOUS (b+1 = next a): shotAt falls back to the LAST shot in a gap, so gaps
// would flash the payoff scene — never leave a gap. Every cut lands on a phrase pause.
// DEVIATION from PLAN.md: shot 'five-hundred' ends f2065, not f2048 — the PLAN left a
// 17-frame gap (2049-2065, silence between phrases 33 and 34); the shot now holds the
// tank gauge through that silence so the chain stays contiguous.
// Real phrase starts (f = round(s*30)):
// 0 f0 hook | 1 f90 sixty | 2 f134 barely | 3 f190 so | 4 f211 where | 5 f271 thief |
// 6 f382 screen | 7 f426 bright | 8 f468 drinks | 9 f586 alone | 10 f653 behind |
// 11 f675 awake | 12 f740 feeds | 13 f801 email | 14 f861 maps | 15 f920 pocket |
// 16 f972 working | 17 f1014 signal | 18 f1069 far | 19 f1128 lift | 20 f1170 shouts |
// 21 f1253 burns | 22 f1328 heat | 23 f1382 hot-phone | 24 f1454 ages | 25 f1538 thief2 |
// 26 f1612 notif | 27 f1661 buzz | 28 f1719 wake | 29 f1783 nobody | 30 f1845 wear |
// 31 f1888 500 | 32 f1961 80pct | 33 f2066 broken | 34 f2111 smaller | 35 f2166 settings |
// 36 f2221 eating | 37 f2299 lower | 38 f2341 turn-off | 39 f2405 never-lying |
// 40 f2478 telling | 41 f2544 tired. TOTAL 2576 (last phrase ends f2565, 11-frame tail).
// FACTS (verified by web search, Bitdefender + others): the screen is the single largest
// power consumer and full brightness drinks the most; background apps (social feeds,
// email, maps/GPS) drain even when the phone is idle; a weak signal makes the phone
// boost radio power ("shouts louder"); heat drains faster and ages the battery faster;
// lithium-ion loses ~20% capacity after ~500 full charge cycles (Apple: below 80% =
// consider replacement); notifications wake the screen and every wake-up costs power;
// fixes: check Settings > Battery, lower brightness, restrict background apps.
// Twist/payoff: the phone is not broken — its tank got smaller; "it is tired."
// Sets: LIVING (0,0,0) night | PHONE (90,0,0) night-blue | TOWER (-45,0,0) golden |
// PARK (135,0,0) golden. 4 sets, lights change per shot group.
// Camera: MS = 4.8-5.6 m @ fov 34-38 (hero ~60%), CU = 3.2-4.4 m @ fov 28-32,
// WS = 8.8-9.5 m @ fov 42-44. MS rule: subject x within ~0.8 m of camera look x at 5 m.
// FX cards: camera looks at the card centre, FX y = centreY - s*1.07. Flash cuts on set jumps only.
// LESSONS (from #13-#16 — apply, do not re-learn):
// - NEVER trust traveller()/etc default pos for a non-LIVING set — pass the set pos explicitly.
// - When the camera looks at a background prop (look z well behind the actors), actors must stand
//   AT the prop's depth, not at z 0.5 — otherwise they are giant and blurred (focus is at look distance).
// - For any FX card with a hero in front of it, check the card's text lines, not just the hero
//   (occlusion trap: hero hid AUSTRALIA/AMERICA on the fourlands card in #13).
// - 1 m = ~506 px at fov 38 depth in this vertical frame; keep actors/cards clear of frame edges.
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2576, DECK = 0;
export const SHOTS = [
  { id: 'hook-100', a: 0, b: 89, light: 'night' },
  { id: 'now-sixty', a: 90, b: 133, light: 'night' },
  { id: 'barely-used', a: 134, b: 189, light: 'night' },
  { id: 'where-power', a: 190, b: 270, light: 'night' },
  { id: 'biggest-thief', a: 271, b: 381, light: 'nightblue' },
  { id: 'your-screen', a: 382, b: 425, light: 'nightblue' },
  { id: 'full-bright', a: 426, b: 585, light: 'nightblue' },
  { id: 'not-alone', a: 586, b: 652, light: 'nightblue' },
  { id: 'apps-awake', a: 653, b: 739, light: 'nightblue' },
  { id: 'feeds-refresh', a: 740, b: 800, light: 'nightblue' },
  { id: 'email', a: 801, b: 860, light: 'nightblue' },
  { id: 'maps', a: 861, b: 919, light: 'nightblue' },
  { id: 'pocket', a: 920, b: 1013, light: 'nightblue' },
  { id: 'signal', a: 1014, b: 1068, light: 'golden' },
  { id: 'far-tower', a: 1069, b: 1252, light: 'golden' },
  { id: 'shouting-burns', a: 1253, b: 1327, light: 'golden' },
  { id: 'heat', a: 1328, b: 1381, light: 'golden' },
  { id: 'hot-phone', a: 1382, b: 1453, light: 'golden' },
  { id: 'hot-battery-ages', a: 1454, b: 1537, light: 'golden' },
  { id: 'one-more-thief', a: 1538, b: 1611, light: 'night' },
  { id: 'notifications', a: 1612, b: 1660, light: 'night' },
  { id: 'every-buzz', a: 1661, b: 1718, light: 'night' },
  { id: 'wake-up-costs', a: 1719, b: 1782, light: 'night' },
  { id: 'nobody-tells', a: 1783, b: 1844, light: 'night' },
  { id: 'batteries-wear', a: 1845, b: 1887, light: 'nightblue' },
  { id: 'five-hundred', a: 1888, b: 2065, light: 'nightblue' },
  { id: 'not-broken', a: 2066, b: 2110, light: 'nightblue' },
  { id: 'tank-smaller', a: 2111, b: 2165, light: 'nightblue' },
  { id: 'check-settings', a: 2166, b: 2220, light: 'night' },
  { id: 'eating-most', a: 2221, b: 2298, light: 'night' },
  { id: 'lower-bright', a: 2299, b: 2340, light: 'night' },
  { id: 'turn-off', a: 2341, b: 2404, light: 'night' },
  { id: 'never-lying', a: 2405, b: 2477, light: 'night' },
  { id: 'trying-tell', a: 2478, b: 2543, light: 'night' },
  { id: 'tired', a: 2544, b: 2575, light: 'night' },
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
  if (['biggest-thief', 'signal', 'tired'].includes(S.id)) L.shadowExt = 30;
  if (S.id === 'lower-bright') {
    // the room dims slightly as the hero slides the brightness bar down
    const t = ramp(f, 2299, 2340);
    L.hemi *= 1 - 0.25 * t; L.sunI *= 1 - 0.3 * t;
  }
  return L;
};

// ---------- cameras ----------
// K(f, cx, cz, d, y, ly, lz, fov): camera at (cx, y, cz+d), looking at (cx, ly, lz).
// MS ~4.8-5.6 m @ fov 34-38 (hero ~60%), CU ~3.2-4.4 m @ fov 28-32 (face 80%+), WS ~8.8-9.5 m @ fov 42-44.
// LIVING (0,0,0): sofa (0,0,-1.2), coffee table (1.2,0,-0.2), lamp (-2.2,0,-1.5), moon window (-2.8,2.3,-4.4),
//   rug (0,0,0.8), phone prop (0.55,0.95,0.7), phone resting on pillow on the coffee table (1.2,0.55,-0.2),
//   living battery bar (1.0,1.2,0.3), living brightness bar (0.95,1.35,0.2),
//   living app icons (-0.7/0/0.7, 1.8-2.0, -0.3).
// PHONE (90,0,0): GIANT phone (90,0,-3.0, screen face z -2.9), app icons SOCIAL (89.2,1.6,-2.85),
//   MAIL (90,1.9,-2.85), MAPS (90.8,1.6,-2.85), brightness bar (91.3,1.4,-2.6),
//   battery tank big (91.0,0,-2.9), small tank (90.35,0,-2.9), pocket phone + gears (90.35,0.9,-2.1).
// TOWER (-45,0,0): hill + cell tower mast + dish + blinking light (-45,0,-4.5), dirt path, grass tufts,
//   distant hills, battery bar prop (-44.4,1.2,-2.0).
// PARK (135,0,0): bench (-2,0,-1.5) [world 133,0,-1.5], path (0,0,-2), trees (+-4,0,-5),
//   big low sun disc (6,5,-14), heat-wave cards, park phone prop (135.55,0.95,0.35).
const K = (f, cx, cz, d, y, ly, lz, fov) => ({ f, pos: [cx, y, cz + d], look: [cx, ly, lz], fov });
const CAMS = {
  'hook-100': [K(0, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(89, 0, 0.5, 4.6, 1.7, 1.3, 0.5, 34)],
  'now-sixty': [K(90, 0.32, 0.7, 4.2, 1.6, 1.0, 0.7, 30), K(133, 0.32, 0.7, 4.0, 1.6, 1.0, 0.7, 30)],
  'barely-used': [K(134, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(189, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'where-power': [K(190, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(270, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'biggest-thief': [K(271, 90, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(381, 90, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  'your-screen': [K(382, 90.2, -2.7, 5.6, 1.7, 1.4, -2.7, 38), K(425, 90.2, -2.7, 5.4, 1.7, 1.4, -2.7, 38)],
  'full-bright': [K(426, 90, -2.2, 5.2, 1.7, 1.3, -2.2, 36), K(585, 90, -2.2, 5.0, 1.7, 1.3, -2.2, 36)],
  'not-alone': [K(586, 90, -2.2, 5.2, 1.7, 1.3, -2.2, 36), K(652, 90, -2.2, 5.0, 1.7, 1.3, -2.2, 36)],
  'apps-awake': [K(653, 90, -2.2, 5.2, 1.7, 1.3, -2.2, 36), K(739, 90, -2.2, 5.0, 1.7, 1.3, -2.2, 36)],
  'feeds-refresh': [K(740, 89.2, -2.85, 3.4, 1.6, 1.6, -2.85, 30), K(800, 89.2, -2.85, 3.2, 1.6, 1.6, -2.85, 30)],
  'email': [K(801, 90, -2.85, 3.4, 1.6, 2.05, -2.85, 30), K(860, 90, -2.85, 3.2, 1.6, 2.05, -2.85, 30)],
  'maps': [K(861, 90.8, -2.85, 3.4, 1.6, 1.6, -2.85, 30), K(919, 90.8, -2.85, 3.2, 1.6, 1.6, -2.85, 30)],
  'pocket': [K(920, 90, -2.2, 5.2, 1.7, 1.3, -2.2, 36), K(1013, 90, -2.2, 5.0, 1.7, 1.3, -2.2, 36)],
  'signal': [K(1014, -45, -2.5, 8.8, 2.6, 1.7, -2.5, 42), K(1068, -45, -2.5, 8.4, 2.6, 1.7, -2.5, 42)],
  'far-tower': [K(1069, -45, -2.0, 5.2, 1.7, 1.3, -2.0, 36), K(1252, -45, -2.0, 5.0, 1.7, 1.3, -2.0, 36)],
  'shouting-burns': [K(1253, -44.9, -2.0, 4.2, 1.6, 1.4, -2.0, 30), K(1327, -44.9, -2.0, 4.0, 1.6, 1.4, -2.0, 30)],
  'heat': [K(1328, 135, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1381, 135, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'hot-phone': [K(1382, 135.32, 0.35, 4.2, 1.6, 1.1, 0.35, 30), K(1453, 135.32, 0.35, 4.0, 1.6, 1.1, 0.35, 30)],
  'hot-battery-ages': [K(1454, 135, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1537, 135, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'one-more-thief': [K(1538, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1611, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'notifications': [K(1612, 0.32, 0.7, 4.2, 1.6, 1.0, 0.7, 30), K(1660, 0.32, 0.7, 4.0, 1.6, 1.0, 0.7, 30)],
  'every-buzz': [K(1661, 0.32, 0.7, 4.2, 1.6, 1.0, 0.7, 30), K(1718, 0.32, 0.7, 4.0, 1.6, 1.0, 0.7, 30)],
  'wake-up-costs': [K(1719, 0.3, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(1782, 0.3, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'nobody-tells': [K(1783, 0, 0.5, 4.8, 1.7, 1.3, 0.5, 34), K(1844, 0, 0.5, 4.4, 1.7, 1.3, 0.5, 34)],
  'batteries-wear': [K(1845, 90.5, -2.6, 5.2, 1.7, 1.3, -2.6, 36), K(1887, 90.5, -2.6, 5.0, 1.7, 1.3, -2.6, 36)],
  'five-hundred': [K(1888, 91.0, -2.9, 3.4, 1.6, 1.2, -2.9, 30), K(2065, 91.0, -2.9, 3.2, 1.6, 1.2, -2.9, 30)],
  'not-broken': [K(2066, 90, -2.2, 5.2, 1.7, 1.3, -2.2, 36), K(2110, 90, -2.2, 5.0, 1.7, 1.3, -2.2, 36)],
  'tank-smaller': [K(2111, 90.8, -2.9, 4.4, 1.6, 1.0, -2.9, 32), K(2165, 90.8, -2.9, 4.2, 1.6, 1.0, -2.9, 32)],
  'check-settings': [K(2166, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2220, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'eating-most': [K(2221, 0.32, 0.7, 4.2, 1.6, 1.0, 0.7, 30), K(2298, 0.32, 0.7, 4.0, 1.6, 1.0, 0.7, 30)],
  'lower-bright': [K(2299, 0.3, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2340, 0.3, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'turn-off': [K(2341, 0, 0.5, 5.2, 1.7, 1.3, 0.5, 36), K(2404, 0, 0.5, 5.0, 1.7, 1.3, 0.5, 36)],
  'never-lying': [K(2405, 0.6, -0.2, 4.8, 1.7, 1.3, -0.2, 34), K(2477, 0.6, -0.2, 4.6, 1.7, 1.3, -0.2, 34)],
  'trying-tell': [K(2478, 1.2, -0.2, 3.4, 1.9, 0.7, -0.2, 30), K(2543, 1.2, -0.2, 3.0, 1.9, 0.7, -0.2, 30)],
  'tired': [K(2544, 0.6, -0.5, 8.8, 2.4, 1.6, -0.5, 44), K(2575, 0.6, -0.5, 8.4, 2.4, 1.6, -0.5, 44)],
};
const KICKS = [{ f: 2405, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'never-lying' ? KICKS : [] });
  // white flashes for the place jumps (set changes only)
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(271), flash(1014), flash(1328), flash(1538), flash(1845), flash(2166));
  const LV = ['hook-100', 'now-sixty', 'barely-used', 'where-power', 'one-more-thief', 'notifications', 'every-buzz', 'wake-up-costs', 'nobody-tells', 'check-settings', 'eating-most', 'lower-bright', 'turn-off', 'never-lying', 'trying-tell', 'tired'];
  const PH = ['biggest-thief', 'your-screen', 'full-bright', 'not-alone', 'apps-awake', 'feeds-refresh', 'email', 'maps', 'pocket', 'batteries-wear', 'five-hundred', 'not-broken', 'tank-smaller'];
  const TW = ['signal', 'far-tower', 'shouting-burns'];
  const PK = ['heat', 'hot-phone', 'hot-battery-ages'];
  if (LV.includes(S.id)) c.shadowAt = [0, 1.5, 0];
  if (PH.includes(S.id)) c.shadowAt = [90, 1.5, 0];
  if (TW.includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (PK.includes(S.id)) c.shadowAt = [135, 1.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['biggest-thief', 'signal', 'tired'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// wave: frame number — tower light blinks, gears turn, app icons bob (main.js).
export const worldAt = (f) => {
  const S = shotAt(f);
  return { wave: f };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'nightblue' ? '#b8ccff' : S.light === 'night' ? '#c8d4ff' : S.light === 'sunset' ? '#ffd9a8' : '#ffffff';
  const hero = (o, pos = [0, 0, 0.5], extra = {}) => out.push(R(T, 'traveller', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook-100': {
      // on the sofa, big grin, holds the phone up toward the camera ("100%")
      hero({ expr: 'grin', R: 'lift', L: 'hang', look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'now-sixty': {
      // eyes wide behind the phone at its depth (z 0.7) — "Now it is at sixty."
      hero({ expr: 'shock', R: 'hang', L: 'hang', look: 0.4 }, [0.1, 0, 0.7]);
      break;
    }
    case 'barely-used': {
      // shrugs, puzzled, palms up
      hero({ expr: 'squint', R: 'up', L: 'up', look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'where-power': {
      // squints, looks around, hand on cheek
      hero({ expr: 'squint', R: 'cheek', L: 'hang', look: 0.4, headTilt: -8 }, [0, 0, 0.5]);
      break;
    }
    case 'biggest-thief': {
      // tiny at the foot of the GIANT phone (at its depth, z -2.2), points up at it
      hero({ expr: 'grin', R: 'point', L: 'hang', look: 0.5 }, [90, 0, -2.2]);
      break;
    }
    case 'your-screen': {
      // points at the giant bright screen (at its depth, z -2.7)
      hero({ expr: 'shock', R: 'point', L: 'hang', look: 0.5 }, [90.55, 0, -2.7]);
      break;
    }
    case 'full-bright': {
      // shields his eyes from the screen glow
      hero({ expr: 'squint', R: 'temple', L: 'hang', look: 0.4 }, [90, 0, -2.2]);
      break;
    }
    case 'not-alone': {
      // turns, looks over his shoulder at the app icons appearing behind him
      hero({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.4, headTilt: 6 }, [90, 0, -2.2]);
      break;
    }
    case 'apps-awake': {
      // hands up in alarm — dozens of apps are still awake
      hero({ expr: 'shock', R: 'up', L: 'hang', look: 0.4 }, [90, 0, -2.2]);
      break;
    }
    case 'feeds-refresh': break; // prop only: SOCIAL icon spins
    case 'email': break; // prop only: MAIL icon, envelope flapping
    case 'maps': break; // prop only: MAPS icon with pin + dotted route
    case 'pocket': {
      // hand in pocket — the phone is in there, still glowing and working
      hero({ expr: 'neutral', R: 'hip', L: 'hang', look: 0.4 }, [90, 0, -2.2]);
      break;
    }
    case 'signal': {
      // tiny at the foot of the hill, the tower far away
      hero({ expr: 'neutral', R: 'hang', L: 'hang', look: 0.4 }, [-45, 0, -2.0]);
      break;
    }
    case 'far-tower': {
      // cups his hands and shouts at the distant tower
      hero({ expr: 'shock', R: 'cheek', L: 'cheek', look: 0.5 }, [-45, 0, -2.0]);
      break;
    }
    case 'shouting-burns': {
      // shouting, arms up — the battery bar drains beside him
      hero({ expr: 'shock', R: 'up', L: 'up', look: 0.5 }, [-45, 0, -2.0]);
      break;
    }
    case 'heat': {
      // wipes sweat under the blazing sun, phone steaming
      hero({ expr: 'pained', R: 'temple', L: 'hang', look: 0.3 }, [135, 0, 0.5]);
      break;
    }
    case 'hot-phone': {
      // squints at the steaming phone at its depth (z 0.35)
      hero({ expr: 'squint', R: 'hang', L: 'hang', look: 0.4 }, [135.1, 0, 0.35]);
      break;
    }
    case 'hot-battery-ages': {
      // fans the phone with his hand, waving it back and forth
      hero({ expr: 'neutral', R: 'wave', L: 'hang', wv: f * 0.3, look: 0.4 }, [135, 0, 0.5]);
      break;
    }
    case 'one-more-thief': {
      // finger up, looks around conspiratorially
      hero({ expr: 'squint', R: 'up', L: 'hang', look: 0.4, headTilt: 6 }, [0, 0, 0.5]);
      break;
    }
    case 'notifications': {
      // startled by the buzzing phone at its depth (z 0.7)
      hero({ expr: 'shock', R: 'hang', L: 'hang', look: 0.4 }, [0.1, 0, 0.7]);
      break;
    }
    case 'every-buzz': {
      // winces as the screen lights up again and again
      hero({ expr: 'pained', R: 'hang', L: 'hang', look: 0.4 }, [0.1, 0, 0.7]);
      break;
    }
    case 'wake-up-costs': {
      // hand on stomach — every wake-up costs power, and he feels it
      hero({ expr: 'pained', R: 'belly', L: 'hang', look: 0.3 }, [0, 0, 0.5]);
      break;
    }
    case 'nobody-tells': {
      // leans in close, finger to lips — "Here is the part nobody tells you."
      hero({ expr: 'squint', R: 'cheek', L: 'hang', look: 0.5, headTilt: 6 }, [0, 0, 0.5]);
      break;
    }
    case 'batteries-wear': {
      // taps the big battery tank (hero at z -2.5, reaching toward the tank at z -2.9)
      hero({ expr: 'neutral', R: 'reach', L: 'hang', lift: 0.3, look: 0.4 }, [90.3, 0, -2.5]);
      break;
    }
    case 'five-hundred': break; // prop only: tank gauge "500 CHARGES" -> "80%"
    case 'not-broken': {
      // shakes his head, smiles, palms up — "Your phone is not broken."
      hero({ expr: 'smile', R: 'up', L: 'up', look: 0.4, headTilt: q(4 * Math.sin(f * 0.25), 1) }, [90, 0, -2.2]);
      break;
    }
    case 'tank-smaller': break; // prop only: small tank beside the big tank
    case 'check-settings': {
      // holds the phone up, showing the battery settings list
      hero({ expr: 'neutral', R: 'lift', L: 'hang', look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'eating-most': {
      // squints at the settings list at the phone's depth (z 0.7)
      hero({ expr: 'squint', R: 'cheek', L: 'hang', look: 0.4 }, [0.1, 0, 0.7]);
      break;
    }
    case 'lower-bright': {
      // reaches to slide the brightness bar down
      hero({ expr: 'neutral', R: 'reach', L: 'hang', lift: 0.2, look: 0.4 }, [0, 0, 0.5]);
      break;
    }
    case 'turn-off': {
      // smiles, calm, as the app icons fall asleep one by one
      hero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3, headTilt: -4 }, [0, 0, 0.5]);
      break;
    }
    case 'never-lying': {
      // smiles, calm, beside the phone resting on its charger
      hero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.3 }, [0.6, 0, -0.2]);
      break;
    }
    case 'trying-tell': break; // prop only: the sleepy phone screen "Zzz"
    case 'tired': {
      // tucks the phone in on its tiny pillow, eyes soft — "it is tired."
      hero({ expr: 'smile', R: 'hang', L: 'hang', look: 0.1, headTilt: -6, tilt: -4 }, [0.9, 0, -0.2]);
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
  if (S.id === 'where-power') {
    out.push(FX('where', (p) => T.fxBig(p, 'WHERE DID', 'IT GO?'), [0, 2.30, -2.0], 0.65));
  }
  if (S.id === 'far-tower') {
    out.push(FX('shout', (p) => T.fxBig(p, 'SHOUTING'), [-45, 1.85, -3.5], 0.65));
  }
  if (S.id === 'notifications') {
    out.push(FX('buzz', (p) => T.fxBig(p, 'BUZZ!'), [0.55, 1.15, 0.7], 0.5));
  }
  if (S.id === 'turn-off') {
    // the app icons fall asleep one by one: a "Zzz" appears over each icon in turn
    if (f >= 2341) out.push(FX('zzz1', (p) => T.fxBig(p, 'Zzz'), [-0.7, 1.95, -0.3], 0.45));
    if (f >= 2362) out.push(FX('zzz2', (p) => T.fxBig(p, 'Zzz'), [0, 2.15, -0.3], 0.45));
    if (f >= 2383) out.push(FX('zzz3', (p) => T.fxBig(p, 'Zzz'), [0.7, 1.95, -0.3], 0.45));
  }
  return out;
};

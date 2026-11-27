// Shot plan for "Why Do We Yawn When We See Someone Else Yawn?" — timed to voice_natural.mp3 (81.131 s, 30 fps).
// Phrases: 0 "Someone yawns across the room." 0.00-1.46 | 1 "And before you can stop yourself..." 1.94-3.48 |
// 2 "you yawn too." 3.88-4.76 | 3 "You are not tired." 5.27-6.23 | 4 "You slept fine." 6.57-7.28 |
// 5 "So why did your body just copy a stranger?" 7.83-9.93 | 6 "Because yawning is contagious." 10.25-11.62 |
// 7 "In lab studies, about half of adults yawn," 12.21-14.71 | 8 "just from watching a video of someone else yawning." 15.13-17.28 |
// 9 "Hearing a yawn works too." 18.14-19.58 | 10 "Even reading about yawning can do it." 20.11-21.89 |
// 11 "And here is the strange part." 22.47-23.67 | 12 "It is not about needing more air." 24.32-25.92 |
// 13 "Scientists settled that years ago." 26.30-27.95 | 14 "Your brain has a shortcut," 28.97-30.26 |
// 15 "for copying the people around you." 30.62-32.09 | 16 "It is the same wiring that helps you learn," 32.66-34.98 |
// 17 "move as a group," 35.31-36.41 | 18 "and read how others feel." 36.70-37.89 |
// 19 "When you see a yawn," 38.57-39.75 | 20 "your brain quietly rehearses it." 39.99-41.58 |
// 21 "And sometimes," 42.16-43.04 | 22 "the rehearsal escapes." 43.32-44.55 | 23 "You yawn." 45.03-45.69 |
// 24 "Brain scans back this up." 46.38-47.81 | 25 "When people catch a yawn," 48.82-49.98 |
// 26 "a brain area called the inferior frontal gyrus lights up." 50.27-53.63 |
// 27 "It belongs to the mirror neuron network," 54.32-56.13 | 28 "which fires both when you act," 56.50-58.23 |
// 29 "and when you watch someone act." 58.53-59.77 | 30 "Nobody has proven that mirror neurons are the whole answer." 60.58-63.31 |
// 31 "The evidence is still mixed." 63.89-65.17 | 32 "But the pattern is clear." 65.62-66.73 |
// 33 "The closer you feel to someone," 67.29-68.98 | 34 "the more likely you are to catch their yawn." 69.34-71.53 |
// 35 "So, if you yawned while watching this..." 72.31-74.40 | 36 "congratulations." 74.98-76.05 |
// 37 "That was not boredom." 76.63-77.51 | 38 "That was your brain," 78.05-78.99 |
// 39 "syncing with another human being." 79.15-80.75
import { camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30, TOTAL = 2434, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 142, light: 'day' },
  { id: 'nottired', a: 143, b: 218, light: 'lamp' },
  { id: 'question', a: 219, b: 297, light: 'day' },
  { id: 'contagious', a: 298, b: 348, light: 'lab' },
  { id: 'labstudy', a: 349, b: 518, light: 'lab' },
  { id: 'hearing', a: 519, b: 587, light: 'lab' },
  { id: 'reading', a: 588, b: 656, light: 'lamp' },
  { id: 'strangepart', a: 657, b: 777, light: 'day' },
  { id: 'settled', a: 778, b: 838, light: 'lab' },
  { id: 'shortcut', a: 839, b: 962, light: 'night' },
  { id: 'wiring', a: 963, b: 1049, light: 'night' },
  { id: 'group', a: 1050, b: 1136, light: 'golden' },
  { id: 'seeyawn', a: 1137, b: 1192, light: 'golden' },
  { id: 'rehearse', a: 1193, b: 1336, light: 'night' },
  { id: 'youyawn', a: 1337, b: 1370, light: 'golden' },
  { id: 'scans', a: 1371, b: 1608, light: 'lab' },
  { id: 'mirrornet', a: 1609, b: 1793, light: 'night' },
  { id: 'notproven', a: 1794, b: 2001, light: 'lab' },
  { id: 'closer', a: 2002, b: 2145, light: 'golden' },
  { id: 'payoff', a: 2146, b: 2433, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, glint: '#effaff', vig: 0.2, shadowExt: 18 },
  lamp: { az: 200, el: 30, sky: '#2a2438', ground: '#3a2f28', hemi: 0.85, sun: '#ffb46c', sunI: 1.9, fog: '#2a2438', fogNear: 40, fogFar: 500,
    skyTop: '#1e1830', skyHor: '#4a3a5a', sat: 1.05, glint: '#ffd9a0', vig: 0.3, shadowExt: 14 },
  lab: { az: 120, el: 55, sky: '#d8e4f0', ground: '#7a8a9a', hemi: 1.2, sun: '#ffffff', sunI: 2.6, fog: '#d8e4f0', fogNear: 70, fogFar: 900,
    skyTop: '#6a9ac8', skyHor: '#dceaf4', sat: 1.05, glint: '#ffffff', vig: 0.18, shadowExt: 18 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  night: { az: 200, el: 30, sky: '#1e2c52', ground: '#232c48', hemi: 0.95, sun: '#8aa8ff', sunI: 1.6, fog: '#1e2c52', fogNear: 40, fogFar: 500,
    skyTop: '#16224a', skyHor: '#2a3a6e', sat: 1.05, glint: '#bcd0ff', vig: 0.28, shadowExt: 14 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook' || S.id === 'question') L.shadowExt = 8;
  if (S.id === 'labstudy') L.shadowExt = 30;
  return L;
};

// ---------- cameras ----------
// Living room: hero (0,0,1.5), stranger (-1.4,0,0.6), sofa (0,0,-2.6), lamp (2.4,0,-1.2), window back wall z=-5.5.
// Lab: centre (45,0,0), scientist (45,0,1.5), hero (46.6,0,1.8), chart board (45,2.3,-4.2), screen (43.2,2.1,-4.2).
// Brain interior: centre (-45,0,0), brain prop (-45,2.4,-4), neuron tubes along floor.
// Park: centre (0,0,45), bench (0,0,43), friends walk along z=44.5.
const CAMS = {
  hook: [
    { f: 0, pos: [-1.4, 1.7, 5.2], look: [-1.2, 1.7, 0.6], fov: 34 },
    { f: 110, pos: [-1.35, 1.68, 5.0], look: [-1.2, 1.7, 0.6], fov: 33 },
    { f: 116, pos: [0.9, 1.7, 5.2], look: [0.9, 1.7, 1.5], fov: 34 },
    { f: 142, pos: [0.85, 1.65, 4.7], look: [0.9, 1.7, 1.5], fov: 32 },
  ],
  nottired: [
    { f: 143, pos: [0, 1.7, 6.0], look: [0, 1.6, 1.5], fov: 36 },
    { f: 218, pos: [0, 1.65, 5.4], look: [0, 1.6, 1.5], fov: 34 },
  ],
  question: [
    { f: 219, pos: [0.3, 1.8, 6.2], look: [0, 1.6, 1.5], fov: 34 },
    { f: 297, pos: [0.2, 1.75, 5.6], look: [0, 1.6, 1.5], fov: 32 },
  ],
  contagious: [
    { f: 298, pos: [45, 3.4, 11.5], look: [45, 1.6, 0], fov: 44 },
    { f: 348, pos: [45, 3.2, 10.8], look: [45, 1.6, 0], fov: 42 },
  ],
  labstudy: [
    { f: 349, pos: [45, 2.4, 1.2], look: [45, 2.3, -4.2], fov: 38 },
    { f: 440, pos: [45, 2.4, 1.0], look: [45, 2.3, -4.2], fov: 36 },
    { f: 441, pos: [46.0, 2.0, 2.5], look: [44.0, 1.9, -2.5], fov: 40 },
    { f: 518, pos: [45.8, 1.95, 2.2], look: [44.0, 1.9, -2.5], fov: 38 },
  ],
  hearing: [
    { f: 519, pos: [45.45, 1.8, 6.0], look: [45.45, 1.6, 1.6], fov: 38 },
    { f: 587, pos: [45.45, 1.75, 5.5], look: [45.45, 1.6, 1.6], fov: 36 },
  ],
  reading: [
    { f: 588, pos: [0, 1.7, 5.2], look: [0, 1.5, 1.5], fov: 32 },
    { f: 656, pos: [0, 1.65, 4.8], look: [0, 1.5, 1.5], fov: 30 },
  ],
  strangepart: [
    { f: 657, pos: [0, 1.7, 6.0], look: [0, 1.7, 1.5], fov: 34 },
    { f: 777, pos: [0, 1.65, 5.2], look: [0, 1.7, 1.5], fov: 30 },
  ],
  settled: [
    { f: 778, pos: [45, 1.8, 6.0], look: [45, 1.6, 1.5], fov: 36 },
    { f: 838, pos: [45, 1.75, 5.5], look: [45, 1.6, 1.5], fov: 34 },
  ],
  shortcut: [
    { f: 839, pos: [-45, 3.0, 6.0], look: [-45, 2.2, -3.5], fov: 40 },
    { f: 962, pos: [-45, 2.8, 5.4], look: [-45, 2.2, -3.5], fov: 38 },
  ],
  wiring: [
    { f: 963, pos: [-43.8, 2.9, 3.6], look: [-45, 2.3, -3.5], fov: 38 },
    { f: 1049, pos: [-44.0, 2.85, 3.3], look: [-45, 2.3, -3.5], fov: 36 },
  ],
  group: [
    { f: 1050, pos: [0, 2.2, 51.5], look: [0, 1.4, 44], fov: 42 },
    { f: 1136, pos: [0, 2.0, 50.8], look: [0, 1.4, 44], fov: 40 },
  ],
  seeyawn: [
    { f: 1137, pos: [0, 1.8, 49.6], look: [0, 1.6, 44.2], fov: 36 },
    { f: 1192, pos: [0, 1.75, 49.0], look: [0, 1.6, 44.2], fov: 34 },
  ],
  rehearse: [
    { f: 1193, pos: [-43.2, 4.2, 3.5], look: [-45, 2.0, -3.5], fov: 40 },
    { f: 1336, pos: [-43.4, 4.0, 3.2], look: [-45, 2.0, -3.5], fov: 38 },
  ],
  youyawn: [
    { f: 1337, pos: [0, 1.7, 48.0], look: [0, 1.6, 44.2], fov: 30 },
    { f: 1370, pos: [0, 1.65, 47.6], look: [0, 1.6, 44.2], fov: 28 },
  ],
  scans: [
    { f: 1371, pos: [45, 2.4, 1.4], look: [45, 2.2, -4.2], fov: 38 },
    { f: 1464, pos: [45, 2.35, 1.0], look: [45, 2.2, -4.2], fov: 36 },
    { f: 1465, pos: [45.6, 1.8, 5.8], look: [45.4, 1.6, 1.5], fov: 36 },
    { f: 1608, pos: [45.5, 1.75, 5.3], look: [45.4, 1.6, 1.5], fov: 34 },
  ],
  mirrornet: [
    { f: 1609, pos: [-45, 2.6, 6.5], look: [-45.6, 2.2, -3.5], fov: 42 },
    { f: 1793, pos: [-45, 2.5, 5.9], look: [-45.6, 2.2, -3.5], fov: 40 },
  ],
  notproven: [
    { f: 1794, pos: [45, 1.8, 6.2], look: [45, 1.6, 1.5], fov: 36 },
    { f: 2001, pos: [45, 1.75, 5.6], look: [45, 1.6, 1.5], fov: 34 },
  ],
  closer: [
    { f: 2002, pos: [0, 1.8, 49.6], look: [0, 1.6, 44.2], fov: 36 },
    { f: 2145, pos: [0, 1.75, 49.0], look: [0, 1.6, 44.2], fov: 34 },
  ],
  payoff: [
    { f: 2146, pos: [0, 1.8, 7.0], look: [0, 1.7, 1.5], fov: 34 },
    { f: 2433, pos: [0, 1.75, 6.6], look: [0.2, 1.7, 1.5], fov: 36 },
  ],
};
const KICKS = [{ f: 2169, a: 0.05 }, { f: 2400, a: 0.03 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: S.id === 'payoff' ? KICKS : [] });
  // white flashes for the place jumps: lab f298, brain f839, park f1050, brain f1193, lab f1371, brain f1609, lab f1794, park f2002
  const flash = (a) => (f >= a && f < a + 6 ? (1 - (f - a) / 6) * 0.85 : 0);
  c.flash = Math.max(flash(298), flash(839), flash(1050), flash(1193), flash(1371), flash(1609), flash(1794), flash(2002));
  if (['hook', 'nottired', 'question', 'reading', 'strangepart', 'payoff'].includes(S.id)) c.shadowAt = [0, 1.5, 1.5];
  if (['contagious', 'labstudy', 'hearing', 'settled', 'scans', 'notproven'].includes(S.id)) c.shadowAt = [45, 1.5, 0];
  if (['shortcut', 'wiring', 'rehearse', 'mirrornet'].includes(S.id)) c.shadowAt = [-45, 1.5, 0];
  if (['group', 'seeyawn', 'youyawn', 'closer'].includes(S.id)) c.shadowAt = [0, 1.5, 44];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, [-1.2, 1.7, 0.6]), cinf: 11 };
    case 'nottired': return { focus: dist(C.pos, [0, 1.6, 1.5]), cinf: 11 };
    case 'question': return { focus: dist(C.pos, [0, 1.6, 1.5]), cinf: 11 };
    case 'contagious': return { focus: 30, cinf: 0 };
    case 'labstudy': return { focus: f < 441 ? dist(C.pos, [45, 2.3, -4.2]) : dist(C.pos, [44.3, 1.9, -2.0]), cinf: 10 };
    case 'hearing': return { focus: dist(C.pos, [45.45, 1.6, 1.6]), cinf: 10 };
    case 'reading': return { focus: dist(C.pos, [0, 1.5, 1.5]), cinf: 12 };
    case 'strangepart': return { focus: dist(C.pos, [0, 1.7, 1.5]), cinf: 11 };
    case 'settled': return { focus: dist(C.pos, [45, 1.6, 1.5]), cinf: 10 };
    case 'shortcut': return { focus: dist(C.pos, [-45, 2.2, -3.5]), cinf: 9 };
    case 'wiring': return { focus: dist(C.pos, [-45, 2.4, -4]), cinf: 12 };
    case 'group': return { focus: dist(C.pos, [0, 1.4, 44]), cinf: 10 };
    case 'seeyawn': return { focus: dist(C.pos, [0, 1.6, 44.2]), cinf: 11 };
    case 'rehearse': return { focus: 12, cinf: 0 };
    case 'youyawn': return { focus: dist(C.pos, [0, 1.6, 44.2]), cinf: 13 };
    case 'scans': return { focus: dist(C.pos, [45, 2.2, -4.2]), cinf: 10 };
    case 'mirrornet': return { focus: dist(C.pos, [-45, 2.2, -3.5]), cinf: 11 };
    case 'notproven': return { focus: dist(C.pos, [45, 1.6, 1.5]), cinf: 10 };
    case 'closer': return { focus: dist(C.pos, [0, 1.6, 44.2]), cinf: 11 };
    case 'payoff': return { focus: dist(C.pos, [0, 1.7, 1.5]), cinf: lerp(6, 12, smooth(ramp(f, 2146, 2433))) };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
// brainGlow: 0..1 how brightly the brain prop glows. neuron: 0..1 how much of the network is lit.
// burst: 0..1 rehearsal-escape flash. scanGlow: 0..1 pulsing glow on the scan spot. syncGlow: payoff warmth.
export const worldAt = (f) => {
  const S = shotAt(f);
  let brainGlow = 0, neuron = 0, burst = 0, scanGlow = 0, syncGlow = 0, lampGlow = 0;
  if (S.id === 'nottired') lampGlow = 1;
  if (S.id === 'reading') lampGlow = 1;
  if (S.id === 'shortcut') { brainGlow = smooth(ramp(f, 860, 950)); neuron = smooth(ramp(f, 900, 960)); }
  if (S.id === 'wiring') { brainGlow = 0.8; neuron = 0.9 + 0.1 * Math.sin(f * 0.08); }
  if (S.id === 'rehearse') { brainGlow = 0.7 + 0.3 * Math.sin(f * 0.06); neuron = smooth(ramp(f, 1200, 1300)); burst = smooth(ramp(f, 1300, 1336)); }
  if (S.id === 'scans') scanGlow = f >= 1508 ? 0.6 + 0.4 * Math.sin(f * 0.15) : 0.3;
  if (S.id === 'mirrornet') { brainGlow = 0.85; neuron = 1; }
  if (S.id === 'payoff') syncGlow = smooth(ramp(f, 2341, 2433));
  return { brainGlow, neuron, burst, scanGlow, syncGlow, lampGlow, flag: Math.sin(f * 0.06) };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : S.light === 'night' ? '#c8d4ff' : S.light === 'lamp' ? '#ffd9a0' : S.light === 'lab' ? '#eef4ff' : '#ffffff';
  const hero = (o, pos = [0, 0, 1.5], extra = {}) => out.push(R(T, 'hero', { seed: 3, blink: blinkAt(f, 3), ...idle(f, 3), ...o }, pos, { tint, ...extra }));
  const friend = (o, pos, extra = {}) => out.push(R(T, 'friend', { seed: 6, blink: blinkAt(f, 6), ...idle(f, 6), ...o }, pos, { tint, ...extra }));
  const stranger = (o, pos, extra = {}) => out.push(R(T, 'stranger', { seed: 8, blink: blinkAt(f, 8), ...idle(f, 8), ...o }, pos, { tint, ...extra }));
  const scientist = (o, pos = [45, 0, 1.5], extra = {}) => out.push(R(T, 'scientist', { seed: 11, blink: blinkAt(f, 11), ...idle(f, 11), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': {
      // stranger yawns from f5; hero (right edge) starts yawning at f116 "you yawn too."
      stranger({ expr: f < 10 ? 'neutral' : 'yawn', R: f >= 20 ? 'cheek' : 'hang', L: 'hang', look: 0.2, headTilt: f >= 10 ? -4 : 0 }, [-1.4, 0, 0.6]);
      hero({ expr: f >= 116 ? 'yawn' : 'neutral', R: f >= 116 ? 'cheek' : 'hang', L: 'hang', look: 0.2 }, [0.9, 0, 1.5]);
      break;
    }
    case 'nottired': {
      hero({ expr: f < 197 ? 'stern' : 'neutral', R: f < 197 ? 'belly' : 'hang', L: 'hang', look: 0.3, headTilt: f < 197 ? 3 : 0 });
      break;
    }
    case 'question': {
      hero({ expr: 'squint', R: 'temple', L: 'hang', look: 0.4, headTilt: 4 });
      break;
    }
    case 'contagious': {
      scientist({ expr: 'grin', R: 'point', L: 'hang', look: 0.3 });
      hero({ expr: 'neutral', L: 'hang', R: 'hang', look: -0.3 }, [45.9, 0, 1.8]);
      break;
    }
    case 'labstudy': {
      if (f < 441) {
        // chart close-up only — no actors (camera is tight on the board)
      } else {
        // watching the yawning face on the screen — hero catches it at f470
        hero({ expr: f >= 470 ? 'yawn' : 'neutral', R: f >= 470 ? 'cheek' : 'hang', L: 'hang', look: 0.3 }, [44.6, 0, -1.0]);
      }
      break;
    }
    case 'hearing': {
      scientist({ expr: 'neutral', R: 'cheek', L: 'hang', look: 0.3 });
      hero({ expr: f >= 550 ? 'yawn' : 'neutral', R: f >= 550 ? 'cheek' : 'hang', L: 'hang', look: -0.3 }, [45.9, 0, 1.7]);
      break;
    }
    case 'reading': {
      hero({ expr: f >= 630 ? 'yawn' : 'neutral', R: f >= 630 ? 'cheek' : 'belly', L: 'hang', look: 0.1, headTilt: f >= 630 ? -3 : 0 });
      break;
    }
    case 'strangepart': {
      const wave = f >= 729; // "It is not about needing more air."
      hero({ expr: 'grin', R: wave ? 'wave' : 'point', L: 'hang', look: 0.4, headTilt: 4 });
      break;
    }
    case 'settled': {
      scientist({ expr: 'grin', R: f >= 800 ? 'thumb' : 'point', L: 'hang', look: 0.3 });
      break;
    }
    case 'shortcut': {
      // two small figures mirroring each other beside the brain
      hero({ expr: 'smile', R: 'wave', L: 'hang', look: 0.3 }, [-45.9, 0, -0.5]);
      friend({ expr: 'smile', R: 'wave', L: 'hang', look: -0.3 }, [-44.1, 0, -0.5]);
      break;
    }
    case 'wiring': {
      // brain close-up only — the travelling neuron dots carry this beat
      break;
    }
    case 'group': {
      // three friends walking in step along the park path (z=44.5)
      const d = ((f - 1050) / 30) * 0.55; // slow drift along the path
      hero({ expr: 'smile', L: 'hang', R: 'hang', look: 0.2, step: ((f - 1050) / 30) * 0.55 / 1.6 }, [-0.9 + d * 0.3, 0, 44.5]);
      friend({ expr: 'smile', L: 'hang', R: 'hang', look: -0.2, step: ((f - 1050) / 30) * 0.55 / 1.6 }, [0.1 + d * 0.3, 0, 44.8]);
      stranger({ expr: 'smile', L: 'hang', R: 'hang', look: 0.2, step: ((f - 1050) / 30) * 0.55 / 1.6 }, [1.0 + d * 0.3, 0, 44.5]);
      break;
    }
    case 'seeyawn': {
      friend({ expr: f >= 1150 ? 'yawn' : 'neutral', R: f >= 1150 ? 'cheek' : 'hang', L: 'hang', look: 0.2 }, [-0.55, 0, 44.2]);
      hero({ expr: f >= 1150 ? 'shock' : 'neutral', L: 'hang', R: 'hang', look: -0.4 }, [0.55, 0, 44.2]);
      break;
    }
    case 'youyawn': {
      hero({ expr: 'yawn', R: 'cheek', L: 'hang', look: 0.1, headTilt: -3 }, [0, 0, 44.2]);
      break;
    }
    case 'scans': {
      if (f >= 1465) scientist({ expr: 'grin', R: 'point', L: 'hang', look: 0.3 });
      break;
    }
    case 'mirrornet': {
      // hero waves, friend mirrors the wave
      const wave = f >= 1694;
      hero({ expr: 'smile', R: wave ? 'wave' : 'hang', L: 'hang', look: 0.3, wv: wave ? f * 0.35 : 0 }, [-45.75, 0, -0.5]);
      friend({ expr: 'smile', R: wave ? 'wave' : 'hang', L: 'hang', look: -0.3, wv: wave ? f * 0.35 : 0 }, [-44.25, 0, -0.5]);
      break;
    }
    case 'notproven': {
      scientist({ expr: f < 1968 ? 'squint' : 'smile', R: f < 1968 ? 'belly' : 'thumb', L: 'hang', look: 0.3 });
      break;
    }
    case 'closer': {
      // arm in arm; friend yawns at f2040, hero catches it at f2100
      friend({ expr: f >= 2040 ? 'yawn' : 'smile', R: f >= 2040 ? 'cheek' : 'hang', L: 'hang', look: 0.2 }, [-0.55, 0, 44.2]);
      hero({ expr: f >= 2100 ? 'yawn' : 'smile', R: f >= 2100 ? 'cheek' : 'hang', L: 'hang', look: -0.2 }, [0.55, 0, 44.2]);
      break;
    }
    case 'payoff': {
      const smile = f >= 2249; // "congratulations."
      hero({ expr: f >= 2390 ? 'yawn' : smile ? 'grin' : 'smile', L: 'hang', R: smile && f < 2390 ? 'thumb' : f >= 2390 ? 'cheek' : 'hang', look: 0.2 });
      if (f >= 2374) friend({ expr: 'yawn', R: 'cheek', L: 'hang', look: 0.2 }, [0.9, 0, 1.6]);
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const W_ = worldAt(f);
  if (S.id === 'nottired' && f >= 197) {
    // Zzz drifting up while hero "slept fine"
    out.push(FX('zzz' + q(f, 0), (p) => T.fxZ(p, (f - 197) / 22), [0.6, 1.3, 2.0], 0.45));
  }
  if (S.id === 'labstudy' && f < 441) {
    out.push(FX('chart', (p) => T.fxChart(p), [45, 1.5, -4.0], 1.0));
  }
  if (S.id === 'labstudy' && f >= 441) {
    out.push(FX('yscreen', (p) => T.fxYawnScreen(p), [43.2, 1.4, -4.0], 0.9));
  }
  if (S.id === 'hearing') {
    // sound waves drifting from the speaker card
    for (let i = 0; i < 3; i++) {
      const t = ((f * 0.02 + i / 3) % 1);
      out.push(FX('snd' + i + q(t, 2), (p) => T.fxSound(p, t), [46.0, 1.7, 2.0], 0.25 + t * 0.2, { alpha: 1 - t }));
    }
  }
  if (S.id === 'reading') {
    out.push(FX('book', (p) => T.fxBook(p), [0.35, 0.75, 2.05], 0.45));
  }
  if (S.id === 'strangepart' && f >= 729) {
    // little puff of air the hero waves away
    const t = clamp((f - 729) / 30, 0, 1);
    out.push(FX('puff' + q(t, 2), (p) => T.fxDust(p, t, '#cfe4f4'), [-0.55, 1.5, 2.0], 0.35));
  }
  if (S.id === 'settled' && f >= 800) {
    out.push(FX('check', (p) => T.fxCheck(p), [45.35, 2.05, 2.2], 0.45));
  }
  if (S.id === 'shortcut' || S.id === 'wiring' || S.id === 'mirrornet') {
    // neuron dots racing along the floor tubes
    for (let i = 0; i < 3; i++) {
      const t = clamp((f - 860 - i * 40) / 110, 0, 1);
      const x = lerp(-47.5 + i * 1.2, -42.5 - i * 0.8, t), z = lerp(-3.5 + i * 1.5, 2.5 - i * 0.5, t);
      out.push(FX('neu' + i + q(t, 2), (p) => T.fxSignal(p), [x, 0.35, z], 0.3));
    }
  }
  if (S.id === 'rehearse') {
    for (let i = 0; i < 5; i++) {
      const t = ((f * 0.012 + i / 5) % 1);
      out.push(FX('neu' + i, (p) => T.fxSignal(p), [-47 + i * 1.0, 1.2 + Math.sin(i * 2.1 + f * 0.05) * 0.7 + t * 1.6, -1.5 + (i % 3) * 1.2], 0.22));
    }
    if (W_.burst > 0) out.push(FX('burst' + q(W_.burst, 2), (p) => T.fxBurst(p, W_.burst, '#fff3b0', 12, 40, 260), [-45, 2.4, -3.2], 0.9));
  }
  if (S.id === 'scans' && f < 1465) {
    out.push(FX('scan', (p) => T.fxScan(p, W_.scanGlow), [45, 1.3, -4.0], 1.0));
  }
  if (S.id === 'mirrornet') {
    // diagram hangs on the back wall, left of the brain prop (cards stand up from their y position)
    out.push(FX('mdiag', (p) => T.fxMirrorDiagram(p), [-47.6, 1.5, -5.5], 0.9));
  }
  if (S.id === 'notproven' && f < 1968) {
    out.push(FX('qmark', (p) => T.fxQuestion(p), [45.4, 1.9, 2.2], 0.45));
  }
  if (S.id === 'notproven' && f >= 1916 && f < 1968) {
    out.push(FX('mixed', (p) => T.fxMixed(p), [44.6, 1.5, 2.3], 0.45));
  }
  if (S.id === 'payoff' && W_.syncGlow > 0.2) {
    out.push(FX('sync' + q(W_.syncGlow, 2), (p) => T.fxSync(p, W_.syncGlow), [0.55, 2.35, 2.0], 0.3));
  }
  return out;
};

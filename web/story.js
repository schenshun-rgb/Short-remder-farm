// #28 — "Why Does the Moon Look Bigger on the Horizon?" (education lane, queue_ricksclips #25)
// Narration: CPU Chatterbox Brian clone, voice.mp3 FINALIZED from real
// timing (work/words.json + phrases.json, silence-align). Duration 85.28s,
// TOTAL = 2558. Style: saturday-hero (Higgsfield
// rotation #5, first use — bright primaries + colour halftone + thick ink).
// Sets: HILL (0,0,0) night hill + rooftops + giant Moon | SKY (90,0,0) night
// clearing, tall trees | ARCHIVE (-90,0,0) painted archive room (1962).
// Cast: generic figures ONLY — no real living person depicted. 'you' = viewer
// (deep-blue top); scientist (white coat, 1962 experiment). Hero prop: the
// Moon — a 3D sphere with crater texture, never a flat card.
// Motion: charmotion §4.5a (speak + chained gestures, never-stops) + camera moves §4.5b.
import { charActor, MOTION_ON } from './charmotion.js';
import { shotCam, idle, blinkAt, ramp, M } from './motion.js';

export const STYLE = 'saturday-hero';
export const FPS = 30, TOTAL = 2558, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 77, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.790, words: [[0.26, 0.433], [0.433, 0.606], [0.606, 0.779], [0.779, 0.952], [0.952, 1.297], [1.461, 1.631], [1.631, 1.802], [1.802, 2.315]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0 }, { type: 'tilt', at: 0.3, dur: 0.4, deg: -5 }, { type: 'nod', at: 0.7, dur: 0.25, n: 1 }] } },
  { id: 'enormous', a: 78, b: 166, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.1 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.838, words: [[0.298, 0.474], [0.474, 0.65], [0.65, 1.178], [1.343, 1.523], [1.523, 1.883], [1.883, 2.243], [2.243, 2.423], [2.423, 2.783]] }, { type: 'tilt', at: 0.05, dur: 0.4, deg: -5 }, { type: 'lean', at: 0.4, dur: 0.4, amt: 0.1 }, { type: 'look', at: 0.7, dur: 0.25, to: 0.5 }] } },
  { id: 'shrink', a: 167, b: 238, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5, dy: 9, shrink: 0.55 },
    move: { type: 'push', amount: 0.1 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.820, words: [[0.177, 0.403], [0.403, 0.629], [0.629, 0.854], [0.854, 1.08], [1.348, 1.614], [1.614, 1.88], [1.88, 2.146]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0 }, { type: 'nod', at: 0.4, dur: 0.35, n: 2 }, { type: 'look', at: 0.7, dur: 0.25, to: -0.4 }] } },
  { id: 'question', a: 239, b: 333, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.822, words: [[0.258, 0.612], [0.612, 0.966], [1.09, 1.398], [1.398, 1.706], [1.998, 2.213], [2.213, 2.429], [2.429, 2.86]] }, { type: 'look', at: 0.05, dur: 0.3, to: -0.5 }, { type: 'shrug', at: 0.35, dur: 0.4 }, { type: 'look', at: 0.7, dur: 0.25, to: 0.5 }] } },
  { id: 'brain', a: 334, b: 421, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.767, words: [[0.324, 0.573], [0.573, 0.822], [0.822, 1.071], [1.071, 1.32], [1.32, 1.569], [1.89, 2.118], [2.118, 2.346], [2.346, 2.573]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.6 }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: 0.6 }, { type: 'turn', at: 0.65, dur: 0.3, to: -0.4 }] } },
  { id: 'thumb', a: 422, b: 547, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.847, words: [[0.345, 0.542], [0.542, 0.74], [0.74, 0.937], [0.937, 1.134], [1.496, 1.685], [1.685, 1.874], [1.874, 2.251], [2.251, 2.628], [2.628, 2.817], [2.817, 3.005], [3.234, 3.457], [3.457, 3.68], [3.68, 3.903]] }, { type: 'reach', at: 0.05, dur: 0.8, arm: 'R' }, { type: 'look', at: 0.45, dur: 0.3, to: 0 }, { type: 'nod', at: 0.75, dur: 0.2, n: 1 }] } },
  { id: 'halfdegree', a: 548, b: 710, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.861, words: [[0.316, 0.517], [0.517, 0.718], [0.718, 0.919], [0.919, 1.32], [1.32, 1.521], [1.521, 1.722], [1.722, 1.922], [1.922, 2.123], [2.43, 2.787], [2.787, 2.966], [2.966, 3.323], [3.596, 3.796], [3.796, 3.995], [3.995, 4.394], [4.394, 4.793], [4.793, 4.993]] }, { type: 'reach', at: 0.05, dur: 0.5, arm: 'R' }, { type: 'tilt', at: 0.45, dur: 0.3, deg: -5 }, { type: 'look', at: 0.7, dur: 0.25, to: 0 }] } },
  { id: 'farther', a: 711, b: 837, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.798, words: [[0.463, 0.622], [0.622, 0.78], [0.78, 0.938], [0.938, 1.255], [1.255, 1.572], [1.572, 1.73], [1.73, 1.888], [1.888, 2.363], [2.641, 2.881], [2.881, 3.12], [3.12, 3.36], [3.36, 3.84]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.6 }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: 0.6 }, { type: 'turn', at: 0.65, dur: 0.3, to: -0.4 }] } },
  { id: 'kilometres', a: 838, b: 992, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.854, words: [[0.405, 0.659], [0.659, 1.167], [1.458, 1.61], [1.61, 1.913], [1.913, 2.065], [2.065, 2.52], [2.52, 3.127], [3.127, 3.43], [3.704, 3.889], [3.889, 4.075], [4.075, 4.26], [4.26, 4.446], [4.446, 4.817]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'look', at: 0.55, dur: 0.3, to: 0 }, { type: 'nod', at: 0.8, dur: 0.15, n: 1 }] } },
  { id: 'fifty', a: 993, b: 1072, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 }, // FIX R1: zoom tightened the frame and hid the 50% FX behind the head
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.754, words: [[0.318, 0.501], [0.501, 0.684], [0.684, 0.867], [0.867, 1.049], [1.049, 1.232], [1.232, 1.597], [1.597, 1.963], [1.963, 2.328]] }, { type: 'surprise', at: 0.05, dur: 0.4 }, { type: 'shake', at: 0.5, dur: 0.4 }] } },
  { id: 'detective', a: 1073, b: 1190, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.837, words: [[0.326, 0.716], [0.716, 0.912], [0.912, 1.107], [1.107, 1.302], [1.302, 1.497], [1.497, 1.888], [1.888, 2.474], [2.788, 2.955], [2.955, 3.121], [3.121, 3.287], [3.287, 3.62]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: 0.5 }, { type: 'nod', at: 0.7, dur: 0.25, n: 2 }] } },
  { id: 'trees', a: 1191, b: 1323, light: 'nightsky', set: 'sky', moon: { x: 90, y: 11, z: -30, r: 3.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.859, words: [[0.318, 0.485], [0.485, 0.652], [0.652, 1.153], [1.424, 1.649], [1.649, 1.874], [1.874, 2.325], [2.325, 2.55], [2.55, 2.775], [2.775, 3.001], [3.001, 3.226], [3.226, 3.451], [3.451, 3.677], [3.677, 4.127]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.6 }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: 0.6 }, { type: 'turn', at: 0.65, dur: 0.3, to: -0.4 }] } },
  { id: 'retina', a: 1324, b: 1465, light: 'nightsky', set: 'sky', moon: { x: 90, y: 18, z: -30, r: 3.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.870, words: [[0.28, 0.473], [0.473, 0.666], [0.666, 0.858], [0.858, 1.051], [1.051, 1.437], [1.812, 2.027], [2.027, 2.243], [2.243, 2.458], [2.458, 2.674], [2.674, 3.32], [3.32, 3.536], [3.536, 3.752], [3.752, 4.398]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'look', at: 0.55, dur: 0.3, to: 0 }, { type: 'nod', at: 0.8, dur: 0.15, n: 1 }] } },
  { id: 'highsky', a: 1466, b: 1581, light: 'nightblue', set: 'hill', moon: { x: 0, y: 16, z: -30, r: 2.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.839, words: [[0.357, 0.556], [0.556, 0.755], [0.755, 0.955], [0.955, 1.154], [1.154, 1.353], [1.526, 1.743], [1.743, 2.178], [2.178, 2.395], [2.665, 2.852], [2.852, 3.04], [3.04, 3.228], [3.228, 3.415], [3.415, 3.603]] }, { type: 'tilt', at: 0.05, dur: 0.4, deg: -5 }, { type: 'look', at: 0.4, dur: 0.3, to: 0 }, { type: 'shake', at: 0.65, dur: 0.3 }] } },
  { id: '1962', a: 1582, b: 1661, light: 'archivelamp', set: 'archive',
    move: { type: 'push', amount: 0.05 } },
  { id: 'experiment', a: 1662, b: 1778, light: 'archivelamp', set: 'archive',
    move: { type: 'push', amount: 0.05 },
    motion: { scientist: [{ type: 'speak', at: 0.0, dur: 0.873, words: [[0.327, 0.505], [0.505, 0.86], [0.86, 1.215], [1.215, 1.393], [1.393, 1.57], [1.57, 1.748], [1.748, 2.103], [2.103, 2.458], [2.458, 2.636], [2.965, 3.093], [3.093, 3.221], [3.221, 3.477], [3.477, 3.733]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: 0.5 }, { type: 'nod', at: 0.7, dur: 0.25, n: 1 }] } },
  { id: 'ground', a: 1779, b: 1894, light: 'archivelamp', set: 'archive',
    move: { type: 'push', amount: 0.05 },
    motion: { scientist: [{ type: 'speak', at: 0.0, dur: 0.881, words: [[0.181, 0.576], [0.576, 0.971], [1.253, 1.574], [1.574, 1.895], [2.257, 2.701], [2.701, 2.922], [2.922, 3.144], [3.144, 3.587]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'look', at: 0.55, dur: 0.3, to: -0.5 }, { type: 'nod', at: 0.8, dur: 0.15, n: 1 }] } },
  { id: 'twist', a: 1895, b: 1994, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'zoom', dfov: -4 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.817, words: [[0.265, 0.461], [0.461, 0.657], [0.657, 0.853], [0.853, 1.049], [1.049, 1.245], [1.487, 2.051], [2.051, 2.238], [2.238, 2.426], [2.426, 2.614], [2.614, 2.989]] }, { type: 'surprise', at: 0.05, dur: 0.4 }, { type: 'shake', at: 0.5, dur: 0.4 }] } },
  { id: 'years', a: 1995, b: 2197, light: 'archivelamp', set: 'archive',
    move: { type: 'push', amount: 0.05 },
    motion: { scientist: [{ type: 'speak', at: 0.0, dur: 0.899, words: [[0.341, 0.764], [0.764, 0.975], [0.975, 1.398], [1.706, 1.921], [1.921, 2.35], [2.35, 2.565], [2.565, 2.78], [2.78, 3.639], [3.639, 3.853], [3.853, 4.283], [4.551, 4.785], [4.785, 5.253], [5.253, 6.19], [6.19, 6.424]] }, { type: 'look', at: 0.05, dur: 0.3, to: -0.5 }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: -0.5 }, { type: 'turn', at: 0.65, dur: 0.3, to: 0.4 }] } },
  { id: 'builds', a: 2198, b: 2302, light: 'nightblue', set: 'hill', moon: { x: 0, y: 7, z: -28, r: 5.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.838, words: [[0.341, 0.644], [0.644, 0.947], [0.947, 1.25], [1.25, 1.554], [1.554, 1.857], [1.857, 2.16], [2.392, 2.612], [2.612, 2.833], [2.833, 3.053], [3.053, 3.274]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'shake', at: 0.35, dur: 0.4 }, { type: 'nod', at: 0.7, dur: 0.25, n: 1 }] } },
  { id: 'cta', a: 2303, b: 2468, light: 'nightblue', set: 'hill', moon: { x: 0, y: 14, z: -30, r: 2.5 },
    move: { type: 'push', amount: 0.05 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.929, words: [[0.232, 0.425], [0.425, 0.618], [0.618, 0.811], [0.811, 1.004], [1.004, 1.197], [1.197, 1.39], [1.39, 1.584], [1.584, 1.777], [1.777, 2.356], [2.529, 2.799], [2.799, 3.068], [3.068, 3.337], [3.337, 3.607], [3.607, 3.876], [4.126, 4.334], [4.334, 4.749], [4.749, 4.956], [4.956, 5.164], [5.164, 5.371]] }, { type: 'reach', at: 0.05, dur: 0.8, arm: 'R' }, { type: 'look', at: 0.45, dur: 0.3, to: 0 }, { type: 'nod', at: 0.7, dur: 0.25, n: 2 }] } },
  { id: 'payoff', a: 2469, b: 2557, light: 'nightblue', set: 'hill', moon: { x: 0, y: 20, z: -30, r: 2.5 },
    move: { type: 'push', amount: 0.1 },
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.872, words: [[0.167, 0.543], [0.543, 0.919], [1.11, 1.384], [1.384, 1.658], [1.658, 2.48], [2.48, 2.755]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0 }, { type: 'nod', at: 0.6, dur: 0.35, n: 2 }] } },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
export const LIGHTS = {
  nightblue: { az: 270, el: 14, sky: '#32427a', ground: '#3a3a4a', hemi: 1.9, sun: '#ffeec8', sunI: 2.8, fog: '#2e3a5e', fogNear: 50, fogFar: 700, skyTop: '#0e1838', skyHor: '#4a5a8e', sunDisc: '#000000', sunSize: 0, sat: 1.0, contrast: 1.06, lift: '#14141e', warm: '#ffe0b0', cool: '#dfe8ff', vig: 0.3, shadowExt: 18, waterDeep: '#16283e', waterShal: '#2e4a6e', glint: '#cfe0ff', }, // FIX R1: night was muddy-dark (means 21-47); hemi/sun up
  nightsky: { az: 270, el: 35, sky: '#26304e', ground: '#33333e', hemi: 1.8, sun: '#ffeec8', sunI: 2.6, fog: '#26304e', fogNear: 50, fogFar: 700, skyTop: '#0c1430', skyHor: '#3e4a7a', sunDisc: '#000000', sunSize: 0, sat: 1.0, contrast: 1.06, lift: '#14141e', warm: '#ffe0b0', cool: '#dfe8ff', vig: 0.3, shadowExt: 18, waterDeep: '#16283e', waterShal: '#2e4a6e', glint: '#cfe0ff', },
  archivelamp: { az: 160, el: 45, sky: '#8a6a4a', ground: '#4a3828', hemi: 1.6, sun: '#ffd9a0', sunI: 2.4, fog: '#4a3828', fogNear: 40, fogFar: 200, skyTop: '#3a2a1e', skyHor: '#8a6a4a', sunDisc: '#000000', sunSize: 0, sat: 1.0, contrast: 1.07, warm: '#ffe8c0', cool: '#e8d8c0', vig: 0.24, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// Static base framing per shot; shotCam applies S.move on top.
// MS ~4.8 m @ fov 34, CU ~3 m @ fov 30, WS ~8 m @ fov 42.
// Sky world x = local x + 90; archive world x = local x - 90.
const CAMS = {
  'hook': { pos: [0, 2.2, 6.5], look: [0, 4.5, -20], fov: 46 },
  'enormous': { pos: [0, 2.2, 6.0], look: [0, 5.0, -22], fov: 44 },
  'shrink': { pos: [0, 2.2, 6.5], look: [0, 6.0, -20], fov: 46 },
  'question': { pos: [0, 1.7, 4.8], look: [0, 1.1, -0.5], fov: 34 },
  'brain': { pos: [0.8, 1.7, 4.8], look: [0, 1.1, -0.5], fov: 34 },
  'thumb': { pos: [0.8, 0.9, 4.6], look: [0, 2.2, -8], fov: 34 }, // FIX R3: low angle — the raised hand lands against the Moon (the thumb test),
  'halfdegree': { pos: [0, 4.0, 2.0], look: [0, 8, -28], fov: 28 }, // FIX R1: house blocked the Moon; pure Moon ECU over the rooftops,
  'farther': { pos: [0, 1.7, 4.2], look: [0, 2.5, -12], fov: 38 },
  'kilometres': { pos: [0, 1.7, 4.8], look: [0, 3.0, -16], fov: 36 },
  'fifty': { pos: [0, 1.7, 4.8], look: [0, 1.15, -0.5], fov: 32 },
  'detective': { pos: [-0.8, 1.7, 4.8], look: [0, 1.1, -0.5], fov: 34 },
  'trees': { pos: [90, 2.2, 6.0], look: [90, 2.8, -12], fov: 44 },
  'retina': { pos: [90, 1.7, 4.8], look: [90, 1.1, -1.0], fov: 34 }, // FIX R2: look x 89 pushed the hero to the right edge (portrait fov),
  'highsky': { pos: [0, 1.6, 4.6], look: [0, 8, -25], fov: 36 }, // FIX R1: hero's head was below frame; look lowered so head + Moon both read,
  '1962': { pos: [-92.5, 2.0, 2.2], look: [-92.5, 0.8, -1.8], fov: 38 }, // FIX R1: was too close/low — empty wall filled 40% of frame,
  'experiment': { pos: [-92.0, 1.8, 3.0], look: [-92.3, 1.2, -2.8], fov: 40 }, // FIX R2: scientist was 9 deg off-axis (right edge); pulled back so desk reads too,
  'ground': { pos: [-89.75, 1.8, 1.0], look: [-89.75, 1.5, -5.4], fov: 34 }, // FIX R3: diagonal spread scientist+print to opposite edges; straight-on centred between them,
  'twist': { pos: [0, 1.7, 4.8], look: [0, 1.15, -0.5], fov: 32 },
  'years': { pos: [-86.5, 1.8, 2.5], look: [-86.0, 1.8, -5.0], fov: 38 },
  'builds': { pos: [0, 1.5, 2.2], look: [0, 1.3, -0.5], fov: 30 },
  'cta': { pos: [0, 1.7, 5.0], look: [0, 4.5, -20], fov: 36 }, // FIX R2: look 7 put the hero's head below frame; 4.5 keeps head + Moon,
  'payoff': { pos: [0, 1.7, 4.8], look: [0, 1.1, -0.5], fov: 34 },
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
  const SH = { hill: [0, 1.5, 0], sky: [90, 1.5, 0], archive: [-90, 1.5, 0] };
  c.shadowAt = SH[S.set];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  // Moon-hero shots run sharp (cinf 0) — a blurred Moon reads as a smudge, not a sphere
  const WS = ['hook', 'enormous', 'shrink', 'halfdegree', 'farther', 'kilometres', 'fifty', 'trees', 'highsky', '1962', 'ground', 'cta']; // FIX R1: farther/kilometres/fifty added — focus sat on the look point and blurred the hero
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// Key-word timing: REAL (work/words.json, voice 85.28 s, TOTAL 2558).
export const worldAt = (f) => {
  const S = shotAt(f);
  const sm = (t) => M.smooth(t);
  return {
    id: S.id, set: S.set, set3d: false, helmet: null,
    moon: S.moon || null,
    // shrink shot: Moon rises (dy +9 m) and shrinks (x0.45) across the shot
    moonK: S.id === 'shrink' ? sm(ramp(f, S.a + 5, S.b - 5)) : 0,
  };
};

// ---------- actors ----------
// Generic figures only — NO real named people as characters.
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const S = shotAt(f), fs = f - S.a, len = S.b - S.a + 1, out = [];
  const m = S.motion || {};
  const tint = S.light === 'archivelamp' ? '#ffd9a8' : '#ffffff';
  const A = (who, base, pos, track, extra = {}) => {
    if (MOTION_ON) out.push(charActor(T, who, { ...base, blink: blinkAt(f, base.seed) }, pos, track, fs, len, f, { tint, ...extra }));
    else out.push(R(T, who, { ...base, blink: blinkAt(f, base.seed), ...idle(f, base.seed) }, pos, { tint, ...extra }));
  };
  for (const [who, pos, opts] of (ACTORS[S.id] || [])) {
    A(who, { seed: opts.seed ?? 3, expr: opts.expr || 'neutral', facing: 1, ...opts }, pos, m[who], { s: opts.s || 1 });
  }
  return out;
};
const ACTORS = {
  'hook': [['you', [0, 0, -0.5], {}]],
  'enormous': [['you', [0, 0, -0.5], {}]],
  'shrink': [['you', [0, 0, -0.5], {}]],
  'question': [['you', [0, 0, -0.5], {}]],
  'brain': [['you', [0, 0, -0.5], {}]],
  'thumb': [['you', [0, 0, -0.5], {"R": "thumb"}]],
  'halfdegree': [['you', [0, 0, -0.5], {"R": "thumb"}]],
  'farther': [['you', [0, 0, -0.5], {}]],
  'kilometres': [['you', [0, 0, -0.5], {}]],
  'fifty': [['you', [0, 0, -0.5], {"expr": "shock"}]],
  'detective': [['you', [0, 0, -0.5], {}]],
  'trees': [['you', [90, 0, -0.5], {}]],
  'highsky': [['you', [0, 0, -0.5], {}]], // FIX R2: was missing — the look-up beat had no hero
  'retina': [['you', [90, 0, -0.5], {}]],
  'highsky': [['you', [0, 0, -0.5], {}]],
  'experiment': [['scientist', [-92.5, 0, -2.8], {"seed": 9}]],
  'ground': [['scientist', [-90.0, 0, -3.0], {"seed": 9}]], // FIX R2: left of the print (-89.5), pointing right at it
  'twist': [['you', [0, 0, -0.5], {"expr": "shock"}]],
  'years': [['scientist', [-86.0, 0, -3.5], {"seed": 9}]],
  'builds': [['you', [0, 0, -0.5], {}]],
  'cta': [['you', [0, 0, -0.5], {"R": "thumb"}]],
  'payoff': [['you', [0, 0, -0.5], {}]],
};

// ---------- 2D effects ----------
// Diagram labels ONLY (numbers): 6,371 and 50%. Never narration words.
// FX Y rule: design centre (dy 500) lands at mesh.y + scale*1.065.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'kilometres' && f >= 932) { // "6,371" lands on "kilometres" (ends f932)
    out.push(FX('n6371-fxGoldNum', (p) => T.fxGoldNum(p, "6,371"), [0, 2.2, -6], 0.55)); // FIX R1: bigger, closer
  }
  if (S.id === 'fifty' && f >= 1041) { // "50%" lands on "fifty" (ends f1041)
    out.push(FX('n50-fxGoldNum', (p) => T.fxGoldNum(p, "50%"), [-0.7, 2.3, -3.0], 0.4)); // FIX R2: was 10.9 deg off-axis — outside the portrait half-fov; text now clears the head vertically
  }
  return out;
};

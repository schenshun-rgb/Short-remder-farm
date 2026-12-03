// #27 — "Why Can't We Remember Being Babies?" (education lane, queue_ricksclips #24)
// Narration DONE — CPU Chatterbox Brian clone, voice.mp3 84.16 s (ffprobe),
// 230 words / 44 phrases (work/words.json + work/phrases.json, silence-align
// cost 5.00). TOTAL = 2525 (round(84.16*30)), frames f0–f2524. Shot frames
// and speak-word tracks FINALIZED from real phrase boundaries 2026-12-03.
// Style: classic-manga (Higgsfield rotation #4, first use).
// Sets: HOME3D (0,0,0) 3D home | VAULT (90,0,0) painted memory vault |
//       LAB (-90,0,0) painted neuroscience lab.
// Cast: generic figures ONLY — no real living person depicted. 'you' = viewer
// (deep-blue top); toddler (bright amber top, s 0.5); mum (warm rose dress);
// baby (cream onesie in the crib, s 0.35); scientist (white coat).
// Motion: charmotion §4.5a (speak + chained gestures, never-stops) + camera moves §4.5b.
import { charActor, MOTION_ON } from './charmotion.js';
import { shotCam, idle, blinkAt, ramp, M } from './motion.js';

export const STYLE = 'classic-manga';
export const FPS = 30, TOTAL = 2525, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 186, light: 'homeday', set: 'home3d', set3d: true,
    // FROZEN-SPAN FIX 2026-12-03: keys push with easeIn (M has no linear ease; easeIn velocity
    // PEAKS at the tail, where the smootherstep push died and f168-187 froze). Same framing, 0.20 m in.
    move: { type: 'keys', keys: [{ f: 0, pos: [0.2, 1.2, -0.2], look: [-1.2, 0.45, -2.4], fov: 30 }, { f: 186, pos: [0.10, 1.14, -0.36], look: [-1.2, 0.45, -2.4], fov: 30, ease: 'easeIn' }] } },
  { id: 'blow', a: 187, b: 239, light: 'homeday', set: 'home3d', set3d: true, // cake-only CU: flames shrink out (flameK); you would block the camera here
    move: { type: 'push', amount: 0.05 } },
  { id: 'blank', a: 240, b: 347, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.804, words: [[0.001, 0.162], [0.162, 0.323], [0.323, 0.485], [0.485, 0.807], [1.2, 1.72], [2.584, 2.894]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'shake', at: 0.35, dur: 0.4 }, { type: 'look', at: 0.7, dur: 0.25, to: -0.4 }], baby: [{ type: 'look', at: 0.2, dur: 0.4, to: 0.5 }, { type: 'wave', at: 0.55, dur: 0.4 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'mystery', a: 348, b: 461, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'speak', at: 0.003, dur: 0.853, words: [[0.012, 0.228], [0.228, 0.443], [0.443, 0.658], [0.658, 0.874], [0.874, 1.089], [1.089, 1.304], [1.304, 1.735], [1.735, 2.381], [2.381, 2.596], [2.596, 3.242]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.6 }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: 0.6 }, { type: 'turn', at: 0.65, dur: 0.3, to: -0.4 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'threehalf', a: 462, b: 588, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.859, words: [[0.0, 0.153], [0.153, 0.621], [0.743, 0.913], [0.913, 1.254], [1.254, 1.765], [1.765, 1.935], [1.935, 2.106], [2.106, 2.276], [2.276, 2.446], [2.446, 2.617], [2.617, 2.787], [2.787, 2.957], [2.957, 3.127], [3.127, 3.298], [3.298, 3.468], [3.468, 3.638]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'look', at: 0.5, dur: 0.3, to: 0.5 }, { type: 'nod', at: 0.75, dur: 0.2, n: 1 }] },
    move: { type: 'push', amount: 0.1 } },
  { id: 'survey', a: 589, b: 769, light: 'labday', set: 'lab', // prop-only CU: journal + forms stack + gold 6,313
    // FROZEN-SPAN FIX 2026-12-03: keys push with easeIn (velocity peaks at the tail), 0.25 m in.
    move: { type: 'keys', keys: [{ f: 0, pos: [-92.5, 2.0, 1.8], look: [-92.5, 0.85, -1.5], fov: 42 }, { f: 180, pos: [-92.5, 1.92, 1.56], look: [-92.5, 0.85, -1.5], fov: 42, ease: 'easeIn' }] } },
  { id: 'nothingbefore', a: 770, b: 826, light: 'vault', set: 'vault',
    // FROZEN-SPAN FIX 2026-12-03: keys pan +0.5 m with easeIn (velocity peaks at the tail).
    move: { type: 'keys', keys: [{ f: 0, pos: [90, 2.6, 6.5], look: [90, 1.5, -4], fov: 42 }, { f: 56, pos: [90.5, 2.6, 6.5], look: [90.5, 1.5, -4], fov: 42, ease: 'easeIn' }] } },
  { id: 'language', a: 827, b: 940, light: 'labday', set: 'lab',
    motion: { toddler: [{ type: 'speak', at: 0.0, dur: 0.787, words: [[0.0, 0.182], [0.182, 0.37], [0.6, 0.864], [0.864, 1.129], [1.129, 1.393], [1.615, 1.767], [1.767, 1.92], [1.92, 2.225], [2.225, 2.378], [2.378, 2.683], [2.683, 2.989]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'shrug', at: 0.35, dur: 0.4 }, { type: 'wave', at: 0.7, dur: 0.25 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'faces', a: 941, b: 1050, light: 'homeday', set: 'home3d', set3d: true,
    motion: { toddler: [{ type: 'speak', at: 0.0, dur: 0.851, words: [[0.0, 0.208], [0.208, 0.427], [0.427, 0.646], [0.884, 1.27], [1.415, 1.605], [1.605, 2.173], [2.173, 2.363], [2.363, 2.742], [2.742, 3.122]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'look', at: 0.55, dur: 0.3, to: -0.5 }, { type: 'nod', at: 0.8, dur: 0.15, n: 1 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'tapeblank', a: 1051, b: 1137, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'speak', at: 0.002, dur: 0.747, words: [[0.006, 0.366], [0.366, 0.726], [0.726, 1.086], [1.086, 1.446], [1.446, 1.806], [1.806, 2.167]] }, { type: 'look', at: 0.05, dur: 0.3, to: -0.5 }, { type: 'shrug', at: 0.35, dur: 0.4 }, { type: 'look', at: 0.7, dur: 0.25, to: 0.5 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'hundredyears', a: 1138, b: 1265, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'speak', at: 0.002, dur: 0.857, words: [[0.007, 0.197], [0.197, 0.387], [0.387, 0.766], [0.766, 0.955], [1.137, 1.524], [1.524, 2.106], [2.106, 2.3], [2.3, 2.688], [2.688, 2.882], [2.882, 3.076], [3.076, 3.27], [3.27, 3.657]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'look', at: 0.55, dur: 0.3, to: 0 }, { type: 'nod', at: 0.8, dur: 0.15, n: 1 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'wrong', a: 1266, b: 1307, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'speak', at: 0.011, dur: 0.509, words: [[0.016, 0.248], [0.248, 0.48], [0.48, 0.713]] }, { type: 'shake', at: 0.1, dur: 0.5 }, { type: 'look', at: 0.55, dur: 0.3, to: 0.5 }, { type: 'nod', at: 0.8, dur: 0.15, n: 1 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'machine', a: 1308, b: 1457, light: 'labday', set: 'lab',
    motion: { toddler: [{ type: 'speak', at: 0.001, dur: 0.902, words: [[0.005, 0.651], [0.651, 0.866], [0.866, 1.296], [1.296, 1.726], [1.726, 1.942], [1.942, 2.372], [2.372, 2.587], [2.972, 3.191], [3.191, 3.631], [3.631, 3.85], [3.85, 4.07], [4.07, 4.29], [4.29, 4.509]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: 0.5 }, { type: 'surprise', at: 0.7, dur: 0.25 }], scientist: [{ type: 'look', at: 0.2, dur: 0.4, to: -0.5 }, { type: 'nod', at: 0.6, dur: 0.3, n: 2 }] },
    move: { type: 'push', amount: 0.1 } },
  { id: 'sixmonths', a: 1458, b: 1549, light: 'labday', set: 'lab',
    motion: { toddler: [{ type: 'speak', at: 0.0, dur: 0.819, words: [[0.0, 0.235], [0.235, 0.473], [0.473, 0.949], [1.303, 1.476], [1.476, 1.648], [1.648, 1.821], [1.821, 1.993], [1.993, 2.166], [2.166, 2.511]] }, { type: 'reach', at: 0.1, dur: 0.4 }, { type: 'look', at: 0.45, dur: 0.3, to: 0.5 }, { type: 'nod', at: 0.7, dur: 0.25, n: 2 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'couldnot', a: 1550, b: 1598, light: 'labday', set: 'lab',
    motion: { toddler: [{ type: 'speak', at: 0.01, dur: 0.75, words: [[0.016, 0.189], [0.189, 0.362], [0.362, 0.535], [0.535, 0.707], [0.707, 0.88], [0.88, 1.225]] }, { type: 'shrug', at: 0.1, dur: 0.4 }, { type: 'shake', at: 0.45, dur: 0.35 }, { type: 'look', at: 0.75, dur: 0.2, to: -0.5 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'nowords', a: 1599, b: 1706, light: 'labday', set: 'lab',
    motion: { toddler: [{ type: 'speak', at: 0.0, dur: 0.864, words: [[0.0, 0.347], [0.347, 0.697], [0.697, 1.046], [1.71, 1.91], [1.91, 2.11], [2.11, 2.31], [2.31, 2.511], [2.511, 2.711], [2.711, 2.911], [2.911, 3.111]] }, { type: 'shake', at: 0.1, dur: 0.4 }, { type: 'look', at: 0.45, dur: 0.3, to: -0.5 }], mum: [{ type: 'lean', at: 0.2, dur: 0.4, amt: 0.12 }, { type: 'look', at: 0.55, dur: 0.3, to: 0.5 }, { type: 'nod', at: 0.8, dur: 0.15, n: 1 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'twist', a: 1707, b: 1753, light: 'explain', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'speak', at: 0.006, dur: 0.645, words: [[0.009, 0.26], [0.26, 0.51], [0.51, 0.761], [0.761, 1.011]] }, { type: 'surprise', at: 0.05, dur: 0.4 }, { type: 'shake', at: 0.5, dur: 0.4 }] },
    move: { type: 'zoom', dfov: -4 } },
  { id: 'notgone', a: 1754, b: 1804, light: 'vault', set: 'vault',
    move: { type: 'push', amount: 0.3 } },
  { id: 'locked', a: 1805, b: 1844, light: 'vault', set: 'vault',
    move: { type: 'push', amount: 0.1 } },
  { id: 'hippocampus', a: 1845, b: 1994, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'speak', at: 0.0, dur: 0.863, words: [[0.0, 0.192], [0.192, 1.017], [1.017, 1.224], [1.224, 1.636], [1.636, 1.842], [1.842, 2.048], [2.048, 2.255], [2.255, 2.461], [2.461, 2.873], [2.873, 3.08], [3.08, 3.698], [3.698, 3.904], [3.904, 4.317]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'look', at: 0.55, dur: 0.3, to: 0 }, { type: 'nod', at: 0.8, dur: 0.15, n: 1 }] },
    // FROZEN-SPAN FIX 2026-12-03: keys push with easeIn (velocity peaks at the tail), 0.20 m in.
    move: { type: 'keys', keys: [{ f: 0, pos: [-87.0, 1.55, 0.2], look: [-88, 1.3, -2.5], fov: 34 }, { f: 149, pos: [-87.07, 1.53, 0.01], look: [-88, 1.3, -2.5], fov: 34, ease: 'easeIn' }] } },
  { id: 'mice', a: 1995, b: 2145, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'speak', at: 0.002, dur: 0.843, words: [[0.009, 0.322], [0.322, 0.635], [0.794, 1.279], [1.279, 1.763], [1.763, 2.005], [2.005, 2.248], [2.562, 2.702], [2.702, 2.842], [2.842, 3.123], [3.123, 3.263], [3.263, 3.684], [3.684, 4.244]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: 0.5 }, { type: 'surprise', at: 0.7, dur: 0.25 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'threeyears', a: 2146, b: 2225, light: 'vault', set: 'vault',
    // FROZEN-SPAN FIX 2026-12-03: keys pan +0.5 m with easeIn (velocity peaks at the tail).
    move: { type: 'keys', keys: [{ f: 0, pos: [90, 2.6, 6.5], look: [90, 1.5, -4], fov: 42 }, { f: 79, pos: [90.5, 2.6, 6.5], look: [90.5, 1.5, -4], fov: 42, ease: 'easeIn' }] } },
  { id: 'language2', a: 2226, b: 2291, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'speak', at: 0.001, dur: 0.835, words: [[0.003, 0.169], [0.169, 0.336], [0.336, 0.503], [0.503, 0.67], [0.67, 1.003], [1.003, 1.17], [1.17, 1.336], [1.336, 1.837]] }, { type: 'shake', at: 0.1, dur: 0.4 }, { type: 'look', at: 0.45, dur: 0.3, to: -0.5 }, { type: 'nod', at: 0.75, dur: 0.2, n: 1 }], toddler: [{ type: 'look', at: 0.2, dur: 0.4, to: 0.5 }, { type: 'shrug', at: 0.6, dur: 0.35 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'tonight', a: 2292, b: 2390, light: 'warm', set: 'home3d', set3d: true,
    motion: { mum: [{ type: 'look', at: 0.05, dur: 0.3, to: -0.5 }, { type: 'nod', at: 0.4, dur: 0.35, n: 2 }, { type: 'look', at: 0.75, dur: 0.2, to: 0 }], you: [{ type: 'speak', at: 0.004, dur: 0.834, words: [[0.013, 0.354], [0.493, 0.654], [0.654, 0.816], [0.816, 1.138], [1.138, 1.3], [1.3, 1.784], [1.784, 2.107], [2.107, 2.268], [2.268, 2.591], [2.591, 2.752]] }, { type: 'nod', at: 0.2, dur: 0.4, n: 2 }, { type: 'look', at: 0.6, dur: 0.3, to: 0.5 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'comment', a: 2391, b: 2475, light: 'warm', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'speak', at: 0.0, dur: 0.833, words: [[0.0, 0.192], [0.192, 0.586], [0.586, 0.784], [0.784, 0.981], [0.981, 1.178], [1.178, 1.375], [1.375, 1.769], [1.769, 2.361]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0 }, { type: 'nod', at: 0.6, dur: 0.35, n: 2 }] },
    move: { type: 'push', amount: 0.1 } },
  { id: 'bet', a: 2476, b: 2524, light: 'warm', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'speak', at: 0.001, dur: 0.872, words: [[0.001, 0.179], [0.179, 0.357], [0.357, 0.535], [0.535, 0.713], [0.713, 0.891], [0.891, 1.068], [1.068, 1.246], [1.246, 1.424]] }, { type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'look', at: 0.55, dur: 0.3, to: 0.5 }, { type: 'nod', at: 0.8, dur: 0.15, n: 2 }] },
    move: { type: 'push', amount: 0.3 } },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
export const LIGHTS = {
  homeday: { az: 110, el: 40, sky: "#c8d0d8", ground: "#5a5a5a", hemi: 1.7, sun: "#e8f0ff", sunI: 2.2, fog: "#c8d0d8", fogNear: 40, fogFar: 200, skyTop: "#7a8ab8", skyHor: "#d8e0e8", sunDisc: "#fff8e0", sunSize: 0.006, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.22, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  warm: { az: 110, el: 35, sky: "#d8c8a8", ground: "#6a5a48", hemi: 1.6, sun: "#ffe8c0", sunI: 2.8, fog: "#c8b898", fogNear: 40, fogFar: 200, skyTop: "#7a8ab8", skyHor: "#e8d8b8", sunDisc: "#fff8e0", sunSize: 0.006, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.24, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  nightblue: { az: 210, el: 32, sky: "#2a3a6e", ground: "#2a2a3a", hemi: 1.1, sun: "#ffb46c", sunI: 1.8, fog: "#2e3a5e", fogNear: 50, fogFar: 700, skyTop: "#101a3a", skyHor: "#3a4a7e", sunDisc: "#fff2c8", sunSize: 0.006, sat: 1.0, contrast: 1.06, lift: "#0a0a12", warm: "#ffe0b0", cool: "#dfe8ff", waterDeep: '#16283e', waterShal: '#2e4a6e', glint: '#cfe0ff', vig: 0.3, shadowExt: 18 },
  labday: { az: 160, el: 45, sky: "#d8e0e8", ground: "#6a6a6a", hemi: 1.5, sun: "#ffffff", sunI: 2.4, fog: "#d8e0e8", fogNear: 40, fogFar: 200, skyTop: "#8a9ab8", skyHor: "#e8f0f8", sunDisc: "#ffffff", sunSize: 0.006, sat: 1.0, contrast: 1.07, warm: "#fff8f0", cool: "#e8f0ff", vig: 0.22, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  explain: { az: 30, el: 35, sky: "#3a4a7a", ground: "#3a3a4a", hemi: 1.5, sun: "#cfe0ff", sunI: 2.0, fog: "#1e2838", fogNear: 40, fogFar: 200, skyTop: "#1a2440", skyHor: "#3a4a6a", sunDisc: "#dfe8ff", sunSize: 0.005, sat: 1.0, contrast: 1.08, warm: "#ffe0b0", cool: "#dfe8ff", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  // vault: deep violet dreamscape — dim ambient, gold orbs carry the light
  vault: { az: 200, el: 30, sky: "#2a1a3a", ground: "#241a30", hemi: 1.9, sun: "#e8d8ff", sunI: 3.0, fog: "#241a30", fogNear: 40, fogFar: 200, skyTop: "#160a24", skyHor: "#3a2a55", sunDisc: "#e8d8ff", sunSize: 0.005, sat: 1.0, contrast: 1.08, lift: "#101018", warm: "#e8d8ff", cool: "#c8b8ff", vig: 0.3, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  dusk: { az: 250, el: 20, sky: "#8a6a8a", ground: "#4a3a3a", hemi: 1.65, sun: "#ff9a4c", sunI: 2.6, fog: "#3a2a3a", fogNear: 40, fogFar: 300, skyTop: "#2a1a3a", skyHor: "#ff9a4a", sunDisc: "#ffb46c", sunSize: 0.012, sat: 1.0, contrast: 1.07, warm: "#ffd9a0", cool: "#ffe8d0", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// Static base framing per shot; shotCam applies S.move on top.
// MS ~4.8 m @ fov 34, CU ~3 m @ fov 30, WS ~8 m @ fov 42.
// Lab world x = local x - 90; vault world x = local x + 90.
const CAMS = {
  'hook': { pos: [0.2, 1.2, -0.2], look: [-1.2, 0.45, -2.4], fov: 30 }, // cake ECU, centred on the cake — plate (0.68 m wide) must not crop in 9:16
  'blow': { pos: [0.0, 1.0, -0.8], look: [-1.2, 0.45, -2.4], fov: 30 }, // cake CU, flatter angle — less tabletop, candles unlit
  'blank': { pos: [0.0, 1.6, 1.8], look: [2.4, 0.9, -3.0], fov: 38 }, // you left, crib + baby right — both in frame
  'mystery': { pos: [0, 1.7, 3.4], look: [0, 1.0, -0.5], fov: 32 },
  'threehalf': { pos: [-3.4, 0.9, 2.6], look: [1.0, 0.35, 0.8], fov: 36 }, // low angle along the timeline rail — posts read as a timeline
  'survey': { pos: [-92.5, 2.0, 1.8], look: [-92.5, 0.85, -1.5], fov: 42 }, // lab desk CU (journal + forms)
  'nothingbefore': { pos: [90, 2.6, 6.5], look: [90, 1.5, -4], fov: 42 }, // vault wide, dim orbs
  'language': { pos: [-91.0, 1.35, 2.4], look: [-91.3, 0.8, -1.5], fov: 30 }, // toddler MS, right of the desk — open floor, desk out of frame
  'faces': { pos: [0, 2.4, 7.0], look: [0, 1.0, -1.0], fov: 44 }, // two rows of 5 faces + toddler in front
  'tapeblank': { pos: [0, 1.7, 3.4], look: [0, 1.0, -0.5], fov: 32 },
  'hundredyears': { pos: [-88.5, 1.6, 3.2], look: [-88.5, 1.3, -2.5], fov: 38 }, // scientist + brain model
  'wrong': { pos: [-89, 1.7, 3.4], look: [-89, 1.1, -1.2], fov: 34 },
  'machine': { pos: [-95, 2.0, 3.5], look: [-95.3, 1.0, -2.5], fov: 40 }, // machine wide
  'sixmonths': { pos: [-95, 1.7, 2.8], look: [-95.2, 0.9, -2.8], fov: 34 }, // toddler + machine closer
  'couldnot': { pos: [-94.5, 1.5, 1.5], look: [-94.3, 0.8, -1.8], fov: 32 }, // toddler MS
  'nowords': { pos: [-93.9, 1.7, 3.6], look: [-93.9, 1.0, -1.3], fov: 38 }, // toddler + mum two-shot
  'twist': { pos: [0, 1.7, 3.2], look: [0, 1.15, -0.5], fov: 28 },
  'notgone': { pos: [90, 2.0, -1.0], look: [90, 2.2, -8.4], fov: 36 }, // vault shelves CU, orbs lighting
  'locked': { pos: [90, 1.8, -4.5], look: [90, 1.7, -8.6], fov: 32 }, // locked gate CU
  'hippocampus': { pos: [-87.0, 1.55, 0.2], look: [-88, 1.3, -2.5], fov: 34 }, // brain model CU — pulled back so the ball is ~40%, nodes visible
  'mice': { pos: [-96.2, 1.5, 0.8], look: [-98.2, 1.0, -2], fov: 32 }, // mice cage CU
  'threeyears': { pos: [90, 2.6, 6.5], look: [90, 1.5, -4], fov: 42 }, // vault wide, orbs lit
  'language2': { pos: [0.4, 1.7, 4.2], look: [0.4, 1.0, -0.5], fov: 36 }, // you + toddler two-shot
  'tonight': { pos: [0, 1.7, 4.9], look: [0, 1.0, -0.5], fov: 38 }, // mum + you, warm — both fully in frame
  'comment': { pos: [-0.6, 1.7, 3.4], look: [-0.9, 0.95, -1.4], fov: 34 }, // you + phone on the table, lower-left
  'bet': { pos: [-2.8, 0.6, 2.4], look: [1.5, 0.4, 0.8], fov: 34 }, // low push-in along the rail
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
  const SH = { home3d: [0, 1.5, 0], vault: [90, 1.5, 0], lab: [-90, 1.5, 0] };
  c.shadowAt = SH[S.set];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  // macro close-ups run sharp (DOF blur would smear the near prop/table)
  const WS = ['hook', 'blow', 'survey', 'locked', 'hippocampus', 'mice', 'nothingbefore', 'threeyears', 'faces', 'machine', 'notgone', 'threehalf'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// Key-word timing: REAL (work/words.json, voice 84.16 s, TOTAL 2525).
export const worldAt = (f) => {
  const S = shotAt(f);
  const sm = (t) => M.smooth(t);
  return {
    id: S.id, set: S.set, set3d: !!S.set3d, helmet: null,
    // candles lit through the hook, blown out early in the blow shot
    flameK: S.id === 'blow' ? 1 - sm(ramp(f, S.a, 222)) : (S.id === 'hook' ? 1 : 1), // flames out on "candles." (ends f222)
    // timeline rail posts light across the shot (threehalf + bet)
    railK: (S.id === 'threehalf' || S.id === 'bet') ? sm(ramp(f, S.a + 10, S.id === 'threehalf' ? 561 : 2519)) : 0, // posts light to "half" (ends f561 / f2519)
    // machine: lever pulls + duck shrinks across the shot (machine + sixmonths)
    machineK: (S.id === 'machine' || S.id === 'sixmonths') ? sm(ramp(f, S.a + 15, S.id === 'machine' ? 1443 : 1533)) : 0, // duck shrinks to "toy." (f1443) / "worked." (f1533)
    // brain nodes light in the hippocampus shot
    brainK: S.id === 'hippocampus' ? sm(ramp(f, S.a + 10, 1975)) : 0, // nodes light to "circuits." (ends f1975)
    // mice scurry through the mice shot
    miceK: S.id === 'mice' ? 1 : 0,
    // vault orbs light in notgone, stay lit in locked + threeyears
    orbK: S.id === 'notgone' ? sm(ramp(f, S.a + 5, 1795)) : (S.id === 'locked' || S.id === 'threeyears' ? 1 : 0), // orbs light to "gone." (ends f1795)
    // padlock pulses in the locked shot
    lockK: S.id === 'locked' ? (0.5 + 0.5 * Math.sin(f * 0.35)) : 0,
  };
};

// ---------- actors ----------
// Generic figures only — NO real named people as characters.
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const S = shotAt(f), fs = f - S.a, len = S.b - S.a + 1, out = [];
  const m = S.motion || {};
  const tint = S.light === 'explain' ? '#c8d4ff' : S.light === 'vault' ? '#d8c8ff' : S.light === 'warm' ? '#ffd9a8' : '#ffffff';
  const A = (who, base, pos, track, extra = {}) => {
    if (MOTION_ON) out.push(charActor(T, who, { ...base, blink: blinkAt(f, base.seed) }, pos, track, fs, len, f, { tint, ...extra }));
    else out.push(R(T, who, { ...base, blink: blinkAt(f, base.seed), ...idle(f, base.seed) }, pos, { tint, ...extra }));
  };
  // faces shot: two rows of 5 generic figures + the toddler in front
  if (S.id === 'faces') {
    for (let i = 0; i < 10; i++) {
      const row = Math.floor(i / 5), col = i % 5;
      const x = -1.8 + col * 0.9 + (row ? 0.45 : 0), z = -0.5 - row * 1.4, seed = 40 + i;
      const o = { seed, expr: 'neutral', facing: 1 };
      A(i % 2 ? 'civB' : 'civA', o, [x, 0, z], null);
    }
  }
  for (const [who, pos, opts] of (ACTORS[S.id] || [])) {
    A(who, { seed: opts.seed ?? 3, expr: opts.expr || 'neutral', facing: 1, ...opts.o }, pos, m[who], { s: opts.s || 1 });
  }
  return out;
};
const ACTORS = {
  'blank': [['you', [2.0, 0, -2.6], {  }], ['baby', [3.3, 0.42, -3.4], { s: 0.35 }]],
  'mystery': [['you', [0, 0, -0.5], {  }]],
  'threehalf': [['you', [1.5, 0, 1.2], {  }]],
  'language': [['toddler', [-91.0, 0, -0.5], { s: 0.5 }]],
  'faces': [['toddler', [0, 0, 0.3], { s: 0.5 }]],
  'tapeblank': [['you', [0, 0, -0.5], {  }]],
  'hundredyears': [['scientist', [-89.0, 0, -1.2], { seed: 9 }]],
  'wrong': [['scientist', [-89.0, 0, -1.2], { seed: 9 }]],
  'machine': [['toddler', [-94.6, 0, -2.0], { s: 0.5 }], ['scientist', [-97.0, 0, -2.0], { seed: 9 }]],
  'sixmonths': [['toddler', [-94.6, 0, -2.0], { s: 0.5 }]],
  'couldnot': [['toddler', [-94.3, 0, -1.8], { s: 0.5 }]],
  'nowords': [['toddler', [-94.4, 0, -1.2], { s: 0.5 }], ['mum', [-93.4, 0, -1.4], {  }]],
  'twist': [['you', [0, 0, -0.5], { expr: 'shock' }]],
  'hippocampus': [['scientist', [-89.0, 0, -1.2], { seed: 9 }]],
  'mice': [['scientist', [-99.0, 0, -0.8], { seed: 9 }]],
  'language2': [['you', [0, 0, -0.5], {  }], ['toddler', [0.9, 0, -0.3], { s: 0.5 }]],
  'tonight': [['mum', [-0.8, 0, -0.5], {  }], ['you', [0.8, 0, -0.5], {  }]],
  'comment': [['you', [-0.6, 0, -0.5], {  }]],
  'bet': [['you', [1.5, 0, 0.8], {  }]],
};

// ---------- 2D effects ----------
// Diagram labels ONLY (numbers): 3.5, 6,313, 100, 80, 6, 3. Never narration words.
// FX Y rule: design centre (dy 500) lands at mesh.y + scale*1.065.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'threehalf' && f >= 561) { // "3.5" lands on "half" (ends f561)
    out.push(FX('n35-fxGoldNum', (p) => T.fxGoldNum(p, "3.5"), [0, 0.4, 0.8], 0.45));
  }
  if (S.id === 'survey' && f >= 674) { // "6,313" lands on "thirteen" (ends f674); gentle pulse so the prop-only CU never freezes (frozen-span fix 2026-12-03)
    out.push(FX('n6313-fxGoldNum', (p) => T.fxGoldNum(p, "6,313"), [-92.5, 0.7, -1.5], 0.45 * (1 + 0.04 * Math.sin(f * 0.3)), { alpha: 0.88 + 0.12 * Math.sin(f * 0.3 + 1) }));
  }
  if (S.id === 'faces' && f >= 1023) { // "100" lands on "hundred" (ends f1023)
    out.push(FX('n100-fxGoldNum', (p) => T.fxGoldNum(p, "100"), [0, 1.9, -2.6], 0.45));
  }
  if (S.id === 'hundredyears' && f >= 1161) { // "100" lands on "hundred" (ends f1161)
    out.push(FX('n100b-fxGoldNum', (p) => T.fxGoldNum(p, "100"), [-89, 2.2, -2.5], 0.45)); // FINALIZE FIX: y 1.1 -> 2.2, was hidden behind the scientist's card
  }
  if (S.id === 'machine' && f >= 1347) { // "80" lands on "eighty" (ends f1347)
    out.push(FX('n80-fxGoldNum', (p) => T.fxGoldNum(p, "80"), [-95.5, 2.2, -3.0], 0.45)); // FINALIZE FIX: y 0.8 -> 2.2, was inside the machine body
  }
  if (S.id === 'sixmonths' && f >= 1465) { // "6" lands on "Six" (ends f1465)
    out.push(FX('n6-fxGoldNum', (p) => T.fxGoldNum(p, "6"), [-95.5, 1.55, -3.0], 0.45)); // FINALIZE FIX: y 0.8 -> 1.55, was inside the machine body (CU cam: 2.2 flies off-frame)
  }
  if (S.id === 'threeyears' && f >= 2175) { // "3" lands on "three" (ends f2175); gentle pulse for the vault-wide tail (frozen-span fix 2026-12-03)
    out.push(FX('n3-fxGoldNum', (p) => T.fxGoldNum(p, "3"), [90, 1.2, -4], 0.45 * (1 + 0.04 * Math.sin(f * 0.3 + 2)), { alpha: 0.88 + 0.12 * Math.sin(f * 0.3 + 3) }));
  }
  return out;
};

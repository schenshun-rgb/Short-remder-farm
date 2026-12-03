// #26 — "Why Do We Get Goosebumps?" (education lane, queue_ricksclips #23)
// Narration DONE: voice.mp3 86.48s, 41 phrases / 230 words (Chatterbox Brian clone, CPU).
// TOTAL = round(86.48*30) = 2594. Style: newspaper-strip (Higgsfield rotation #3, first use).
// Sets: HOME3D (0,0,0) 3D home | CLEARING (90,0,0) painted prehistoric clearing |
//       LAB (-90,0,0) painted McGill PET lab | MUSIC (45,0,0) painted listening room.
// Cast: generic figures ONLY — no real living person depicted (Blood & Zatorre are
// named sources, never drawn). 'you' = viewer (deep-blue top).
// Motion: charmotion §4.5a (speak + chained gestures, never-stops) + camera moves §4.5b.
// SCENE rule: hero props are 3D geometry in the world (forearm + rising bumps, skin
// cross-section model, furry ancestor + cat + wolf, PET scanner + brain model,
// turntable + vinyl) — FX cards carry ONLY diagram labels (77%, 55–86%).
import { charActor, MOTION_ON } from './charmotion.js';
import { shotCam, idle, blinkAt, ramp, M } from './motion.js';

export const STYLE = 'newspaper-strip';
export const FPS = 30, TOTAL = 2594, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 35, light: 'homeday', set: 'home3d', set3d: true,
    move: { type: 'push', amount: 0.05 } },
  { id: 'bumps', a: 36, b: 92, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'speak', at: 0.01, dur: 0.98, words: [[0.013, 0.426], [0.426, 0.632], [0.632, 0.839], [0.839, 1.252], [1.252, 1.458], [1.458, 1.665], [1.665, 1.871]] }, { type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'point', at: 0.45, dur: 0.4, arm: 'R', look: 0.5 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'notold', a: 93, b: 152, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: -0.5 }, { type: 'speak', at: 0.256, dur: 0.761, words: [[0.551, 0.754], [0.754, 0.957], [0.957, 1.16], [1.16, 1.364], [1.364, 1.567], [1.567, 1.77], [1.77, 1.973]] }, { type: 'shake', at: 0.35, dur: 0.4 }, { type: 'nod', at: 0.75, dur: 0.2, n: 1 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'cannotstop', a: 153, b: 210, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'wave', at: 0.1, dur: 0.3 }, { type: 'speak', at: 0.219, dur: 0.8, words: [[0.463, 0.753], [0.753, 1.333], [1.333, 1.623], [1.623, 1.913]] }, { type: 'shrug', at: 0.45, dur: 0.35 }, { type: 'look', at: 0.75, dur: 0.2, to: 0 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'muscle', a: 211, b: 280, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.205, dur: 0.818, words: [[0.524, 0.85], [0.85, 1.338], [1.338, 1.501], [1.501, 1.664], [1.664, 1.99], [1.99, 2.316]] }, { type: 'point', at: 0.4, dur: 0.4, arm: 'R', look: 0.5 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'pili', a: 281, b: 324, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'speak', at: 0.29, dur: 0.714, words: [[0.454, 0.616], [0.616, 1.103], [1.103, 1.428]] }, { type: 'nod', at: 0.6, dur: 0.35, n: 2 }] },
    move: { type: 'push', amount: 0.3 } },
  { id: 'alarm', a: 325, b: 402, light: 'homeday', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.25, to: 0.6 }, { type: 'speak', at: 0.103, dur: 0.92, words: [[0.319, 0.493], [0.493, 0.667], [0.667, 1.015], [1.015, 1.363], [1.363, 1.537], [1.537, 1.711], [1.711, 1.885], [1.885, 2.233], [2.233, 2.581]] }, { type: 'point', at: 0.35, dur: 0.4, arm: 'R', look: 0.6 }, { type: 'turn', at: 0.7, dur: 0.25, to: -0.4 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'cold', a: 403, b: 458, light: 'nightblue', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'shake', at: 0.1, dur: 0.5 }, { type: 'speak', at: 0.161, dur: 0.849, words: [[0.338, 0.587], [0.587, 1.084], [1.084, 1.333], [1.333, 1.83]] }, { type: 'look', at: 0.55, dur: 0.3, to: 0.5 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'pull', a: 459, b: 544, light: 'nightblue', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.173, dur: 0.848, words: [[0.554, 0.793], [0.793, 1.27], [1.27, 1.508], [1.777, 1.99], [1.99, 2.203], [2.203, 2.415], [2.415, 2.628], [2.628, 2.841]] }, { type: 'lean', at: 0.4, dur: 0.4, amt: 0.15 }, { type: 'nod', at: 0.75, dur: 0.2, n: 1 }] },
    move: { type: 'push', amount: 0.3 } },
  { id: 'ancestors', a: 545, b: 628, light: 'clearingday', set: 'clearing',
    motion: { ancestor: [{ type: 'look', at: 0.1, dur: 0.4, to: 0.4 }, { type: 'speak', at: 0.196, dur: 0.821, words: [[0.604, 0.8], [0.8, 1.389], [1.389, 1.586], [1.586, 2.175], [2.175, 2.371], [2.371, 2.568], [2.568, 2.764]] }, { type: 'lean', at: 0.5, dur: 0.4, amt: 0.1 }] },
    move: { type: 'pull', amount: 0.3 } },
  { id: 'furwarm', a: 629, b: 705, light: 'clearingday', set: 'clearing',
    motion: { ancestor: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.4 }, { type: 'speak', at: 0.218, dur: 0.793, words: [[0.611, 1.156], [1.156, 1.428], [1.428, 1.973], [1.973, 2.245], [2.245, 2.517]] }, { type: 'lean', at: 0.4, dur: 0.4, amt: 0.12 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'bigger', a: 706, b: 754, light: 'clearingday', set: 'clearing',
    motion: { ancestor: [{ type: 'surprise', at: 0.15, dur: 0.4 }, { type: 'speak', at: 0.317, dur: 0.687, words: [[0.551, 0.725], [0.725, 0.898], [0.898, 1.071], [1.071, 1.245], [1.245, 1.592]] }, { type: 'lean', at: 0.55, dur: 0.4, amt: 0.2 }] },
    move: { type: 'push', amount: 0.3 } },
  { id: 'lostfur', a: 755, b: 838, light: 'clearingday', set: 'clearing',
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: -0.5 }, { type: 'speak', at: 0.154, dur: 0.861, words: [[0.486, 0.677], [0.677, 0.869], [0.869, 1.061], [1.061, 1.252], [1.252, 1.444], [1.892, 2.18], [2.18, 2.468], [2.468, 2.756]] }, { type: 'point', at: 0.4, dur: 0.35, arm: 'R', look: -0.5 }], ancestor: [{ type: 'look', at: 0.3, dur: 0.4, to: 0.5 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'warmsafe', a: 839, b: 928, light: 'warm', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.171, dur: 0.844, words: [[0.573, 0.79], [0.79, 1.007], [1.007, 1.223], [1.223, 1.656], [1.656, 1.873], [1.873, 2.089], [2.089, 2.306], [2.306, 2.522], [2.522, 2.739], [2.739, 2.956]] }, { type: 'surprise', at: 0.4, dur: 0.35 }, { type: 'nod', at: 0.75, dur: 0.2, n: 1 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'song', a: 929, b: 1009, light: 'warm', set: 'music',
    motion: { you: [{ type: 'tilt', at: 0.05, dur: 0.4, deg: -6 }, { type: 'speak', at: 0.214, dur: 0.802, words: [[0.632, 0.957], [0.957, 1.282], [1.282, 1.607], [1.832, 2.039], [2.039, 2.454], [2.454, 2.662]] }, { type: 'look', at: 0.45, dur: 0.3, to: 0.4 }, { type: 'nod', at: 0.7, dur: 0.25, n: 2 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'erupts', a: 1010, b: 1048, light: 'warm', set: 'music',
    motion: { you: [{ type: 'surprise', at: 0.1, dur: 0.45 }, { type: 'speak', at: 0.17, dur: 0.845, words: [[0.247, 0.454], [0.454, 0.66], [0.66, 0.867], [0.867, 1.281]] }, { type: 'point', at: 0.5, dur: 0.4, arm: 'R', look: 0.5 }] },
    move: { type: 'push', amount: 0.3 } },
  { id: 'year2001', a: 1049, b: 1097, light: 'labday', set: 'lab',
    move: { type: 'push', amount: 0.05 } },
  { id: 'mcgill', a: 1098, b: 1153, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.063, dur: 0.956, words: [[0.155, 0.437], [0.437, 0.719], [0.719, 1.283], [1.283, 1.565], [1.565, 1.847]] }, { type: 'point', at: 0.4, dur: 0.4, arm: 'R', look: 0.5 }], volunteer: [{ type: 'nod', at: 0.5, dur: 0.3, n: 1 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'scanner', a: 1154, b: 1214, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'speak', at: 0.14, dur: 0.875, words: [[0.326, 0.512], [0.512, 0.699], [0.699, 1.071], [1.071, 1.258], [1.258, 1.444], [1.444, 1.63], [1.63, 2.003]] }, { type: 'look', at: 0.55, dur: 0.35, to: 0 }] },
    move: { type: 'push', amount: 0.1 } },
  { id: 'played', a: 1215, b: 1286, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.226, dur: 0.796, words: [[0.591, 0.79], [0.79, 0.989], [0.989, 1.188], [1.188, 1.586], [1.586, 1.785], [1.785, 1.984], [1.984, 2.183], [2.183, 2.382]] }, { type: 'nod', at: 0.45, dur: 0.4, n: 2 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'reward', a: 1287, b: 1378, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'speak', at: 0.215, dur: 0.802, words: [[0.721, 0.951], [0.951, 1.182], [1.182, 1.412], [1.412, 1.643], [1.643, 1.874], [1.874, 2.104], [2.104, 2.565], [2.565, 3.027]] }, { type: 'nod', at: 0.6, dur: 0.35, n: 1 }] },
    move: { type: 'push', amount: 0.3 } },
  { id: 'food', a: 1379, b: 1435, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.333, dur: 0.675, words: [[0.671, 0.869], [0.869, 1.067], [1.067, 1.463], [1.463, 1.66], [1.66, 1.858]] }, { type: 'point', at: 0.4, dur: 0.4, arm: 'L', look: 0.5 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'love', a: 1436, b: 1468, light: 'labday', set: 'lab',
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.136, dur: 0.873, words: [[0.172, 0.353], [0.353, 0.715], [0.715, 0.896], [0.896, 1.077]] }, { type: 'nod', at: 0.6, dur: 0.35, n: 1 }], civB: [{ type: 'look', at: 0.2, dur: 0.3, to: -0.5 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'seventyseven', a: 1469, b: 1530, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'speak', at: 0.236, dur: 0.598, words: [[0.53, 1.663]] }, { type: 'look', at: 0.6, dur: 0.3, to: 0 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'seventyseven2', a: 1531, b: 1587, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'speak', at: 0.01, dur: 0.98, words: [[0.051, 0.277], [0.277, 0.504], [0.504, 0.731], [0.731, 1.411], [1.411, 1.637], [1.637, 1.864]] }, { type: 'nod', at: 0.1, dur: 0.4, n: 2 }, { type: 'point', at: 0.5, dur: 0.4, arm: 'R', look: 0.5 }] },
    move: { type: 'push', amount: 0.1 } },
  { id: 'surveys', a: 1588, b: 1650, light: 'labday', set: 'lab',
    move: { type: 'push', amount: 0.05 } },
  { id: 'range', a: 1651, b: 1719, light: 'labday', set: 'lab',
    move: { type: 'push', amount: 0.1 } },
  { id: 'coldalarm', a: 1720, b: 1817, light: 'labday', set: 'lab',
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.118, dur: 0.897, words: [[0.45, 0.663], [0.663, 0.876], [0.876, 1.089], [1.089, 1.514], [1.514, 1.727], [1.727, 2.153], [2.153, 2.365], [2.365, 2.791], [2.791, 3.216]] }, { type: 'point', at: 0.4, dur: 0.4, arm: 'R', look: 0.5 }, { type: 'turn', at: 0.75, dur: 0.2, to: -0.4 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'wiring', a: 1818, b: 1881, light: 'labday', set: 'lab',
    motion: { you: [{ type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'speak', at: 0.325, dur: 0.685, words: [[0.735, 0.929], [0.929, 1.315], [1.315, 1.702], [1.702, 2.089]] }, { type: 'nod', at: 0.6, dur: 0.35, n: 2 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'twist', a: 1882, b: 1953, light: 'explain', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'surprise', at: 0.05, dur: 0.4 }, { type: 'speak', at: 0.143, dur: 0.87, words: [[0.39, 0.636], [0.636, 0.882], [0.882, 1.373], [1.373, 1.865], [1.865, 2.111], [2.111, 2.357]] }, { type: 'shake', at: 0.5, dur: 0.4 }] },
    move: { type: 'zoom', dfov: -4 } },
  { id: 'useless', a: 1954, b: 2038, light: 'explain', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: -0.5 }, { type: 'speak', at: 0.192, dur: 0.829, words: [[0.6, 1.109], [1.109, 1.279], [1.279, 1.618], [1.618, 1.788], [1.788, 2.297], [2.297, 2.807]] }, { type: 'point', at: 0.4, dur: 0.35, arm: 'R', look: -0.5 }, { type: 'shrug', at: 0.7, dur: 0.25 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'cell2020', a: 2039, b: 2077, light: 'labday', set: 'lab',
    move: { type: 'push', amount: 0.05 } },
  { id: 'secondjob', a: 2078, b: 2151, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'speak', at: 0.102, dur: 0.911, words: [[0.3, 0.512], [0.512, 0.937], [0.937, 1.149], [1.149, 1.362], [1.362, 1.574], [1.574, 1.787], [1.787, 2.212], [2.212, 2.424]] }, { type: 'nod', at: 0.6, dur: 0.35, n: 2 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'nerve', a: 2152, b: 2224, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0.5 }, { type: 'speak', at: 0.218, dur: 0.805, words: [[0.579, 0.808], [0.808, 1.267], [1.267, 1.497], [1.497, 1.726], [1.726, 1.956], [1.956, 2.185], [2.185, 2.415]] }, { type: 'nod', at: 0.6, dur: 0.35, n: 1 }] },
    move: { type: 'push', amount: 0.3 } },
  { id: 'stemcells', a: 2225, b: 2293, light: 'labday', set: 'lab',
    motion: { scientist: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.101, dur: 0.909, words: [[0.279, 0.498], [0.498, 0.937], [0.937, 1.157], [1.157, 1.376], [1.376, 1.596], [1.596, 1.815], [1.815, 2.035], [2.035, 2.254]] }, { type: 'surprise', at: 0.4, dur: 0.4 }] },
    move: { type: 'push', amount: 0.3 } },
  { id: 'neveruseless', a: 2294, b: 2371, light: 'labday', set: 'lab',
    motion: { you: [{ type: 'nod', at: 0.1, dur: 0.4, n: 2 }, { type: 'speak', at: 0.185, dur: 0.835, words: [[0.534, 0.761], [0.761, 1.215], [1.215, 1.441], [1.441, 1.895], [1.895, 2.576]] }, { type: 'look', at: 0.7, dur: 0.25, to: 0.5 }], scientist: [{ type: 'nod', at: 0.3, dur: 0.4, n: 2 }] },
    move: { type: 'push', amount: 0.05 } },
  { id: 'tonight', a: 2372, b: 2466, light: 'dusk', set: 'music',
    motion: { you: [{ type: 'reach', at: 0.1, dur: 0.4 }, { type: 'speak', at: 0.109, dur: 0.906, words: [[0.408, 0.791], [1.07, 1.275], [1.275, 1.48], [1.48, 1.685], [1.685, 1.89], [1.89, 2.299], [2.299, 2.709], [2.709, 2.914], [2.914, 3.119]] }, { type: 'look', at: 0.5, dur: 0.3, to: 0.5 }, { type: 'nod', at: 0.75, dur: 0.2, n: 1 }] },
    move: { type: 'pull', amount: 0.3 } },
  { id: 'watcharm', a: 2467, b: 2530, light: 'warm', set: 'music', // FIX R1: was 'dusk' — the low dusk sun left the arm's camera side in shadow (near-black frame); warm matches erupts, same table
    motion: { you: [{ type: 'look', at: 0.05, dur: 0.3, to: 0.5 }, { type: 'speak', at: 0.247, dur: 0.763, words: [[0.569, 0.759], [0.759, 0.949], [0.949, 1.139], [1.139, 1.329], [1.329, 1.519], [1.519, 1.899], [1.899, 2.089]] }, { type: 'surprise', at: 0.4, dur: 0.4 }, { type: 'point', at: 0.7, dur: 0.25, arm: 'R', look: 0.5 }] },
    move: { type: 'push', amount: 0.3 } },
  { id: 'comment', a: 2531, b: 2593, light: 'warm', set: 'home3d', set3d: true,
    motion: { you: [{ type: 'point', at: 0.1, dur: 0.5, arm: 'R', look: 0 }, { type: 'speak', at: 0.249, dur: 0.724, words: [[0.564, 0.741], [0.741, 1.095], [1.095, 1.271], [1.271, 1.625], [1.625, 1.979]] }, { type: 'nod', at: 0.6, dur: 0.35, n: 2 }] },
    move: { type: 'push', amount: 0.1 } },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
export const LIGHTS = {
  homeday: { az: 110, el: 40, sky: "#c8d0d8", ground: "#5a5a5a", hemi: 1.7, sun: "#e8f0ff", sunI: 2.2, fog: "#c8d0d8", fogNear: 40, fogFar: 200, skyTop: "#7a8ab8", skyHor: "#d8e0e8", sunDisc: "#fff8e0", sunSize: 0.006, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.22, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  warm: { az: 110, el: 35, sky: "#d8c8a8", ground: "#6a5a48", hemi: 1.6, sun: "#ffe8c0", sunI: 2.8, fog: "#c8b898", fogNear: 40, fogFar: 200, skyTop: "#7a8ab8", skyHor: "#e8d8b8", sunDisc: "#fff8e0", sunSize: 0.006, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.24, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  nightblue: { az: 210, el: 32, sky: "#2a3a6e", ground: "#2a2a3a", hemi: 1.1, sun: "#ffb46c", sunI: 1.8, fog: "#2e3a5e", fogNear: 50, fogFar: 700, skyTop: "#101a3a", skyHor: "#3a4a7e", sunDisc: "#fff2c8", sunSize: 0.006, sat: 1.0, contrast: 1.06, lift: "#0a0a12", warm: "#ffe0b0", cool: "#dfe8ff", waterDeep: '#16283e', waterShal: '#2e4a6e', glint: '#cfe0ff', vig: 0.3, shadowExt: 18 },
  day: { az: 140, el: 50, sky: "#a8c8e8", ground: "#6a6a5a", hemi: 1.2, sun: "#fff1dc", sunI: 2.6, fog: "#c8d8e8", fogNear: 50, fogFar: 500, skyTop: "#5a8ac8", skyHor: "#cfe0f0", sunDisc: "#fff8e0", sunSize: 0.008, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.22, shadowExt: 18, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  clearingday: { az: 140, el: 50, sky: "#a8c8e8", ground: "#6a6a5a", hemi: 1.9, sun: "#fff1dc", sunI: 3.4, fog: "#c8d8e8", fogNear: 50, fogFar: 500, skyTop: "#5a8ac8", skyHor: "#cfe0f0", sunDisc: "#fff8e0", sunSize: 0.008, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.22, shadowExt: 18, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  golden: { az: 8, el: 9, sky: "#9a90c8", ground: "#6a4c40", hemi: 1.0, sun: "#ffb46c", sunI: 2.9, fog: "#f0b88c", fogNear: 60, fogFar: 760, skyTop: "#6f6eb0", skyHor: "#ffc27e", sunDisc: "#fff0c8", sunSize: 0.0035, sat: 1.0, contrast: 1.1, gain: "#fff2e2", waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  labday: { az: 160, el: 45, sky: "#d8e0e8", ground: "#6a6a6a", hemi: 1.5, sun: "#ffffff", sunI: 2.4, fog: "#d8e0e8", fogNear: 40, fogFar: 200, skyTop: "#8a9ab8", skyHor: "#e8f0f8", sunDisc: "#ffffff", sunSize: 0.006, sat: 1.0, contrast: 1.07, warm: "#fff8f0", cool: "#e8f0ff", vig: 0.22, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  explain: { az: 30, el: 35, sky: "#3a4a7a", ground: "#3a3a4a", hemi: 1.5, sun: "#cfe0ff", sunI: 2.0, fog: "#1e2838", fogNear: 40, fogFar: 200, skyTop: "#1a2440", skyHor: "#3a4a6a", sunDisc: "#dfe8ff", sunSize: 0.005, sat: 1.0, contrast: 1.08, warm: "#ffe0b0", cool: "#dfe8ff", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  dusk: { az: 250, el: 20, sky: "#8a6a8a", ground: "#4a3a3a", hemi: 1.65, sun: "#ff9a4c", sunI: 2.6, fog: "#3a2a3a", fogNear: 40, fogFar: 300, skyTop: "#2a1a3a", skyHor: "#ff9a4a", sunDisc: "#ffb46c", sunSize: 0.012, sat: 1.0, contrast: 1.07, warm: "#ffd9a0", cool: "#ffe8d0", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// Static base framing per shot; shotCam applies S.move on top.
// MS ~4.8 m @ fov 34, CU ~3 m @ fov 30, WS ~8 m @ fov 42.
const CAMS = {
  'hook': { pos: [0.9, 1.3, -2.3], look: [-1.0, 0.48, -2.42], fov: 30 }, // FIX R1: near-axial from the hand end — whole arm + hand in frame, ~56% height (probe-verified)
  'bumps': { pos: [1.1, 1.5, -2.5], look: [-1.05, 0.48, -2.42], fov: 30 }, // FIX R1: same side, pulled back + higher — bumps on top read, ~50% height
  'notold': { pos: [0, 1.7, 3.4], look: [0, 1.0, -0.5], fov: 32 },
  'cannotstop': { pos: [0, 1.7, 3.4], look: [0, 1.0, -0.5], fov: 32 },
  'muscle': { pos: [0.6, 1.6, 3.5], look: [0.6, 1.3, -2.0], fov: 34 },
  'pili': { pos: [0.9, 1.7, 3.6], look: [0.4, 1.25, -2.0], fov: 34 },
  'alarm': { pos: [0, 1.7, 3.4], look: [0, 1.1, -0.5], fov: 32 },
  'cold': { pos: [-3.4, 1.6, -0.8], look: [-3.4, 1.2, -5.5], fov: 34 },
  'pull': { pos: [0.6, 1.6, 3.5], look: [0.6, 1.3, -2.0], fov: 34 },
  'ancestors': { pos: [90, 3.0, 7.5], look: [90, 1.8, -2], fov: 40 },
  'furwarm': { pos: [89, 1.6, 3.2], look: [89, 1.2, -1], fov: 32 },
  'bigger': { pos: [90, 1.7, 3.0], look: [90, 1.2, -4], fov: 36 },
  'lostfur': { pos: [90, 1.8, 4.6], look: [90, 1.1, -0.8], fov: 38 },
  'warmsafe': { pos: [0, 1.6, 1.8], look: [-1.0, 0.6, -2.4], fov: 34 },
  'song': { pos: [45, 1.7, 2.6], look: [45, 1.0, -1.8], fov: 38 },
  'erupts': { pos: [47.0, 1.4, -1.3], look: [45.0, 0.9, -1.85], fov: 30 }, // FIX R1: near-axial from the hand end, vinyl beside as context, ~50% height
  'year2001': { pos: [-92.5, 2.0, 1.8], look: [-92.5, 0.85, -1.5], fov: 42 },
  'mcgill': { pos: [-90, 1.8, 3.8], look: [-90, 1.1, -2.0], fov: 38 },
  'scanner': { pos: [-90, 2.0, 5.5], look: [-90.3, 1.2, -3.0], fov: 38 },
  'played': { pos: [-90, 2.2, 4.5], look: [-90, 1.1, -3.2], fov: 36 },
  'reward': { pos: [-88.5, 1.6, 3.2], look: [-88.5, 1.3, -2.5], fov: 38 },
  'food': { pos: [-87.8, 1.7, 3.0], look: [-87.8, 1.2, -3.0], fov: 36 },
  'love': { pos: [-90, 1.8, 3.6], look: [-90, 1.0, -0.8], fov: 38 },
  'seventyseven': { pos: [-89.5, 2.2, 4.5], look: [-90.2, 2.6, -5.8], fov: 44 },
  'seventyseven2': { pos: [-89.5, 2.2, 4.5], look: [-90.2, 2.6, -5.8], fov: 44 },
  'surveys': { pos: [-90, 2.4, 7.0], look: [-90, 1.0, -1.0], fov: 44 },
  'range': { pos: [-90, 2.6, 6.5], look: [-90, 1.5, -1.0], fov: 42 },
  'coldalarm': { pos: [-88.6, 1.8, 3.2], look: [-89.2, 1.2, -2.0], fov: 40 },
  'wiring': { pos: [-89.5, 1.6, 1.5], look: [-89.5, 1.0, -1.5], fov: 32 },
  'twist': { pos: [0, 1.7, 3.2], look: [0, 1.15, -0.5], fov: 28 },
  'useless': { pos: [0, 1.6, 2.2], look: [0, 0.9, -1.8], fov: 34 },
  'cell2020': { pos: [-92.5, 2.0, 1.8], look: [-92.5, 0.85, -1.5], fov: 42 },
  'secondjob': { pos: [-91.8, 1.7, 2.2], look: [-92.0, 1.0, -1.5], fov: 38 },
  'nerve': { pos: [-86.5, 1.6, 3.2], look: [-86.5, 1.3, -2.0], fov: 34 },
  'stemcells': { pos: [-86.5, 1.6, 2.8], look: [-86.5, 1.25, -2.0], fov: 30 },
  'neveruseless': { pos: [-87.8, 1.7, 3.0], look: [-87.8, 1.1, -1.0], fov: 38 },
  'tonight': { pos: [45, 1.8, 3.6], look: [45, 1.05, -0.5], fov: 34 },
  'watcharm': { pos: [47.0, 1.4, -1.3], look: [45.0, 0.9, -1.85], fov: 30 }, // FIX R1: same as erupts
  'comment': { pos: [0.3, 1.7, 3.4], look: [0.3, 1.0, -0.5], fov: 34 },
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
  const SH = { home3d: [0, 1.5, 0], clearing: [90, 1.5, 0], lab: [-90, 1.5, 0], music: [45, 1.5, 0] };
  c.shadowAt = SH[S.set];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  // FIX R1: arm close-ups are macro shots (1.2-2.5 m subject range) — DOF blur
  // would smear the near hand / table, so they run sharp like the WS shots.
  const WS = ['ancestors', 'bigger', 'scanner', 'surveys', 'love', 'neveruseless', 'comment', 'seventyseven', 'seventyseven2', 'reward', 'food', 'coldalarm', 'year2001', 'cell2020', 'wiring', 'nerve', 'stemcells', 'cold', 'hook', 'bumps', 'erupts', 'watcharm'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// Key-word timing (from work/words.json — animations land on these frames):
// "bumps" NOT FOUND (hook)
// "rise." f146 (notold)
// "stop" f193 (cannotstop)
// "muscle:" f271 (muscle)
// "pili." f314 (pili)
// "alarm" f382 (alarm)
// "Cold" f413 (cold)
// "pulls," f497 (pull)
// "up." f538 (pull)
// "fur." f622 (ancestors)
// "air," f696 (furwarm)
// "bigger." f743 (bigger)
// "stayed." f829 (lostfur)
// "safe." f921 (warmsafe)
// "hits," f1003 (song)
// "erupts." f1036 (erupts)
// "2001," f1082 (year2001)
// "McGill," f1145 (mcgill)
// "scanner." f1203 (scanner)
// "chills." f1280 (played)
// "circuit." f1364 (reward)
// "food," f1429 (food)
// "love." f1463 (love)
// "Seventy-seven" f1485 (seventyseven)
// "55" NOT FOUND (range)
// "86" f1650 (range)
// "pleasure" f1791 (coldalarm)
// "wrong." f1945 (twist)
// "leftover." f2023 (useless)
// "2020," f2065 (cell2020)
// "job." f2144 (secondjob)
// "place," f2218 (nerve)
// "hair." f2286 (stemcells)
// "useless." f2351 (neveruseless)
// "Tonight," f2384 (tonight)
// "hits." f2524 (watcharm)
// "below." f2580 (comment)
export const worldAt = (f) => {
  const S = shotAt(f);
  const sm = (t) => M.smooth(t);
  return {
    id: S.id, set: S.set, set3d: !!S.set3d, helmet: null,
    bumpK: S.id === 'hook' ? sm(ramp(f, 5, 35)) : S.id === 'bumps' ? sm(ramp(f, S.a, S.b)) : 0,
    bumpK2: S.id === 'erupts' ? sm(ramp(f, 1017, 1048)) : S.id === 'watcharm' ? sm(ramp(f, 2484, 2530)) : S.id === 'warmsafe' ? sm(ramp(f, 905, 928)) : 0,
    muscleK: S.id === 'pull' ? sm(ramp(f, 476, 504)) : S.id === 'muscle' ? sm(ramp(f, 252, 280)) : 0,
    hairK: S.id === 'pull' ? sm(ramp(f, 512, 544)) : 0,
    furK: S.id === 'furwarm' ? sm(ramp(f, S.a, S.b)) : S.id === 'bigger' ? 1 : S.id === 'ancestors' ? sm(ramp(f, 607, 628)) : 0,
    warmK: S.id === 'furwarm' ? sm(ramp(f, 647, 705)) : 0,
    vinylK: S.id === 'song' || S.id === 'tonight' ? ramp(f, S.a, S.b) : 0,
    slideK: S.id === 'scanner' ? sm(ramp(f, 1164, 1214)) : (f > 1214 && S.set === 'lab' ? 1 : 0),
    rewardK: S.id === 'reward' ? sm(ramp(f, S.a, S.b)) : 0,
    scanK: S.id === 'seventyseven' ? sm(ramp(f, 1485, 1530)) : (f > 1530 && S.set === 'lab' ? 1 : 0),
    surveyK: S.id === 'surveys' ? sm(ramp(f, 1607, 1650)) : (f > 1650 && S.set === 'lab' ? 1 : 0),
    rangeK: S.id === 'range' ? sm(ramp(f, 1635, 1680)) : 0,
    nerveK: S.id === 'nerve' ? sm(ramp(f, 2169, 2224)) : 0,
    stemK: S.id === 'stemcells' ? sm(ramp(f, 2233, 2293)) : 0,
    tossK: S.id === 'useless' ? sm(ramp(f, 1990, 2038)) : 0,
    alarmK: S.id === 'alarm' ? (0.5 + 0.5 * Math.sin(f * 0.5)) : 0,
    noteK: S.id === 'played' ? sm(ramp(f, S.a, S.b)) : S.id === 'song' ? sm(ramp(f, S.a, S.b)) : 0,
  };
};

// ---------- actors ----------
// Generic figures only — NO real named people as characters (Blood & Zatorre are
// named sources, never drawn; Darwin is FACTS.md only).
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const S = shotAt(f), fs = f - S.a, len = S.b - S.a + 1, out = [];
  const m = S.motion || {};
  const tint = S.light === 'explain' ? '#c8d4ff' : S.light === 'dusk' || S.light === 'nightblue' ? '#ffd9a8' : '#ffffff';
  const A = (who, base, pos, track, extra = {}) => {
    if (MOTION_ON) out.push(charActor(T, who, { ...base, blink: blinkAt(f, base.seed) }, pos, track, fs, len, f, { tint, ...extra }));
    else out.push(R(T, who, { ...base, blink: blinkAt(f, base.seed), ...idle(f, base.seed) }, pos, { tint, ...extra }));
  };
  // crowd for the surveys shot: 10 figures in a row; 7 raise arms once surveyK lands.
  const crowd = (S.id === 'surveys' || S.id === 'range');
  if (crowd) {
    // two rows of 5 (span 3.6 m — one 7 m row cannot fit a 9:16 frame)
    const up = f >= 1635; // arms go up on "55" (f1635)
    for (let i = 0; i < 10; i++) {
      const row = Math.floor(i / 5), col = i % 5;
      const x = -91.8 + col * 0.9 + (row ? 0.45 : 0), z = -0.2 - row * 1.4, seed = 40 + i;
      const raise = up && [0, 1, 2, 4, 5, 7, 8].includes(i);
      const o = { seed, expr: 'neutral', facing: 1, L: raise ? 'up' : 'hang', R: raise ? 'up' : 'hang' };
      A(i % 2 ? 'civB' : 'civA', o, [x, 0, z], null);
    }
  }
  for (const [who, pos, opts] of (ACTORS[S.id] || [])) {
    A(who, { seed: opts.seed ?? 3, expr: opts.expr || 'neutral', facing: 1, ...opts.o }, pos, m[who]);
  }
  return out;
};
const ACTORS = {
  'bumps': [['you', [-0.2, 0, -1.2], {  }]],
  'notold': [['you', [0, 0, -0.5], {  }]],
  'cannotstop': [['you', [0, 0, -0.5], {  }]],
  'muscle': [['you', [0.2, 0, -1.2], {  }]],
  'pili': [['you', [0.2, 0, -1.2], {  }]],
  'alarm': [['you', [0, 0, -0.5], {  }]],
  'cold': [['you', [-3.4, 0, -4.3], {  }]],
  'pull': [['you', [0.2, 0, -1.2], {  }]],
  'ancestors': [['ancestor', [89, 0, -1], { seed: 7 }], ['ancestor', [91, 0, -1.5], { seed: 8 }]],
  'furwarm': [['ancestor', [89, 0, -1], { seed: 7 }]],
  'bigger': [['ancestor', [89.5, 0, -1.5], { seed: 7 }]],
  'lostfur': [['you', [90.7, 0, -0.5], {  }], ['ancestor', [89.4, 0, -1], { seed: 7 }]],
  'warmsafe': [['you', [-0.6, 0, -1.4], {  }]],
  'song': [['you', [45, 0, -0.5], {  }]],
  'erupts': [['you', [44.6, 0, -0.6], {  }]],
  'mcgill': [['scientist', [-90.9, 0, -1.5], { seed: 9 }], ['volunteer', [-89.1, 0, -1.5], { seed: 11 }]],
  'scanner': [['scientist', [-91.0, 0, -1.0], { seed: 9 }]],
  'played': [['scientist', [-91.0, 0, -1.0], { seed: 9 }]],
  'reward': [['scientist', [-89.0, 0, -1.2], { seed: 9 }]],
  'food': [['scientist', [-88.0, 0, -1.0], { seed: 9 }]],
  'love': [['you', [-90.8, 0, -0.5], {  }], ['civB', [-89.2, 0, -0.5], { seed: 5 }]],
  'seventyseven': [['scientist', [-90.5, 0, -1.0], { seed: 9 }]],
  'seventyseven2': [['scientist', [-90.5, 0, -1.0], { seed: 9 }]],
  'coldalarm': [['you', [-89.8, 0, -1.0], {  }]],
  'wiring': [['you', [-89.8, 0, -1.0], {  }]],
  'twist': [['you', [0, 0, -0.5], { expr: 'shock' }]],
  'useless': [['you', [0.2, 0, -1.2], {  }]],
  'secondjob': [['scientist', [-91.7, 0, -0.8], { seed: 9 }]],
  'nerve': [['scientist', [-85.5, 0, -1.2], { seed: 9 }]],
  'stemcells': [['scientist', [-85.5, 0, -1.2], { seed: 9 }]],
  'neveruseless': [['you', [-88.3, 0, -1.0], {  }], ['scientist', [-87.3, 0, -1.0], { seed: 9 }]],
  'tonight': [['you', [45, 0, -0.5], {  }]],
  'watcharm': [['you', [44.6, 0, -0.6], {  }]],
  'comment': [['you', [0.3, 0, -0.5], {  }]],
};

// ---------- 2D effects ----------
// Diagram labels ONLY (numbers): 77%, 55–86%. Never narration words.
// FX Y rule: design centre (dy 500) lands at mesh.y + scale*1.065.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'seventyseven2' && f >= 1500) {
    out.push(FX('s77-fxGoldNum', (p) => T.fxGoldNum(p, "77%"), [-91.5, 2.0, -5.2], 0.45));
  }
  if (S.id === 'range' && f >= 1650) {
    out.push(FX('range-fxGoldNum', (p) => T.fxGoldNum(p, "55-86%"), [-90, 2.2, -0.2], 0.45));
  }
  if (S.id === 'furwarm') {
    for (let i = 0; i < 3; i++) {
      const t = ((f - 629) / 76 + i / 3) % 1;
      out.push(FX('wisp' + i, (p) => T.fxWisp(p, t), [89 + (i - 1) * 0.5, 1.2, -1], 0.35));
    }
  }
  if ((S.id === 'played' || S.id === 'song') && f >= S.a + 10) {
    const nx = S.set === 'music' ? 44.5 : -90.5;
    for (let i = 0; i < 3; i++) {
      const t = (((f - S.a) * 0.02 + i / 3) % 1);
      out.push(FX('note' + i, (p) => T.fxNote(p, i % 2, "#1f2a44"), [nx + i * 0.9, 1.6, S.set === 'music' ? -2 : -3.2], 0.3));
    }
  }
  if (S.id === 'love') {
    const t = ((f - S.a) / (S.b - S.a));
    out.push(FX('heart', (p) => T.fxHeart(p, t), [-90, 1.8, -0.5], 0.4));
  }
  return out;
};


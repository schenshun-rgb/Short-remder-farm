// #25 — "The Next War Could Be Between Two Nuclear Powers" (India–Pakistan)
// Narration DONE: voice.mp3 87.72s, 35 sentences / 192 words (Chatterbox Brian clone, GPU).
// TOTAL = round(87.80*30) = 2634 (spliced 190 sentence +0.08s, 2026-12-02). Style: soviet-toon (Higgsfield rotation #2, first use).
// Sets: MAPROOM (0,0,0) painted war-room + 3D relief map table | OFF3D (-45,0,0) 3D office
//       + evidence table | BORDER (90,0,0) painted border post + valley | SEA (-90,0,0)
//       painted night sea + two ships.
// Cast: generic figures ONLY — no real living person depicted (Modi/Sharif are never
// named or drawn; SIPRI is a source, not a person). 'you' = analyst (deep-blue top).
// Motion: charmotion §4.5a (speak + chained gestures, never-stops) + camera moves §4.5b.
// SCENE rule: hero props are 3D geometry in the world (relief map, warhead cones,
// border gate + truck + plane + jets + drones, two ships, gavel, treaty scroll,
// evidence-table missile columns) — FX cards carry ONLY diagram labels (360, 26, 190, 170).
import { charActor, MOTION_ON } from './charmotion.js';
import { shotCam, idle, blinkAt, ramp, M } from './motion.js';

export const STYLE = 'soviet-toon';
export const FPS = 30, TOTAL = 2634, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 94, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.038, dur: 0.955, words: [[0.121, 0.33], [0.33, 0.75], [1.163, 1.361], [1.361, 1.757], [1.757, 1.955], [1.955, 2.351], [2.351, 2.747], [2.747, 3.144]] }, { type: "look", at: 0.1, dur: 0.2, to: 0.5 }, { type: "point", at: 0.6, dur: 0.3, arm: "R", look: 0.5 }]
            },
    move: { type: "push", amount: 0.05 }  },
  { id: 'nodeclare', a: 95, b: 210, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.153, dur: 0.846, words: [[0.592, 0.796], [0.796, 1.001], [1.001, 1.205], [1.205, 1.41], [1.41, 1.819], [1.819, 2.023], [2.023, 2.228], [2.228, 2.432], [2.432, 2.637], [2.637, 2.841], [2.841, 3.046], [3.046, 3.864]] }, { type: "shake", at: 0.2, dur: 0.3 }, { type: "look", at: 0.5, dur: 0.3, to: -0.5 }]
            }  },
  { id: 'accident', a: 211, b: 264, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.336, dur: 0.66, words: [[0.605, 0.753], [0.753, 0.902], [0.902, 1.05], [1.05, 1.199], [1.199, 1.347], [1.347, 1.793]] }, { type: "surprise", at: 0.7, dur: 0.25 }]
            }  },
  { id: 'april', a: 265, b: 359, light: 'day', set: 'border'  },
  { id: 'kashmir', a: 360, b: 449, light: 'day', set: 'border',
    move: { type: "push", amount: 0.05 }  },
  { id: 'blame', a: 450, b: 512, light: 'day', set: 'border',
    motion: {
              guardA: [{ type: "speak", at: 0.225, dur: 0.77, words: [[0.473, 0.935], [0.935, 1.397], [1.397, 2.091]] }, { type: "point", at: 0.5, dur: 0.3, arm: "R", look: 0.5 }],
              guardB: [{ type: "look", at: 0.2, dur: 0.3, to: -0.5 }]
            }  },
  { id: 'denied', a: 513, b: 559, light: 'day', set: 'border',
    motion: {
              guardB: [{ type: "speak", at: 0.264, dur: 0.719, words: [[0.413, 0.976], [0.976, 1.351], [1.351, 1.539]] }, { type: "shake", at: 0.3, dur: 0.4 }]
            }  },
  { id: 'fourdays', a: 560, b: 603, light: 'day', set: 'border'  },
  { id: 'jets', a: 604, b: 639, light: 'day', set: 'border'  },
  { id: 'war', a: 640, b: 710, light: 'day', set: 'border'  },
  { id: 'may10', a: 711, b: 764, light: 'warroom', set: 'maproom'  },
  { id: 'ceasefire', a: 765, b: 793, light: 'officeday', set: 'off3d', set3d: true,
    motion: {
              you: [{ type: "speak", at: 0.212, dur: 0.764, words: [[0.205, 0.389], [0.389, 0.944]] }, { type: "nod", at: 0.4, dur: 0.3, n: 1 }]
            }  },
  { id: 'hourslater', a: 794, b: 824, light: 'officeday', set: 'off3d', set3d: true  },
  { id: 'srinagar', a: 825, b: 875, light: 'warroom', set: 'maproom'  },
  { id: 'holds', a: 876, b: 926, light: 'officeday', set: 'off3d', set3d: true,
    motion: {
              you: [{ type: "speak", at: 0.242, dur: 0.746, words: [[0.412, 0.666], [0.666, 1.428], [1.428, 1.681]] }, { type: "nod", at: 0.4, dur: 0.3, n: 1 }]
            }  },
  { id: 'lookcloser', a: 927, b: 957, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.328, dur: 0.66, words: [[0.339, 0.509], [0.509, 0.68], [0.68, 1.021]] }, { type: "lean", at: 0.2, dur: 0.3, amt: 0.15 }]
            },
    move: { type: "push", amount: 0.3 }  },
  { id: 'trade', a: 958, b: 1004, light: 'day', set: 'border'  },
  { id: 'borderclosed', a: 1005, b: 1044, light: 'day', set: 'border'  },
  { id: 'airspace', a: 1045, b: 1093, light: 'day', set: 'border'  },
  { id: 'river', a: 1094, b: 1174, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.233, dur: 0.766, words: [[0.628, 0.816], [0.816, 1.004], [1.004, 1.38], [1.38, 1.944], [1.944, 2.508], [2.508, 2.696]] }, { type: "point", at: 0.4, dur: 0.3, arm: "R", look: 0.5 }]
            }  },
  { id: 'treaty', a: 1175, b: 1282, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.216, dur: 0.78, words: [[0.778, 1.21], [1.21, 1.858], [1.858, 2.074], [2.074, 2.29], [2.29, 2.722], [2.722, 2.938], [2.938, 3.37], [3.37, 3.585]] }, { type: "point", at: 0.3, dur: 0.3, arm: "R", look: 0.5 }, { type: "look", at: 0.6, dur: 0.3, to: 0 }]
            }  },
  { id: 'hague', a: 1283, b: 1338, light: 'officeday', set: 'off3d', set3d: true,
    motion: {
              civA: [{ type: "nod", at: 0.7, dur: 0.2, n: 1 }]
            }  },
  { id: 'youcannot', a: 1339, b: 1370, light: 'officeday', set: 'off3d', set3d: true,
    motion: {
              civA: [{ type: "shake", at: 0.4, dur: 0.4 }]
            }  },
  { id: 'saidno', a: 1371, b: 1420, light: 'officeday', set: 'off3d', set3d: true,
    motion: {
              you: [{ type: "speak", at: 0.301, dur: 0.686, words: [[0.501, 0.828], [0.828, 0.991], [0.991, 1.155], [1.155, 1.645]] }, { type: "shake", at: 0.3, dur: 0.4 }]
            }  },
  { id: 'september', a: 1421, b: 1458, light: 'day', set: 'sea'  },
  { id: 'collision', a: 1459, b: 1587, light: 'day', set: 'sea'  },
  { id: 'blame2', a: 1588, b: 1637, light: 'day', set: 'sea',
    motion: {
              captain: [{ type: "point", at: 0.4, dur: 0.3, arm: "R", look: 0.5 }],
              captain2: [{ type: "point", at: 0.5, dur: 0.3, arm: "L", look: -0.5 }]
            }  },
  { id: 'october', a: 1638, b: 1680, light: 'day', set: 'border'  },
  { id: 'shooting', a: 1681, b: 1749, light: 'dusk', set: 'border',
    motion: {
              guardA: [{ type: "look", at: 0.5, dur: 0.3, to: 0 }]
            }  },
  { id: 'india190', a: 1750, b: 1839, light: 'officeday', set: 'off3d', set3d: true,
    move: { type: "push", amount: 0.05 }  },
  { id: 'pak170', a: 1840, b: 1903, light: 'officeday', set: 'off3d', set3d: true  },
  { id: 'sipri', a: 1904, b: 2006, light: 'officeday', set: 'off3d', set3d: true,
    motion: {
              you: [{ type: "speak", at: 0.173, dur: 0.825, words: [[0.592, 1.143], [1.143, 1.419], [1.734, 2.58], [2.58, 3.425]] }, { type: "point", at: 0.5, dur: 0.3, arm: "R", look: 0.5 }]
            }  },
  { id: 'twist', a: 2007, b: 2048, light: 'explain', set: 'off3d', set3d: true,
    motion: {
              you: [{ type: "speak", at: 0.342, dur: 0.651, words: [[0.479, 0.661], [0.661, 0.843], [0.843, 1.025], [1.025, 1.207], [1.207, 1.39]] }, { type: "surprise", at: 0.1, dur: 0.3 }, { type: "lean", at: 0.3, dur: 0.3, amt: 0.2 }]
            },
    move: { type: "zoom", dfov: -4 }  },
  { id: 'neither', a: 2049, b: 2105, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.202, dur: 0.786, words: [[0.384, 0.882], [0.882, 1.131], [1.131, 1.38], [1.38, 1.629], [1.629, 1.877]] }, { type: "shake", at: 0.3, dur: 0.3 }],
              civB: [{ type: "shake", at: 0.4, dur: 0.3 }]
            }  },
  { id: 'notplan', a: 2106, b: 2178, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.243, dur: 0.745, words: [[0.591, 0.85], [0.85, 1.368], [1.368, 1.627], [1.627, 1.886], [1.886, 2.145], [2.145, 2.404]] }, { type: "wave", at: 0.85, dur: 0.15 }]
            }  },
  { id: 'mistake', a: 2179, b: 2236, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.311, dur: 0.688, words: [[0.602, 0.868], [0.868, 1.134], [1.134, 1.4], [1.4, 1.932]] }, { type: "surprise", at: 0.7, dur: 0.25 }]
            }  },
  { id: 'attack', a: 2237, b: 2274, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.453, dur: 0.522, words: [[0.574, 0.794], [0.794, 1.235]] }, { type: "point", at: 0.6, dur: 0.3, arm: "R", look: 0.5 }]
            }  },
  { id: 'collision2', a: 2275, b: 2308, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.271, dur: 0.701, words: [[0.308, 0.507], [0.507, 1.103]] }, { type: "point", at: 0.5, dur: 0.3, arm: "R", look: 0.5 }]
            }  },
  { id: 'shooting2', a: 2309, b: 2373, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.113, dur: 0.873, words: [[0.244, 0.874], [0.874, 2.135]] }, { type: "point", at: 0.4, dur: 0.3, arm: "R", look: 0.5 }]
            }  },
  { id: 'fourdays2', a: 2374, b: 2422, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.156, dur: 0.844, words: [[0.255, 0.408], [0.408, 0.561], [0.561, 0.714], [0.714, 0.867], [0.867, 1.02], [1.02, 1.173], [1.173, 1.326], [1.326, 1.479], [1.479, 1.633]] }, { type: "point", at: 0.25, dur: 0.3, arm: "R", look: 0.5 }]
            }  },
  { id: 'tonight', a: 2423, b: 2480, light: 'warroomdusk', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.315, dur: 0.675, words: [[0.608, 0.963], [1.244, 1.411], [1.411, 1.578], [1.578, 1.746], [1.746, 1.913]] }, { type: "look", at: 0.3, dur: 0.3, to: 0 }]
            },
    move: { type: "pull", amount: 0.3 }  },
  { id: 'threepoints', a: 2481, b: 2556, light: 'warroomdusk', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.213, dur: 0.775, words: [[0.539, 1.12], [1.351, 1.507], [1.507, 1.82], [2.102, 2.302], [2.302, 2.503]] }, { type: "point", at: 0.21, dur: 0.2, arm: "R", look: 0.5 }, { type: "point", at: 0.6, dur: 0.2, arm: "R", look: 0.5 }, { type: "point", at: 0.92, dur: 0.08, arm: "R", look: 0.5 }]
            },
    move: { type: "keys", keys: [{ f: 0, pos: [0, 2.2, 2.8], look: [0, 0.95, -1.85], fov: 30 }, { f: 16, pos: [0, 2.2, 2.8], look: [0, 0.95, -1.85], fov: 30 }, { f: 20, pos: [-0.4, 2.2, 2.8], look: [-0.7, 0.95, -1.0], fov: 30 }, { f: 45, pos: [-0.4, 2.2, 2.8], look: [-0.7, 0.95, -1.0], fov: 30 }, { f: 50, pos: [-0.8, 2.2, 2.8], look: [-1.15, 0.95, -0.3], fov: 30 }, { f: 69, pos: [-0.8, 2.2, 2.8], look: [-1.15, 0.95, -0.3], fov: 30 }, { f: 75, pos: [-0.8, 2.2, 2.8], look: [-1.15, 0.95, -0.3], fov: 30 }] }  },
  { id: 'comment', a: 2557, b: 2633, light: 'warroom', set: 'maproom',
    motion: {
              you: [{ type: "speak", at: 0.279, dur: 0.667, words: [[0.698, 1.365], [1.365, 1.699], [1.699, 2.032], [2.032, 2.366]] }, { type: "point", at: 0.27, dur: 0.3, arm: "R", look: 0 }]
            },
    move: { type: "push", amount: 0.1 }  },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
// warroom: warm dim interior (map room). warroomdusk: the same room at dusk
// (tonight / threepoints). The rest are the #24 presets, reused as-is.
export const LIGHTS = {
  warroom: { az: 200, el: 40, sky: "#d8c8a8", ground: "#6a5a48", hemi: 1.9, sun: "#ffe8c0", sunI: 3.2, fog: "#c8b898", fogNear: 40, fogFar: 200, skyTop: "#7a8ab8", skyHor: "#d8c8a8", sunDisc: "#fff8e0", sunSize: 0.006, sat: 0.95, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.24, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', }, // FIX v2: hemi 1.6→1.9, sunI 2.8→3.2 — maproom stills rendered muddy-dark
  warroomdusk: { az: 250, el: 20, sky: "#8a6a6a", ground: "#4a3a3a", hemi: 1.7, sun: "#ff9a4c", sunI: 3.0, fog: "#3a2a3a", fogNear: 40, fogFar: 200, skyTop: "#2a1a3a", skyHor: "#ff9a4a", sunDisc: "#ffb46c", sunSize: 0.012, sat: 0.95, contrast: 1.07, warm: "#ffd9a0", cool: "#ffe8d0", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', }, // FIX v3: hemi 1.3→1.7, sunI 2.4→3.0 — the tonight shot was unreadably dark
  day: { az: 140, el: 50, sky: "#a8c8e8", ground: "#6a6a5a", hemi: 1.2, sun: "#fff1dc", sunI: 2.6, fog: "#c8d8e8", fogNear: 50, fogFar: 500, skyTop: "#5a8ac8", skyHor: "#cfe0f0", sunDisc: "#fff8e0", sunSize: 0.008, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.22, shadowExt: 18, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  officeday: { az: 200, el: 40, sky: "#c8d0d8", ground: "#5a5a5a", hemi: 1.4, sun: "#e8f0ff", sunI: 2.2, fog: "#c8d0d8", fogNear: 40, fogFar: 200, skyTop: "#7a8ab8", skyHor: "#d8e0e8", sunDisc: "#fff8e0", sunSize: 0.006, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.22, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  explain: { az: 30, el: 35, sky: "#3a4a7a", ground: "#3a3a4a", hemi: 1.5, sun: "#cfe0ff", sunI: 2.0, fog: "#1e2838", fogNear: 40, fogFar: 200, skyTop: "#1a2440", skyHor: "#3a4a6a", sunDisc: "#dfe8ff", sunSize: 0.005, sat: 1.0, contrast: 1.08, warm: "#ffe0b0", cool: "#dfe8ff", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  dusk: { az: 250, el: 20, sky: "#8a6a8a", ground: "#4a3a3a", hemi: 1.4, sun: "#ff9a4c", sunI: 2.6, fog: "#3a2a3a", fogNear: 40, fogFar: 300, skyTop: "#2a1a3a", skyHor: "#ff9a4a", sunDisc: "#ffb46c", sunSize: 0.012, sat: 1.0, contrast: 1.07, warm: "#ffd9a0", cool: "#ffe8d0", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// Static base framing per shot; shotCam applies S.move on top.
// MS ~4.8 m @ fov 34, CU ~3.2-3.8 m @ fov 30, WS ~8.8-13 m @ fov 42-46.
// 9:16 horizontal half-width at distance d, fov v: d*tan(atan(tan(v/2)*9/16)).
// Two-person shots need the pair within ~1.8 m of the look point at 9 m.
const CAMS = {
  'hook': { pos: [0, 2.3, 4.6], look: [0, 0.95, -1.1], fov: 40 }, // wide on the map table (analyst enters in nodeclare) — FIX v2: closer + higher so the map reads, wall dressing fills the top
  'nodeclare': { pos: [1.2, 1.7, 3.2], look: [0.5, 1.0, -0.8], fov: 32 },
  'accident': { pos: [0, 2.2, 2.8], look: [0, 0.95, -1.85], fov: 30 }, // Kashmir pin (world 0, -1.85)
  'april': { pos: [87, 2.0, 3.0], look: [87, 1.8, -1], fov: 30 }, // border calendar board (world 87, -1) — FIX v2: board moved to camera side of the fence (was z -3, fence crossed it)
  'kashmir': { pos: [88, 3.2, -3], look: [88, 0.4, -10], fov: 38 }, // tourist group (world 88, -10) — FIX v2: steeper top-down so all 26 heads show (was y 2.0, rows hid each other)
  'blame': { pos: [90, 1.6, 6.5], look: [90, 1.0, -0.5], fov: 36 }, // two guards across the gate — FIX v2: guards now stand in front of the fence (z -0.5)
  'denied': { pos: [90, 1.6, 6.5], look: [90, 1.0, -0.5], fov: 36 },
  'fourdays': { pos: [87, 2.0, 3.0], look: [87, 1.8, -1], fov: 30 },
  'jets': { pos: [90, 2.0, 4.0], look: [90, 3.0, -8], fov: 36 },
  'war': { pos: [90, 1.8, 4.5], look: [90, 2.0, -8], fov: 40 }, // FIX v3: fov 36→40 — the side missiles/drones sat outside the 10.4° half-angle
  'may10': { pos: [-5.0, 2.4, 0.8], look: [-5.0, 2.4, -3.82], fov: 30 }, // maproom wall calendar — FIX v2: calendar moved to x -5 (was -2.6, hidden behind the framed picture at the same spot)
  'ceasefire': { pos: [-47.5, 1.6, 3.0], look: [-49.3, 0.9, -1.2], fov: 32 }, // analyst behind the evidence table
  'hourslater': { pos: [-45, 2.5, -2.8], look: [-45, 2.6, -5.86], fov: 30 }, // office wall clock
  'srinagar': { pos: [0.3, 2.2, 2.2], look: [0.12, 1.0, -1.72], fov: 30 }, // Srinagar flash (world 0.12, -1.72)
  'holds': { pos: [-47.5, 1.6, 3.0], look: [-49.3, 0.9, -1.2], fov: 32 },
  'lookcloser': { pos: [0, 2.0, 4.5], look: [0, 0.9, -1], fov: 32 },
  'trade': { pos: [90, 2.5, 12.0], look: [89, 1.0, -1.0], fov: 44 }, // FIX v3: pulled back + widened so the truck (now x -2) and the CLOSED sign (x 0) are both in frame, separated
  'borderclosed': { pos: [90, 1.6, 3.0], look: [90, 1.3, -2], fov: 30 },
  'airspace': { pos: [90, 2.5, 4.0], look: [90, 4.0, -10], fov: 34 },
  'river': { pos: [-0.5, 2.4, 3.5], look: [-0.7, 0.9, -1.0], fov: 32 },
  'treaty': { pos: [0.5, 2.0, 2.8], look: [0.1, 1.0, -0.45], fov: 30 }, // treaty scroll (world 0.1, -0.45)
  'hague': { pos: [-47.5, 1.6, 3.0], look: [-49.3, 0.9, -1.2], fov: 32 },
  'youcannot': { pos: [-47.5, 1.6, 3.0], look: [-49.3, 0.9, -1.2], fov: 32 },
  'saidno': { pos: [-47.5, 1.6, 3.0], look: [-49.3, 0.9, -1.2], fov: 32 },
  'september': { pos: [-87, 2.5, 2], look: [-90.5, 0.5, -13], fov: 38 }, // two ships converging — FIX v2: closer + slight 3/4 angle, ships shrunk so both fit
  'collision': { pos: [-88, 2.5, -20], look: [-91, 0.5, -12.6], fov: 40 }, // FIX v3: south view — the boat is on the warship's south side, so a north camera hides it behind the hull; the splash was buried inside the hull too
  'blame2': { pos: [-88, 2.0, -2], look: [-91, 1.0, -12.5], fov: 34 }, // two captains on the decks
  'october': { pos: [87, 2.0, 3.0], look: [87, 1.8, -1], fov: 30 }, // FIX v2: board moved to z -1 (fence crossed it)
  'shooting': { pos: [90, 1.8, 9.0], look: [90, 0.8, -1.0], fov: 44 }, // guard + two civilians — FIX v3: pulled back (z 6→9) + widened (40→44); the guard was cut off left and civ2 was out of frame right
  'india190': { pos: [-49.5, 4.0, 2.0], look: [-49.5, 0.7, -1.0], fov: 38 }, // 19-missile column, top-down
  'pak170': { pos: [-48.5, 4.0, 2.0], look: [-49.0, 0.7, -1.0], fov: 38 }, // 17-missile column, top-down
  'sipri': { pos: [-47.5, 1.6, 3.0], look: [-49.3, 0.9, -1.2], fov: 32 },
  'twist': { pos: [-49.5, 1.6, 1.0], look: [-49.5, 1.4, -2.2], fov: 28 }, // punch-in on the analyst
  'neither': { pos: [0, 2.8, 8.5], look: [0, 0.9, -1], fov: 46 }, // two figures + the whole map
  'notplan': { pos: [-0.5, 2.0, 2.8], look: [-0.7, 1.0, -0.45], fov: 30 }, // plan paper (world -0.7, -0.45)
  'mistake': { pos: [0, 2.2, 2.8], look: [0, 0.95, -1.85], fov: 30 },
  'attack': { pos: [0, 2.2, 2.8], look: [0, 0.95, -1.85], fov: 30 },
  'collision2': { pos: [-0.8, 2.2, 2.8], look: [-1.15, 0.95, -0.3], fov: 30 }, // sea flashpoint (world -1.15, -0.3)
  'shooting2': { pos: [0, 2.2, 2.8], look: [0, 0.95, -1.2], fov: 30 }, // border flashpoint (world 0, -1.2)
  'fourdays2': { pos: [0, 2.2, 3.2], look: [0, 0.95, 0.02], fov: 30 }, // 4-day strip (world 0, 0.02)
  'tonight': { pos: [0, 2.8, 7.5], look: [0, 0.9, -1], fov: 40 },
  'threepoints': { pos: [0, 2.2, 2.8], look: [0, 0.95, -1.85], fov: 30 }, // keys override; base kept in sync with the first key
  'comment': { pos: [0.5, 1.8, 4.0], look: [0.9, 1.0, 0.2], fov: 34 }, // analyst + phone at the table's south edge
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
  const SH = { maproom: [0, 1.5, 0], off3d: [-45, 1.5, 0], border: [90, 1.5, 0], sea: [-90, 1.5, 0] };
  c.shadowAt = SH[S.set];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['hook', 'kashmir', 'september', 'neither', 'tonight', 'threepoints', 'comment', 'war', 'trade', 'blame', 'airspace']; // FIX v2: airspace added — DOF blurred the WAGAH sign while the plane was sharp
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
// Key-word timing (from work/words.json — animations land on these frames):
// "sixty" f58–70 (360 grid full) · "accident." f251–264 (pin topples) · "26" f402
// (tourist marker) · "bombed" f613–623 (jets' bombs) · "ceasefire." f776–793 (stamp)
// "explosions" f829–849 (Srinagar flash) · "ruled:" f1322–1326 (gavel strikes)
// "cannot." f1352–1360 (red X) · "collided" f1539 (ships touch + splash)
// "shot" f1715–1722 (muzzle flash) · "190" f1802 · "170" f1895 · "plan." f2170–2178
// (paper swept) · "mistake." f2220–2236 (pin topples) · "four days" f2386–2422.
export const worldAt = (f) => {
  const S = shotAt(f);
  const sm = (t) => M.smooth(t);
  return {
    id: S.id, set: S.set, set3d: !!S.set3d, helmet: null,
    gridK: S.id === 'hook' ? sm(ramp(f, 0, 58)) : 0,
    paperK: S.id === 'nodeclare' ? sm(ramp(f, S.a, S.b)) : 0,
    pinK: S.id === 'accident' ? sm(ramp(f, 251, 264)) : 0,
    pinK2: S.id === 'mistake' ? sm(ramp(f, 2220, 2236)) : 0,
    calK: S.id === 'fourdays' ? sm(ramp(f, S.a, S.b)) : 0,
    jetK: S.id === 'jets' ? ramp(f, S.a, S.b) : 0,
    bombK: S.id === 'jets' ? ramp(f, 613, 623) : 0,
    missileK: S.id === 'war' ? ramp(f, S.a, S.b) : 0,
    shellK: S.id === 'war' ? sm(ramp(f, S.a, S.b)) : 0,
    stampK: S.id === 'ceasefire' ? ramp(f, 776, 793) : 0,
    clockK: S.id === 'hourslater' ? ramp(f, S.a, S.b) : 0,
    srinK: S.id === 'srinagar' ? sm(ramp(f, 829, 849)) : 0,
    checkK: S.id === 'holds' ? sm(ramp(f, 895, 918)) : 0,
    treatyK: S.id === 'treaty' ? sm(ramp(f, S.a, S.b)) : 0,
    gavelK: S.id === 'hague' ? ramp(f, 1320, 1326) : 0,
    xK: S.id === 'youcannot' ? ramp(f, 1352, 1360) : 0,
    slideK: S.id === 'saidno' ? sm(ramp(f, S.a, S.b)) : 0,
    impactK: S.id === 'collision' ? sm(ramp(f, 1539, 1587)) : 0,
    splashK: S.id === 'collision' ? ramp(f, 1539, 1548) : 0, // FIX v3: bursts in 9 frames (was 16 — still small at f1545)
    rifleK: S.id === 'shooting' ? ramp(f, S.a, 1715) : 0,
    muzzleK: S.id === 'shooting' && f >= 1715 && f <= 1724 ? 1 : 0,
    downK: S.id === 'shooting' ? sm(ramp(f, 1715, 1749)) : 0,
    sweepK: S.id === 'notplan' ? sm(ramp(f, 2170, 2178)) : 0,
    dayK: S.id === 'fourdays2' ? sm(ramp(f, 2386, 2422)) : (f > 2422 && S.set === 'maproom' ? 1 : 0),
    planeK: S.id === 'airspace' ? ramp(f, S.a, S.b) : 0,
  };
};

// ---------- actors ----------
// Generic figures only — NO real named people as characters (narration names
// no living person; SIPRI is a source, not a person).
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const S = shotAt(f), fs = f - S.a, len = S.b - S.a + 1, out = [];
  const W = worldAt(f);
  const m = S.motion || {};
  const tint = S.light === 'explain' ? '#c8d4ff' : S.light === 'dusk' || S.light === 'warroomdusk' ? '#ffd9a8' : '#ffffff';
  const A = (who, base, pos, track, extra = {}) => {
    if (MOTION_ON) out.push(charActor(T, who, { ...base, blink: blinkAt(f, base.seed) }, pos, track, fs, len, f, { tint, ...extra }));
    else out.push(R(T, who, { ...base, blink: blinkAt(f, base.seed), ...idle(f, base.seed) }, pos, { tint, ...extra }));
  };
  switch (S.id) {
    case 'nodeclare':
    case 'accident':
    case 'lookcloser':
    case 'river':
    case 'treaty':
    case 'mistake':
    case 'attack':
    case 'collision2':
    case 'shooting2':
    case 'fourdays2':
    case 'tonight':
    case 'threepoints':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [2.4, 0, -0.5], m.you);
      break;
    case 'neither':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [1.9, 0, -0.5], m.you);
      A('civB', { seed: 5, expr: 'neutral', facing: 1 }, [-1.9, 0, -0.5], m.civB);
      break;
    case 'comment':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [0.8, 0, 0.6], m.you);
      break;
    case 'blame':
      // FIX v2: guards stand on the CAMERA side of the fence (z -0.5) — at z -3 the wire
      // plane hid their bodies and only heads + feet showed.
      A('guardA', { seed: 11, expr: 'stern', facing: 1 }, [89.0, 0, -0.5], m.guardA);
      A('guardB', { seed: 13, expr: 'neutral', facing: 1 }, [91.0, 0, -0.5], m.guardB);
      break;
    case 'denied':
      A('guardB', { seed: 13, expr: 'neutral', facing: 1 }, [91.0, 0, -0.5], m.guardB);
      break;
    case 'borderclosed':
      A('guardA', { seed: 11, expr: 'neutral', facing: 1 }, [89.0, 0, -0.5], null);
      break;
    case 'ceasefire':
    case 'holds':
    case 'saidno':
    case 'sipri':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [-49.5, 0, -2.2], m.you);
      break;
    case 'twist':
      A('you', { seed: 3, expr: 'shock', facing: 1 }, [-49.5, 0, -2.2], m.you);
      break;
    case 'hague':
    case 'youcannot':
      A('civA', { seed: 17, expr: 'stern', facing: 1 }, [-49.5, 0, -2.6], m.civA);
      break;
    case 'blame2':
      // captains stand on the decks (no ground blob — they are on the ships)
      // FIX v2: deck heights after the 0.8/0.85 ship scale-down (warship deck ~1.03, boat deck ~0.83)
      A('captain', { seed: 19, expr: 'stern', facing: 1 }, [-92, 1.05, -12], m.captain, { blob: false });
      A('captain', { seed: 23, expr: 'stern', facing: 1 }, [-90.2, 0.85, -12.8], m.captain2, { blob: false });
      break;
    case 'shooting': {
      // FIX v2: guard + civilians on the CAMERA side of the fence (z -0.5) — at z -3.5 the
      // civilians were hidden behind the fence wire plane.
      A('guardA', { seed: 11, expr: 'stern', facing: 1 }, [88.5, 0, -0.5], m.guardA);
      // the two civilians fall after the shot (downK): they lie prone.
      const fall = (who, seed, x) => {
        const base = { seed, expr: 'neutral', facing: 1 };
        if (MOTION_ON) {
          const a = charActor(T, who, { ...base, blink: blinkAt(f, seed) }, [x, 0.05, -0.5], null, fs, len, f, { tint });
          a.roll = W.downK * Math.PI / 2; a.y = 0.05 + (1 - W.downK) * 0; out.push(a);
        } else out.push(R(T, who, { ...base, blink: blinkAt(f, seed), ...idle(f, seed) }, [x, 0.05, -0.5], { tint }));
      };
      fall('civA', 29, 91.0);
      fall('civC', 31, 91.8);
      break;
    }
    default:
      break; // prop-only shots
  }
  return out;
};

// ---------- 2D effects ----------
// Diagram labels ONLY (numbers): 360, 26, 190, 170. Never narration words.
// FX Y rule: design centre (dy 500) lands at mesh.y + scale*1.065.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'hook' && f >= 58) {
    out.push(FX('hook-fxGoldNum', (p) => T.fxGoldNum(p, "360"), [0, 1.9, -1], 0.55)); // FIX v3: y 2.3→1.9 — the label was clipped at the top edge
  }
  if (S.id === 'kashmir' && f >= 402) {
    out.push(FX('kashmir-fxGoldNum', (p) => T.fxGoldNum(p, "26"), [88, 1.9, -10], 0.5)); // FIX v2: was y 2.3 — sat on the top frame edge
  }
  if (S.id === 'india190' && f >= 1802) {
    out.push(FX('india190-fxGoldNum', (p) => T.fxGoldNum(p, "190"), [-49.5, 1.6, -1.0], 0.5));
  }
  if (S.id === 'pak170' && f >= 1895) {
    out.push(FX('pak170-fxGoldNum', (p) => T.fxGoldNum(p, "170"), [-49.0, 1.6, -1.0], 0.5));
  }
  return out;
};

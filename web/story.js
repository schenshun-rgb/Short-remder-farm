// #24 — "Why Does Time Feel Faster As You Get Older?"
// Narration DONE: voice.mp3 86.88s, 32/32 chunks, English (Chatterbox Brian clone, CPU).
// TOTAL = round(86.88*30) = 2606. Style: retro-anime (Higgsfield rotation #1, first use).
// Sets: PARK (0,0,0) painted summer | OFF3D (-45,0,0) 3D office | HOME3D (45,0,0) 3D home |
//       ROOF (-90,0,0) painted rooftop/tower | STREET (90,0,0) painted new city.
// Cast: generic figures ONLY — no real living person depicted (Paul Janet / William James
// are named in narration only, never drawn). 'kid' = 'you' outfit at 0.72 scale.
// Motion: charmotion §4.5a (speak + chained gestures, never-stops) + camera moves §4.5b.
// SCENE rule: hero props are 3D geometry in the world (pie, book, clock, album, tower,
// net, brain, ribbon, tape) — FX cards carry ONLY diagram labels (1/10, 1/50, 36%).
import { charActor, MOTION_ON } from './charmotion.js';
import { shotCam, idle, blinkAt, ramp, M } from './motion.js';

export const STYLE = 'retro-anime';
export const FPS = 30, TOTAL = 2606, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 66, light: 'golden', set: 'park',
    motion: {
              kid: [{ type: 'speak', at: 0.161, dur: 0.843, words: [[0.355, 0.861], [0.861, 1.029], [1.029, 1.367], [1.367, 1.704], [1.704, 2.21]] }, { type: 'look', at: 0.045, dur: 0.318, to: 0.6 }, { type: 'turn', at: 0.182, dur: 0.318, to: 0 }, { type: 'nod', at: 0.5, dur: 0.227, n: 2 }]
            },
    move: { type: 'push', amount: 0.05 }  },
  { id: 'wide', a: 67, b: 160, light: 'golden', set: 'park',
    motion: {
              kid: [{ type: 'speak', at: 0.247, dur: 0.757, words: [[0.765, 0.987], [0.987, 1.209], [1.209, 1.43], [1.652, 1.861], [1.861, 2.069], [2.069, 2.487], [2.487, 2.695], [2.695, 3.112]] }, { type: 'look', at: 0.065, dur: 0.258, to: -0.4 }, { type: 'wave', at: 0.323, dur: 0.258 }]
            },
    move: { type: 'pull', amount: 0.3 }  },
  { id: 'office-flash', a: 161, b: 226, light: 'officeday', set: 'off3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.258, dur: 0.748, words: [[0.558, 0.833], [1.173, 1.374], [1.374, 1.777], [1.777, 1.978], [1.978, 2.179]] }, { type: 'shake', at: 0.185, dur: 0.323 }, { type: 'look', at: 0.462, dur: 0.323, to: 0.4 }]
            } },
  { id: 'office-vanish', a: 227, b: 263, light: 'officeday', set: 'off3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.462, dur: 0.547, words: [[0.555, 1.211]] }, { type: 'shake', at: 0.167, dur: 0.417 }, { type: 'look', at: 0.5, dur: 0.333, to: 0 }]
            },
    move: { type: 'push', amount: 0.3 }  },
  { id: 'freeze', a: 264, b: 283, light: 'officeday', set: 'off3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.531, dur: 0.444, words: [[0.336, 0.617]] }, { type: 'look', at: 0.079, dur: 0.474, to: 0 }, { type: 'nod', at: 0.395, dur: 0.395, n: 1 }]
            },
    move: { type: 'zoom', dfov: -4 }  },
  { id: 'pie10', a: 284, b: 378, light: 'explain', set: 'off3d', set3d: true,
    move: { type: 'push', amount: 0.05 }  },
  { id: 'pie50', a: 379, b: 440, light: 'explain', set: 'off3d', set3d: true,
    move: { type: 'push', amount: 0.1 }  },
  { id: 'calendar', a: 441, b: 524, light: 'officeday', set: 'off3d', set3d: true,
    move: { type: 'push', amount: 0.05 }  },
  { id: 'oldbook', a: 525, b: 617, light: 'candle', set: 'home3d', set3d: true,
    move: { type: 'push', amount: 0.3 }  },
  { id: 'clock', a: 618, b: 673, light: 'nightblue', set: 'home3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.397, dur: 0.602, words: [[0.727, 0.948], [0.948, 1.168], [1.168, 1.389], [1.389, 1.609], [1.609, 1.83]] }, { type: 'look', at: 0.109, dur: 0.382, to: 0.5 }, { type: 'point', at: 0.327, dur: 0.545, arm: "R", look: 0.5 }]
            },
    move: { type: 'tilt', dy: 0.4 }  },
  { id: 'clock-b', a: 674, b: 728, light: 'nightblue', set: 'home3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.062, dur: 0.931, words: [[0.112, 0.351], [0.351, 0.83], [0.83, 1.308], [1.308, 1.547], [1.547, 1.787]] }, { type: 'look', at: 0.111, dur: 0.389, to: -0.5 }, { type: 'point', at: 0.333, dur: 0.556, arm: "L", look: -0.5 }]
            },
    move: { type: 'push', amount: 0.1 }  },
  { id: 'album', a: 729, b: 779, light: 'warm', set: 'home3d', set3d: true,
    move: { type: 'orbit', deg: 12 }  },
  { id: 'firsts', a: 780, b: 861, light: 'day', set: 'park',
    motion: {
              kid: [{ type: 'speak', at: 0.196, dur: 0.809, words: [[0.528, 0.708], [0.708, 0.888], [0.888, 1.068], [1.068, 1.248], [1.248, 1.428], [1.813, 2.413], [2.413, 2.563], [2.563, 2.713]] }, { type: 'wave', at: 0.074, dur: 0.296 }, { type: 'look', at: 0.222, dur: 0.259, to: 0.5 }]
            },
    move: { type: 'push', amount: 0.05 }  },
  { id: 'inserts', a: 862, b: 936, light: 'day', set: 'park',
    motion: {
              kid: [{ type: 'speak', at: 0.144, dur: 0.859, words: [[0.356, 0.641], [0.641, 0.927], [1.13, 1.462], [1.462, 1.793], [1.928, 2.201], [2.201, 2.474]] }, { type: 'look', at: 0.041, dur: 0.243, to: 0.5 }, { type: 'nod', at: 0.486, dur: 0.203, n: 2 }, { type: 'point', at: 0.35, dur: 0.27, arm: 'R', look: 0.5 }],
              civA: [{ type: 'look', at: 0.122, dur: 0.243, to: -0.5 }, { type: 'nod', at: 0.527, dur: 0.203, n: 1 }, { type: 'point', at: 0.35, dur: 0.27, arm: 'L', look: -0.5 }]
            }, // REV: handshake key (f26-46) — both kids extend their inner arms so the hands meet center-frame
    move: { type: 'keys', keys: [{ f: 0, pos: [-1.8, 0.9, 1.2], look: [-1.8, 0.5, -0.8], fov: 30 }, { f: 20, pos: [-1.8, 0.9, 1.2], look: [-1.8, 0.5, -0.8], fov: 30 }, { f: 26, pos: [-1.45, 1.1, 2.2], look: [-1.45, 0.9, -0.8], fov: 34 }, { f: 46, pos: [-1.45, 1.1, 2.2], look: [-1.45, 0.9, -0.8], fov: 34 }, { f: 52, pos: [4.5, 1.6, 2.0], look: [4.5, 1.5, -3.5], fov: 38 }, { f: 74, pos: [4.5, 1.6, 2.0], look: [4.5, 1.5, -3.5], fov: 38 }] }  },
  { id: 'routine', a: 937, b: 1020, light: 'homeday', set: 'home3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.132, dur: 0.87, words: [[0.365, 0.649], [0.649, 1.215], [1.34, 1.698], [1.698, 2.056], [2.056, 2.414], [2.414, 2.773]] }, { type: 'look', at: 0.072, dur: 0.253, to: 0.4 }, { type: 'nod', at: 0.434, dur: 0.217, n: 2 }]
            },
    move: { type: 'keys', keys: [{ f: 0, pos: [51, 1.5, 1.8], look: [51, 0.9, -1.5], fov: 32 }, { f: 24, pos: [51, 1.5, 1.8], look: [51, 0.9, -1.5], fov: 32 }, { f: 30, pos: [48.5, 1.5, 1.5], look: [54, 1.3, -2], fov: 34 }, { f: 54, pos: [48.5, 1.5, 1.5], look: [54, 1.3, -2], fov: 34 }, { f: 60, pos: [42, 2.1, -1.5], look: [40.5, 2.2, -5.86], fov: 32 }, { f: 83, pos: [42, 2.1, -1.5], look: [40.5, 2.2, -5.86], fov: 32 }] }  }, // REV: middle key = the same road/path through the side-window view (was a second angle of the same kitchen table)
  { id: 'filing', a: 1021, b: 1100, light: 'officeday', set: 'off3d', set3d: true,
    move: { type: 'push', amount: 0.3 }  },
  { id: 'empty-a', a: 1101, b: 1172, light: 'empty', set: 'home3d', set3d: true,
    move: { type: 'pull', amount: 0.5 }  },
  { id: 'empty-b', a: 1173, b: 1220, light: 'empty', set: 'home3d', set3d: true,
    move: { type: 'push', amount: 0.05 }  },
  { id: 'drop-a', a: 1221, b: 1267, light: 'dusk', set: 'roof',
    motion: {
              you: [{ type: 'speak', at: 0.305, dur: 0.698, words: [[0.467, 1.002], [1.002, 1.537]] }, { type: 'surprise', at: 0.065, dur: 0.522 }, { type: 'look', at: 0.391, dur: 0.326, to: 0 }]
            },
    move: { type: 'tilt', dy: 0.5 }  },
  { id: 'drop-b', a: 1268, b: 1313, light: 'dusk', set: 'roof',
    motion: {
              you: [{ type: 'speak', at: 0.128, dur: 0.894, words: [[0.192, 0.575], [0.575, 0.958], [0.958, 1.533]] }, { type: 'surprise', at: 0.033, dur: 0.467 }]
            },
    move: { type: 'keys', keys: [{ f: 0, pos: [-90, 7.0, 2.5], look: [-90, 11.3, -8], fov: 34 }, { f: 45, pos: [-90, 5.5, 3.0], look: [-90, 10.0, -8], fov: 34 }] }  }, // REV2: follow the re-timed fall — he stands on the platform until f1274, drops to y≈9.6 by f1313; camera tracks him down (was a 65-frame dive to the net while he was still on top)
  { id: 'drop-c', a: 1314, b: 1377, light: 'dusk', set: 'roof',
    motion: {
              you: [{ type: 'speak', at: 0.0, dur: 1.003, words: [[0.0, 0.383], [0.383, 0.766], [0.766, 1.149], [1.149, 1.341], [1.341, 1.916], [1.916, 2.107]] }, { type: 'surprise', at: 0.024, dur: 0.333 }, { type: 'look', at: 0.286, dur: 0.238, to: 0 }]
            },
    move: { type: 'keys', keys: [{ f: 0, pos: [-90, 5.0, 3.0], look: [-90, 9.5, -8], fov: 34 }, { f: 30, pos: [-90, 3.5, 3.0], look: [-90, 6.0, -8], fov: 34 }, { f: 63, pos: [-90, 2.5, 3.5], look: [-90, 1.8, -8], fov: 34 }] }  }, // REV2: follow-cam down the fall — y 9.5 → 5.2 → 1.3 net catch at f1377 (was a static net-level camera while he fell from y≈9.5, off-frame top)
  { id: 'pct36-a', a: 1378, b: 1434, light: 'nightblue', set: 'roof',
    motion: {
              you: [{ type: 'speak', at: 0.412, dur: 0.612, words: [[0.77, 0.961], [0.961, 1.151], [1.151, 1.342], [1.342, 1.913]] }, { type: 'surprise', at: 0.027, dur: 0.375 }]
            },
    move: { type: 'keys', keys: [{ f: 0, pos: [-90, 3.5, 2.5], look: [-90, 7.5, -8], fov: 34 }, { f: 56, pos: [-90, 3.5, 2.5], look: [-90, 6.0, -8], fov: 34 }] }  }, // REV: follow-cam — look tracks the falling volunteer so he stays centered (head was clipped)
  { id: 'pct36-b', a: 1435, b: 1487, light: 'nightblue', set: 'roof',
    motion: {
              you: [{ type: 'speak', at: 0.007, dur: 0.989, words: [[0.013, 0.394], [0.394, 0.775], [0.775, 0.965], [0.965, 1.155], [1.155, 1.536], [1.536, 1.727]] }, { type: 'look', at: 0.058, dur: 0.346, to: 0 }, { type: 'nod', at: 0.404, dur: 0.231, n: 1 }]
            },
    move: { type: 'keys', keys: [{ f: 0, pos: [-90, 3.5, 2.5], look: [-90, 6.0, -8], fov: 34 }, { f: 52, pos: [-90, 3.5, 2.5], look: [-90, 3.8, -8], fov: 34 }] }  }, // REV: follow-cam continues down with the fall
  { id: 'braindots-a', a: 1488, b: 1552, light: 'nightblue', set: 'roof',
    move: { type: 'push', amount: 0.05 }  },
  { id: 'braindots-b', a: 1553, b: 1649, light: 'nightblue', set: 'roof',
    move: { type: 'push', amount: 0.3 }  },
  { id: 'ageline-a', a: 1650, b: 1703, light: 'day', set: 'street',
    motion: {
              you: [{ type: 'speak', at: 0.361, dur: 0.649, words: [[0.637, 1.21], [1.21, 1.783]] }, { type: 'look', at: 0.113, dur: 0.396, to: 0.5 }, { type: 'nod', at: 0.566, dur: 0.283, n: 1 }]
            },
    move: { type: 'pan', dx: 0.3 }  }, // REV2: small pan — the 1.0 m pan pushed the '14' board out of frame by mid-shot
  { id: 'ageline-b', a: 1704, b: 1758, light: 'day', set: 'street',
    motion: {
              you: [{ type: 'speak', at: 0.152, dur: 0.846, words: [[0.273, 0.442], [0.442, 0.78], [0.78, 1.456], [1.456, 1.795]] }, { type: 'look', at: 0.111, dur: 0.389, to: 0.5 }, { type: 'nod', at: 0.556, dur: 0.278, n: 1 }]
            },
    move: { type: 'push', amount: 0.05 }  }, // REV2: static wide — a 1.0 m pan would slide the crowd + '499' board out of frame
  { id: 'ageline-c', a: 1759, b: 1817, light: 'day', set: 'street',
    motion: {
              you: [{ type: 'speak', at: 0.142, dur: 0.85, words: [[0.275, 0.64], [0.64, 1.005], [1.005, 1.188], [1.188, 1.918]] }, { type: 'look', at: 0.103, dur: 0.362, to: 0.5 }, { type: 'nod', at: 0.517, dur: 0.259, n: 1 }],
              kid: [{ type: 'look', at: 0.103, dur: 0.362, to: 0.5 }, { type: 'nod', at: 0.517, dur: 0.259, n: 1 }],
              elder: [{ type: 'look', at: 0.103, dur: 0.362, to: -0.5 }, { type: 'nod', at: 0.517, dur: 0.259, n: 1 }]
            },
    move: { type: 'push', amount: 0.05 }  }, // REV2: static wide — a 1.0 m pan pushed the '14' board out of frame by mid-shot
  { id: 'ageline-d', a: 1818, b: 1885, light: 'day', set: 'street',
    motion: {
              you: [{ type: 'speak', at: 0.121, dur: 0.886, words: [[0.27, 0.517], [0.517, 1.012], [1.012, 1.259], [1.259, 1.507], [1.507, 1.754], [1.754, 2.249]] }, { type: 'look', at: 0.09, dur: 0.313, to: 0.5 }, { type: 'nod', at: 0.448, dur: 0.224, n: 1 }]
            },
    move: { type: 'push', amount: 0.05 }  },
  { id: 'ribbon', a: 1886, b: 1972, light: 'day', set: 'street',
    move: { type: 'pan', dx: 0.8 }  },
  { id: 'days-hours', a: 1973, b: 2049, light: 'day', set: 'street',
    move: { type: 'push', amount: 0.05 }  },
  { id: 'tape', a: 2050, b: 2143, light: 'explain', set: 'off3d', set3d: true,
    move: { type: 'push', amount: 0.3 }  },
  { id: 'twist-a', a: 2144, b: 2224, light: 'warm', set: 'home3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.158, dur: 0.848, words: [[0.422, 0.673], [0.673, 0.925], [0.925, 1.176], [1.176, 1.427], [1.427, 1.678], [1.678, 2.181], [2.181, 2.432], [2.432, 2.683]] }, { type: 'lean', at: 0.075, dur: 0.263, amt: 0.15 }, { type: 'look', at: 0.263, dur: 0.225, to: 0 }]
            },
    move: { type: 'push', amount: 0.1 }  },
  { id: 'twist-b', a: 2225, b: 2266, light: 'warm', set: 'home3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.344, dur: 0.667, words: [[0.47, 0.653], [0.653, 0.835], [0.835, 1.017], [1.017, 1.382]] }, { type: 'lean', at: 0.073, dur: 0.366, amt: 0.2 }, { type: 'look', at: 0.293, dur: 0.293, to: 0 }]
            },
    move: [{ type: 'keys', keys: [
      { f: 0, pos: [42.0, 1.8, 2.8], look: [40.8, 2.1, -5.6], fov: 32 },   // beat 1: glowing calendar (HOLD)
      { f: 8, pos: [42.0, 1.8, 2.8], look: [40.8, 2.1, -5.6], fov: 32 },
      { f: 14, pos: [49.5, 1.7, 2.2], look: [51.2, 1.0, -1.4], fov: 32 },  // beat 2: glowing alarm + plate (HOLD)
      { f: 20, pos: [49.5, 1.7, 2.2], look: [51.2, 1.0, -1.4], fov: 32 },
      { f: 28, pos: [44.6, 1.6, 2.8], look: [44.6, 1.3, -1.2], fov: 30 },  // beat 3: him, push in
      { f: 41, pos: [44.6, 1.6, 2.4], look: [44.6, 1.3, -1.2], fov: 28 }] }]  }, // REV2: HOLD on each glowing object before panning (was panning immediately, so f2230 showed empty wall)
  { id: 'newcity-a', a: 2267, b: 2354, light: 'cityday', set: 'street',
    motion: {
              you: [{ type: 'speak', at: 0.178, dur: 0.825, words: [[0.516, 0.689], [0.689, 0.861], [0.861, 1.207], [1.469, 1.949], [1.949, 2.428], [2.428, 2.908]] }, { type: 'look', at: 0.069, dur: 0.241, to: 0.6 }, { type: 'point', at: 0.207, dur: 0.345, arm: "R", look: 0.6 }],
              civB: [{ type: 'look', at: 0.103, dur: 0.241, to: -0.5 }, { type: 'nod', at: 0.379, dur: 0.172, n: 1 }]
            },
    move: { type: 'orbit', deg: 12 }  },
  { id: 'newcity-b', a: 2355, b: 2396, light: 'cityday', set: 'street',
    motion: {
              you: [{ type: 'speak', at: 0.143, dur: 0.853, words: [[0.196, 0.326], [0.326, 0.455], [0.455, 0.714], [0.714, 0.973], [0.973, 1.103], [1.103, 1.232], [1.232, 1.362]] }, { type: 'look', at: 0.146, dur: 0.512, to: -0.5 }, { type: 'nod', at: 0.732, dur: 0.366, n: 2 }, { type: 'point', at: 0.3, dur: 0.4, arm: 'L', look: 0.5 }],
              civB: [{ type: 'look', at: 0.22, dur: 0.512, to: 0.5 }, { type: 'wave', at: 0.805, dur: 0.439 }]
            }, // REV: he points at the easel — painting is the new hobby, center-frame
    move: { type: 'push', amount: 0.1 }  },
  { id: 'tryit-a', a: 2397, b: 2431, light: 'warm', set: 'home3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.369, dur: 0.623, words: [[0.418, 0.653], [0.653, 0.889], [0.889, 1.124]] }, { type: 'look', at: 0.088, dur: 0.529, to: 0.5 }, { type: 'turn', at: 0.441, dur: 0.441, to: 0 }]
            },
    move: { type: 'push', amount: 0.05 }  },
  { id: 'tryit-b', a: 2432, b: 2497, light: 'warm', set: 'home3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.159, dur: 0.846, words: [[0.344, 0.606], [0.606, 0.868], [0.868, 1.392], [1.392, 1.654], [1.654, 1.916], [1.916, 2.178]] }, { type: 'laugh', at: 0.138, dur: 0.554 }, { type: 'look', at: 0.554, dur: 0.277, to: 0.5 }],
              civB: [{ type: 'laugh', at: 0.231, dur: 0.462 }, { type: 'nod', at: 0.646, dur: 0.231, n: 2 }]
            },
    move: { type: 'push', amount: 0.05 }  },
  { id: 'payoff', a: 2498, b: 2605, light: 'goldenpayoff', set: 'home3d', set3d: true,
    motion: {
              you: [{ type: 'speak', at: 0.135, dur: 0.743, words: [[0.483, 0.907], [0.907, 1.118], [1.118, 1.33], [1.33, 1.542], [1.764, 2.037], [2.037, 2.311], [2.311, 2.585], [2.585, 2.858], [2.858, 3.132]] }, { type: 'look', at: 0.056, dur: 0.196, to: 0 }, { type: 'point', at: 0.196, dur: 0.28, arm: "R", look: 0 }],
              civB: [{ type: 'look', at: 0.084, dur: 0.196, to: 0 }, { type: 'nod', at: 0.336, dur: 0.14, n: 2 }]
            },
    move: { type: 'push', amount: 0.3 }  }, // REV2: was 0.5 — the push narrowed the frame until 'you' and the phone slid out the left edge
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
// golden: hook/wide summer. day: park + street. officeday: cool office. explain: night-blue
// evidence. candle: warm dim book. nightblue: clock/brain/36%. warm: home. homeday: kitchen.
// empty: desaturated grey. dusk: rooftop tower. cityday: bright new city. goldenpayoff: payoff.
export const LIGHTS = {
  golden: { az: 140, el: 45, sky: "#ffd9a0", ground: "#8a7a5a", hemi: 1.3, sun: "#fff1dc", sunI: 2.8, fog: "#ffd9a0", fogNear: 50, fogFar: 400, skyTop: "#6a8ac8", skyHor: "#ffd9a0", sunDisc: "#fff8e0", sunSize: 0.01, sat: 1.05, contrast: 1.08, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.24, shadowExt: 16, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  day: { az: 140, el: 50, sky: "#a8c8e8", ground: "#6a6a5a", hemi: 1.2, sun: "#fff1dc", sunI: 2.6, fog: "#c8d8e8", fogNear: 50, fogFar: 500, skyTop: "#5a8ac8", skyHor: "#cfe0f0", sunDisc: "#fff8e0", sunSize: 0.008, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.22, shadowExt: 18, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  officeday: { az: 200, el: 40, sky: "#c8d0d8", ground: "#5a5a5a", hemi: 1.4, sun: "#e8f0ff", sunI: 2.2, fog: "#c8d0d8", fogNear: 40, fogFar: 200, skyTop: "#7a8ab8", skyHor: "#d8e0e8", sunDisc: "#fff8e0", sunSize: 0.006, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.22, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  explain: { az: 30, el: 35, sky: "#3a4a7a", ground: "#3a3a4a", hemi: 1.5, sun: "#cfe0ff", sunI: 2.0, fog: "#1e2838", fogNear: 40, fogFar: 200, skyTop: "#1a2440", skyHor: "#3a4a6a", sunDisc: "#dfe8ff", sunSize: 0.005, sat: 1.0, contrast: 1.08, warm: "#ffe0b0", cool: "#dfe8ff", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  candle: { az: 180, el: 25, sky: "#6a5a4a", ground: "#4a3a2a", hemi: 1.0, sun: "#ffb46c", sunI: 2.4, fog: "#2a2018", fogNear: 40, fogFar: 200, skyTop: "#2a2030", skyHor: "#6a4a30", sunDisc: "#ffb46c", sunSize: 0.012, sat: 1.0, contrast: 1.08, warm: "#ffd9a0", cool: "#ffe8d0", vig: 0.3, shadowExt: 12, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  nightblue: { az: 30, el: 32, sky: "#4a5a8a", ground: "#3a3a4a", hemi: 1.3, sun: "#9fb4ff", sunI: 1.6, fog: "#0e1424", fogNear: 50, fogFar: 400, skyTop: "#0e1428", skyHor: "#2a3a5a", sunDisc: "#dfe8ff", sunSize: 0.005, sat: 1.0, contrast: 1.06, warm: "#ffe0b0", cool: "#dfe8ff", vig: 0.28, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  warm: { az: 160, el: 40, sky: "#f0d8b0", ground: "#6a5a4a", hemi: 1.3, sun: "#ffe0b0", sunI: 2.6, fog: "#f0d8b0", fogNear: 40, fogFar: 200, skyTop: "#7a8ab8", skyHor: "#ffe0b0", sunDisc: "#fff0c8", sunSize: 0.008, sat: 1.05, contrast: 1.07, warm: "#ffe8c8", cool: "#dfe8ff", vig: 0.22, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  homeday: { az: 150, el: 45, sky: "#d8e0e8", ground: "#6a5a4a", hemi: 1.3, sun: "#fff1dc", sunI: 2.5, fog: "#d8e0e8", fogNear: 40, fogFar: 200, skyTop: "#6a8ab8", skyHor: "#e8f0f0", sunDisc: "#fff8e0", sunSize: 0.008, sat: 1.0, contrast: 1.07, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.22, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  empty: { az: 180, el: 35, sky: "#b8b8c0", ground: "#6a6a6a", hemi: 1.2, sun: "#e8e8e8", sunI: 1.8, fog: "#b8b8c0", fogNear: 40, fogFar: 200, skyTop: "#6a6a72", skyHor: "#b8b8c0", sunDisc: "#f0f0f0", sunSize: 0.006, sat: 0.75, contrast: 1.04, warm: "#e8e0d0", cool: "#d8dce8", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  dusk: { az: 250, el: 20, sky: "#8a6a8a", ground: "#4a3a3a", hemi: 1.4, sun: "#ff9a4c", sunI: 2.6, fog: "#3a2a3a", fogNear: 40, fogFar: 300, skyTop: "#2a1a3a", skyHor: "#ff9a4a", sunDisc: "#ffb46c", sunSize: 0.012, sat: 1.0, contrast: 1.07, warm: "#ffd9a0", cool: "#ffe8d0", vig: 0.26, shadowExt: 14, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  cityday: { az: 130, el: 48, sky: "#b8d8f0", ground: "#6a6a5a", hemi: 1.3, sun: "#fff1dc", sunI: 2.8, fog: "#c8d8e8", fogNear: 50, fogFar: 500, skyTop: "#5a8ac8", skyHor: "#ffe0b0", sunDisc: "#fff8e0", sunSize: 0.008, sat: 1.1, contrast: 1.08, warm: "#ffe8c0", cool: "#dfe8ff", vig: 0.2, shadowExt: 18, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
  goldenpayoff: { az: 140, el: 35, sky: "#ffd9a0", ground: "#8a7a5a", hemi: 1.35, sun: "#ffd9a0", sunI: 3.0, fog: "#ffe0b0", fogNear: 50, fogFar: 400, skyTop: "#6a7ab8", skyHor: "#ffcf8a", sunDisc: "#fff8e0", sunSize: 0.01, sat: 1.1, contrast: 1.09, warm: "#ffe8c0", cool: "#ffe8d0", vig: 0.24, shadowExt: 16, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
// Static base framing per shot; shotCam applies S.move on top.
// MS ~4.8 m @ fov 34 (hero ~60%), CU ~3.2-3.8 m @ fov 30, WS ~8.8-13 m @ fov 42-46.
// Two-person 9:16 shots need ~8 m at fov 34. Kid = 0.72 scale -> closer cameras.
const CAMS = {
  'hook': { pos: [0.3, 1.05, 4.3], look: [0.3, 0.85, 0.5], fov: 30 },
  'wide': { pos: [-0.7, 2.3, 9.8], look: [-0.5, 1.2, -2], fov: 38 }, // REV: bike fully in frame (was clipped at left edge)
  'office-flash': { pos: [-44.7, 1.6, 5.0], look: [-44.7, 1.4, 0.5], fov: 34 },
  'office-vanish': { pos: [-44.7, 1.6, 3.4], look: [-44.7, 1.5, 0.5], fov: 32 }, // REV2: pulled back + wider so the burst pages (z −1…0) stay in frame instead of one giant blurred page 0.5 m from the lens
  'freeze': { pos: [-44.7, 1.6, 3.4], look: [-44.7, 1.5, 0.5], fov: 30 },
  'pie10': { pos: [-49.5, 4.0, 2.0], look: [-49.5, 0.7, -1.0], fov: 38 },
  'pie50': { pos: [-49.5, 4.0, 2.0], look: [-49.5, 0.7, -1.0], fov: 38 },
  'calendar': { pos: [-47.2, 2.2, -0.8], look: [-47.2, 2.2, -5.86], fov: 30 },
  'oldbook': { pos: [43.8, 1.3, -0.2], look: [43.8, 0.5, -2.4], fov: 30 },
  'clock': { pos: [48.5, 1.7, 1.2], look: [48.5, 1.9, -5.5], fov: 34 },
  'clock-b': { pos: [41.5, 1.7, 0.2], look: [41, 2.0, -5.0], fov: 32 },
  'album': { pos: [43.8, 1.2, -0.4], look: [43.8, 0.5, -2.4], fov: 30 },
  'firsts': { pos: [-0.2, 1.5, 7.0], look: [-0.3, 1.0, -0.3], fov: 38 }, // REV2: pulled back so bike + ball + kite all fit around the kid
  'inserts': { pos: [-1.8, 0.9, 1.2], look: [-1.8, 0.5, -0.8], fov: 30 },
  'routine': { pos: [51, 1.5, 1.8], look: [51, 0.9, -1.5], fov: 32 },
  'filing': { pos: [-52.7, 1.6, -2.2], look: [-52.7, 1.0, -5.55], fov: 34 },
  'empty-a': { pos: [42.5, 1.9, 1.5], look: [40.5, 2.1, -5.86], fov: 36 },
  'empty-b': { pos: [40.5, 2.2, -0.8], look: [40.5, 2.2, -5.86], fov: 30 },
  'drop-a': { pos: [-90, 6.0, 2.5], look: [-90, 11.0, -8], fov: 32 }, // REV2: closer + tighter — volunteer ~1/3 frame height at the platform (was ~20%, lost in the tower)
  'drop-b': { pos: [-90, 7.0, 2.5], look: [-90, 11.3, -8], fov: 34 }, // REV2: keys override; base kept in sync with the first key
  'drop-c': { pos: [-90, 5.0, 3.0], look: [-90, 9.5, -8], fov: 34 }, // REV2: keys override; base kept in sync with the first key
  'pct36-a': { pos: [-90, 3.5, 2.5], look: [-90, 4.5, -8], fov: 34 },
  'pct36-b': { pos: [-90, 3.5, 2.5], look: [-90, 4.5, -8], fov: 34 },
  'braindots-a': { pos: [-85.5, 2.2, 0.5], look: [-85.5, 1.4, -4], fov: 36 },
  'braindots-b': { pos: [-85.5, 2.2, 0.5], look: [-85.5, 1.4, -4], fov: 34 },
  'ageline-a': { pos: [83.6, 1.9, 7.5], look: [84.5, 1.1, -1.2], fov: 38 }, // REV2: pulled back + fov 38 so the '14' board (83.0..84.0) and 'you' (86.0) both fit the 9:16 frame
  'ageline-b': { pos: [90, 4.0, 7.0], look: [90, 0.5, -3.5], fov: 54 }, // REV2: WIDE — full 32-figure crowd + '499' board + you presenting (was a 1 m-pan close-up showing ~10 figures, no number); REV2b: camera raised + looking down so the 4 rows step up visibly (was near-level, rows collapsed into one); REV2c: raised further (y 4.0, look 0.5) + fov 54 so all 8 columns fit and the 4 row bands separate
  'ageline-c': { pos: [92, 1.7, 7.0], look: [92.5, 1.0, -1.5], fov: 46 }, // REV2: pulled back + wide — kid → you → elder + '14' / '94' mini-boards all in frame (was a 1 m pan, both boards out of frame)
  'ageline-d': { pos: [95, 1.9, 6.0], look: [95.2, 1.1, -1], fov: 38 }, // REV: 94 end — you + clipboard + elder + '94' board all in frame
  'ribbon': { pos: [90, 1.6, 7.5], look: [90, 1.0, -2], fov: 36 }, // REV: compact 3.6 m timeline fills the frame (was a thin line in a wide street shot)
  'days-hours': { pos: [90.6, 1.15, 0.3], look: [90.9, 1.0, -2], fov: 30 }, // REV: close-up on the ribbon's tiny day/hour ticks next to the long gold segment
  'tape': { pos: [-49.5, 1.6, 1.8], look: [-49.5, 0.9, -1.0], fov: 32 },
  'twist-a': { pos: [44.6, 1.6, 2.6], look: [44.6, 1.3, -1.2], fov: 32 },
  'twist-b': { pos: [44.6, 1.6, 2.2], look: [44.6, 1.4, -1.2], fov: 30 },
  'newcity-a': { pos: [90, 2.2, 7], look: [90, 1.5, -3], fov: 40 },
  'newcity-b': { pos: [90, 1.6, 4.5], look: [90, 1.3, -1], fov: 32 },
  'tryit-a': { pos: [45, 1.7, 5.0], look: [44.8, 1.2, -0.8], fov: 36 }, // REV: adult fully in frame (was clipped at the left edge)
  'tryit-b': { pos: [45, 1.6, 4.0], look: [45, 1.3, -1], fov: 34 },
  'payoff': { pos: [44.5, 1.7, 3.6], look: [44.6, 1.35, -4.2], fov: 36 }, // REV2: pulled back so 'you' + phone + week strip all fit (was half out of frame left)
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
  const SH = { park: [0, 1.5, 0], off3d: [-45, 1.5, 0], home3d: [45, 1.5, 0], roof: [-90, 1.5, 0], street: [90, 1.5, 0] };
  c.shadowAt = SH[S.set];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const WS = ['wide', 'empty-a', 'newcity-a', 'drop-a', 'drop-b', 'ageline-a', 'ageline-b', 'ageline-c', 'ribbon', 'clock-b'];
  const cinf = WS.includes(S.id) ? 0 : 11;
  return { focus: dist(C.pos, C.look), cinf };
};

// ---------- world state ----------
const DROP_START = 1274, DROP_END = 1377; // REV2: fall starts on "scientists" (f1274), word "dropped" f1285, catch at the net f1377 — was 1221 (2.1 s early, "In 2007")
const DOTS_A = 1488, DOTS_B = 1649;
const EMPTY_A = 1101, EMPTY_B = 1220;
const PCT_A = 1378, PCT_B = 1487;
const TRY_A = 2397, TRY_B = 2497;
export const worldAt = (f) => {
  const S = shotAt(f);
  const sm = (t) => M.smooth(t);
  return {
    id: S.id, set: S.set, set3d: !!S.set3d, helmet: null,
    calK: S.id === 'calendar' ? sm(ramp(f, S.a, S.b)) : 0,
    emptyK: (S.id === 'empty-a' || S.id === 'empty-b') ? sm(ramp(f, EMPTY_A, EMPTY_B)) : 0,
    // REV2: free-fall curve (t^2, accelerating) — not smootherstep, which parked
    // him mid-air on the tower's intermediate platforms ("standing on ledges").
    // At "dropped" (f1285) he has just left the platform; by "thirty-one" (f1314)
    // he is clearly falling; the net catches him on "net." (f1371–1377).
    dropK: (S.id === 'drop-a' || S.id === 'drop-b' || S.id === 'drop-c') ? Math.pow(ramp(f, DROP_START, DROP_END), 2) : 0,
    pctK: (S.id === 'pct36-a' || S.id === 'pct36-b') ? sm(ramp(f, PCT_A, PCT_B)) : 0,
    dotsK: (S.id === 'braindots-a' || S.id === 'braindots-b') ? sm(ramp(f, DOTS_A, DOTS_B)) : 0,
    ribbonK: S.id === 'ribbon' ? sm(ramp(f, S.a, S.b)) : (S.id === 'days-hours' ? 1 : 0),
    tapeK: S.id === 'tape' ? sm(ramp(f, S.a, S.b)) : 0,
    twistK: S.id === 'twist-b' ? sm(ramp(f, S.a, S.b)) : 0,
    flashK: S.id === 'office-flash' ? sm(ramp(f, S.a, S.b)) : 0, // REV: calendar pages tear off one by one
    vanishK: S.id === 'office-vanish' ? sm(ramp(f, S.a, S.b)) : 0, // REV: pages burst across the frame
    dotsKb: S.id === 'braindots-b' ? sm(ramp(f, S.a, S.b)) : 0, // REV: dots pop in FAST inside braindots-b (dotsK spans both a+b, too slow)
    paintK: (S.id === 'tryit-a' || S.id === 'tryit-b') ? sm(ramp(f, TRY_A, TRY_B)) : 0,
    stretchK: S.id === 'payoff' ? sm(ramp(f, S.a, S.b)) : 0,
    clockK: S.id === 'routine' ? ramp(f, S.a, S.b) : 0,
    albumK: S.id === 'album' ? sm(ramp(f, S.a, S.b)) : 0,
    fileK: S.id === 'filing' ? sm(ramp(f, S.a, S.b)) : 0,
  };
};

// ---------- actors ----------
// Generic figures only — NO real named people as characters (narration names real people as facts).
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
export const actorsAt = (f, T) => {
  const S = shotAt(f), fs = f - S.a, len = S.b - S.a + 1, out = [];
  const W = worldAt(f);
  const m = S.motion || {};
  const tint = S.light === 'nightblue' || S.light === 'explain' ? '#c8d4ff' : S.light === 'dusk' ? '#ffd9a8' : S.light === 'candle' ? '#ffdcb0' : '#ffffff';
  const A = (who, base, pos, track, extra = {}) => {
    if (MOTION_ON) out.push(charActor(T, who, { ...base, blink: blinkAt(f, base.seed) }, pos, track, fs, len, f, { tint, ...extra }));
    else out.push(R(T, who, { ...base, blink: blinkAt(f, base.seed), ...idle(f, base.seed) }, pos, { tint, ...extra }));
  };
  switch (S.id) {
    case 'hook':
      A('kid', { seed: 7, expr: 'neutral', facing: 1 }, [0.3, 0, 0.5], m.kid, { s: 0.72 });
      break;
    case 'wide':
      A('kid', { seed: 7, expr: 'neutral', facing: 1 }, [0.3, 0, 0.5], m.kid, { s: 0.72 });
      break;
    case 'office-flash':
      A('you', { seed: 3, expr: 'nervous', facing: 1 }, [-44.7, 0, 0.5], m.you);
      break;
    case 'office-vanish':
      A('you', { seed: 3, expr: 'nervous', facing: 1 }, [-44.7, 0, 0.5], m.you);
      break;
    case 'freeze':
      A('you', { seed: 3, expr: 'shock', facing: 1 }, [-44.7, 0, 0.5], m.you);
      break;
    case 'clock':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [48.5, 0, -3.5], m.you);
      break;
    case 'clock-b':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [41.5, 0, -3.5], m.you);
      break;
    case 'firsts':
      A('kid', { seed: 7, expr: 'neutral', facing: 1 }, [0.3, 0, 0.5], m.kid, { s: 0.72 });
      break;
    case 'inserts':
      A('kid', { seed: 7, expr: 'neutral', facing: 1 }, [-1.8, 0, -0.8], m.kid, { s: 0.72 });
      A('civA', { seed: 9, expr: 'neutral', facing: 1 }, [-1.1, 0, -0.8], m.civA, { s: 0.72 });
      break;
    case 'routine':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [50.2, 0, -0.6], m.you);
      break;
    case 'drop-a':
      A('you', { seed: 3, expr: 'shock', facing: 1 }, [-90, 11, -8], m.you);
      break;
    case 'drop-b':
      A('you', { seed: 3, expr: 'shock', facing: 1 }, [-90, 11 - W.dropK * 10.35, -8], m.you);
      break;
    case 'drop-c':
      A('you', { seed: 3, expr: 'shock', facing: 1 }, [-90, 11 - W.dropK * 10.35, -8], m.you);
      break;
    case 'pct36-a':
      A('you', { seed: 3, expr: 'shock', facing: 1 }, [-90, 8 - W.pctK * 5, -8], m.you);
      break;
    case 'pct36-b':
      A('you', { seed: 3, expr: 'shock', facing: 1 }, [-90, 8 - W.pctK * 5, -8], m.you);
      break;
    case 'ageline-a':
      A('kid', { seed: 7, expr: 'neutral', facing: 1 }, [84.8, 0, -1], m.kid, { s: 0.72 }); // REV: kid at the 14 end
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [86.0, 0, -1], m.you);
      break;
    case 'ageline-b':
      // REV2: crowd-only wide shot — 'you' presents the 499 board; the three
      // full-size foreground figures are gone (one of them read as a giant
      // looming among the tiny crowd figures)
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [88.3, 0, -1.5], m.you);
      break;
    case 'ageline-c':
      // REV2: age progression on the line — kid (14) → you → elder (94),
      // flanked by the '14' / '94' mini-boards behind them
      A('kid', { seed: 7, expr: 'neutral', facing: 1 }, [91.3, 0, -1], m.kid, { s: 0.72 });
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [92.5, 0, -1], m.you);
      A('elder', { seed: 21, expr: 'neutral', facing: 1 }, [93.7, 0, -1], m.elder);
      break;
    case 'ageline-d':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [94.2, 0, -1], m.you);
      A('elder', { seed: 21, expr: 'neutral', facing: 1 }, [95.5, 0, -1], m.elder); // REV: elder at the 94 end
      break;
    case 'twist-a':
      A('youOld', { seed: 3, expr: 'stern', facing: 1 }, [44.6, 0, -1.2], m.you); // REV: grey hair — "not your age" reads on him, routine objects around
      break;
    case 'twist-b':
      A('you', { seed: 3, expr: 'shock', facing: 1 }, [44.6, 0, -1.2], m.you);
      break;
    case 'newcity-a':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [89.2, 0, 0.5], m.you);
      A('civB', { seed: 5, expr: 'neutral', facing: 1 }, [90.8, 0, 0.5], m.civB);
      break;
    case 'newcity-b':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [89.4, 0, -0.9], m.you); // REV: beside the street easel — painting is the hobby
      A('civB', { seed: 5, expr: 'neutral', facing: 1 }, [90.8, 0, 0.5], m.civB);
      break;
    case 'tryit-a':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [44.5, 0, -0.2], m.you);
      break;
    case 'tryit-b':
      A('you', { seed: 3, expr: 'laugh', facing: 1 }, [44.5, 0, -0.2], m.you);
      A('civB', { seed: 5, expr: 'laugh', facing: 1 }, [45.7, 0, -0.2], m.civB);
      break;
    case 'payoff':
      A('you', { seed: 3, expr: 'neutral', facing: 1 }, [43.8, 0, -3.6], m.you);
      A('civB', { seed: 5, expr: 'neutral', facing: 1 }, [45.2, 0, -3.6], m.civB);
      break;
    default:
      break; // prop-only shots
  }
  return out;
};

// ---------- 2D effects ----------
// Diagram labels ONLY (numbers): 1/10, 1/50, 36%. Never narration words.
// FX Y rule: design centre (dy 500) lands at mesh.y + scale*1.065.
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'pie10') {
    out.push(FX('pie10-fxFrac', (p) => T.fxFrac(p, "1/10"), [-48.9, 0.97, -1.6], 0.5));
  }
  if (S.id === 'pie50') {
    out.push(FX('pie50-fxFrac', (p) => T.fxFrac(p, "1/50"), [-48.9, 0.97, -1.6], 0.5));
  }
  if (S.id === 'pct36-b') {
    out.push(FX('pct36-b-fxGoldNum', (p) => T.fxGoldNum(p, "36%"), [-90.9, 3.86, -6], 0.6));
  }
  return out;
};

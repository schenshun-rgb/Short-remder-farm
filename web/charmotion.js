// charmotion.js — CHARACTER MOTION layer (LANDED 2026-11-30, trial skill-upgrade-charmotion).
// Declared per character, per shot, in story.js — same declarative style as
// the camera `move` field:
//   motion: { civA: [ {type:'look', at:0.05, dur:0.25, to:0.6},
//                      {type:'point', at:0.35, dur:0.4, arm:'R'} ],
//             civB: [ {type:'nod', at:0.8, dur:0.2, n:2} ] }
// `at`/`dur` are fractions of the shot (0..1). Gestures resolve per frame
// into romanFront opts (DRAWN — canvas redraws when the quantized opts
// change) + mesh deltas (FREE — no redraw: y bob, roll sway, z lean, scale).
//
// Design rules (measured against the rig):
// - Idle life is MESH ONLY (y bob +/-1.2 cm, roll +/-1.1 deg, yaw +/-0.02 rad).
//   The old drawn idle() (bob 0.006, tilt 1.2 deg) is ~2 screen px —
//   invisible. Mesh idle costs nothing and never pops at shot cuts
//   because it runs on the absolute frame.
// - Pose changes are pose-to-pose with anticipation (cartoon snap): the arm
//   switches in one frame, but the 6-8 frames before it the body leans
//   back and the gaze moves to the target, so the snap reads as a decision,
//   not a glitch. Continuous params (lift, wv, headTilt, look) ease.
// - Every drawn value is q()-quantized so the card redraws only when the
//   pose VISIBLY changes (see SKILL.md §4.4 key rule).
// - Unknown gesture types are ignored (never crash). A shot with no motion
//   behaves exactly like today.
import { M, q, clamp, lerp } from './motion.js';

/** Static mode: URL hash #static renders today's behaviour (fixed pose per
 *  shot + old drawn idle + blink) so the same story.js gives a clean A/B. */
export const MOTION_ON = (typeof location !== 'undefined' && location.hash !== '#static');

// Envelope: 0 outside the window, smooth in/out. u = 0..1 inside the gesture.
const env = (u, fi = 0.25, fo = 0.25) => {
  if (u < 0 || u > 1) return 0;
  const a = u < fi ? M.smooth(u / fi) : 1;
  const b = u > 1 - fo ? M.smooth((1 - u) / fo) : 1;
  return Math.min(a, b);
};

// One gesture -> partial { o (drawn opts), m (mesh deltas) }.
// fs = frame inside the shot, len = shot length in frames, base = base arm pose.
function gesture(g, fs, len, f, seed, base) {
  const u = (fs / len - (g.at ?? 0)) / (g.dur ?? 0.3);
  const o = {}, m = { dy: 0, roll: 0, dz: 0, s: 0, yaw: 0 };
  const e = env(u, g.fi ?? 0.25, g.fo ?? 0.25);
  switch (g.type) {
    case 'look': { // gaze slides from `from` (default: current) to `to`, then STAYS
      if (u < 0) break;
      o.look = u >= 1 ? (g.to ?? 0) : lerp(g.from ?? 0, g.to ?? 0, M.smooth(clamp(u)));
      break;
    }
    case 'nod': { // head dips n times (headTilt negative = bowed, cf. gaza story)
      if (!e) break;
      o.headTilt = -7 * Math.pow(Math.sin(Math.PI * (g.n ?? 2) * u), 2) * e;
      break;
    }
    case 'shake': { // head shakes side to side (2 cycles)
      if (!e) break;
      o.headTilt = 5 * Math.sin(Math.PI * 2 * 2 * u) * e;
      break;
    }
    case 'tilt': { // hold the head at `deg` degrees (negative = look up / bow back)
      if (!e) break;
      o.headTilt = (g.deg ?? 0) * e;
      break;
    }
    case 'point': { // snap to a point pose after a short anticipation lean-back
      const arm = g.arm || 'R';
      const snapAt = 0.25; // first quarter of the window = anticipation
      if (u < 0 || u > 1) break;
      if (u < snapAt) { // anticipation: lean back, gaze to the target
        m.roll -= 1.5 * M.smooth(u / snapAt);
        o.look = g.look ?? 0.6;
      } else { // snap + hold: arm out, head emphasis
        o[arm] = 'point';
        o.look = g.look ?? 0.6;
        o.headTilt = 2 * env((u - snapAt) / (1 - snapAt), 0.15, 0.4);
      }
      break;
    }
    case 'reach': { // SMOOTH arm raise toward a target (uses the continuous `lift`)
      if (!e) break;
      o[g.arm || 'R'] = 'reach';
      // lift follows the envelope so the arm lowers smoothly instead of
      // snapping back to hang when the window ends
      o.lift = M.smooth(clamp(u)) * e;
      o.headTilt = -5 * M.smooth(clamp(u)) * e; // looks up along the arm
      o.look = 0;
      break;
    }
    case 'shrug': { // both arms up-out, head dips between the shoulders
      if (!e) break;
      o.L = 'shrug'; o.R = 'shrug';
      o.headTilt = 4 * e;
      break;
    }
    case 'wave': { // hand waves (continuous wv phase, 2 waves per window)
      if (!e) break;
      o[g.arm || 'R'] = 'wave';
      o.wv = u * Math.PI * 2 * 2;
      break;
    }
    case 'surprise': { // arms up + shock face + scale pop, then settle
      if (!e) break;
      o.L = 'up'; o.R = 'up'; o.expr = 'shock';
      o.headTilt = -5 * e;
      m.s += 0.04 * M.back(Math.min(1, u * 3));
      m.dz += 0.12 * e; // lean back, away from the camera
      break;
    }
    case 'lean': { // lean in toward the camera / the other character
      if (!e) break;
      m.dz -= (g.amt ?? 0.22) * e;
      m.s += 0.02 * e;
      o.tilt = 3 * e;
      break;
    }
    case 'laugh': { // alternating tilt + bob, 3 cycles (SKILL.md §4.5 laugh pattern)
      if (!e) break;
      o.expr = 'laugh';
      o.tilt = 3.5 * Math.sin(Math.PI * 2 * 3 * u) * e;
      o.bob = 0.02 * Math.abs(Math.sin(Math.PI * 2 * 3 * u)) * e;
      break;
    }
    default: break; // unknown gesture: ignored, never crashes
  }
  return { o, m };
}

/** Resolve a character's motion track at frame-in-shot fs.
 *  Returns { opts, mesh } — opts merge over the base pose, mesh adds to the
 *  base position. `f` = absolute frame (drives the continuous mesh idle). */
export function resolveMotion(track, fs, len, f, seed) {
  const o = {}, m = { dy: 0, roll: 0, dz: 0, s: 1, yaw: 0 };
  // --- always-on idle: mesh only, absolute frame so it never pops at cuts ---
  m.dy += 0.012 * Math.sin((f / 72 + seed * 0.7) * Math.PI * 2);
  m.roll += 1.1 * Math.sin((f / 96 + seed * 1.3) * Math.PI * 2);
  m.yaw += 0.02 * Math.sin((f / 120 + seed) * Math.PI * 2);
  for (const g of track || []) {
    const r = gesture(g, fs, len, f, seed);
    Object.assign(o, r.o);
    m.dy += r.m.dy; m.roll += r.m.roll; m.dz += r.m.dz; m.s += r.m.s; m.yaw += r.m.yaw;
  }
  // --- quantize: redraws only on visible change ---
  // NOTE: the kit's q(x, n) rounds to n DECIMAL PLACES (not a step size):
  // headTilt/tilt to whole degrees, look to 0.1, bob/dy/dz/s/yaw to 0.001,
  // wv/lift to 0.01, roll to 0.1 deg.
  if (o.headTilt !== undefined) o.headTilt = q(o.headTilt, 0);
  if (o.tilt !== undefined) o.tilt = q(o.tilt, 0);
  if (o.look !== undefined) o.look = q(o.look, 1);
  if (o.bob !== undefined) o.bob = q(o.bob, 3);
  if (o.wv !== undefined) o.wv = q(o.wv, 2);
  if (o.lift !== undefined) o.lift = q(o.lift, 2);
  m.dy = q(m.dy, 3); m.roll = q(m.roll, 1); m.dz = q(m.dz, 3);
  m.s = q(m.s, 3); m.yaw = q(m.yaw, 3);
  return { opts: o, mesh: m };
}

/** Build one actor entry (same shape as the kit's R() helper) with motion
 *  applied. base = romanFront base opts (expr, facing, seed, rest arms);
 *  track = this character's motion track for the shot (or null). */
export function charActor(T, who, base, pos, track, fs, len, f, extra = {}) {
  const seed = base.seed ?? 3;
  if (!MOTION_ON) return { key: who + JSON.stringify(base), draw: (p) => T.romanFront(p, who, base), x: pos[0], y: pos[1], z: pos[2], ...extra };
  const { opts, mesh } = resolveMotion(track, fs, len, f, seed);
  const merged = { ...base, blink: base.blink ?? 0, ...opts };
  return {
    key: who + JSON.stringify(merged),
    draw: (p) => T.romanFront(p, who, merged),
    ...extra,
    x: pos[0], y: pos[1] + mesh.dy, z: pos[2] + mesh.dz,
    // mesh roll is in DEGREES in the track, rotation.z wants RADIANS
    s: (extra.s || 1) * mesh.s, roll: (extra.roll || 0) + mesh.roll * Math.PI / 180, yaw: (extra.yaw || 0) + mesh.yaw,
  };
}

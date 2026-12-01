// Motion helpers: smooth, continuous, "animated" movement for cameras and cards.
// Import in story.js:  import { M } from './motion.js';
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const M = {
  smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },           // smootherstep (glides)
  easeOut: (t) => 1 - Math.pow(1 - clamp(t), 3),                                          // fast start, soft land (reference "burst" moves)
  easeIn: (t) => Math.pow(clamp(t), 3),
  back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },        // overshoot then settle (pops, arrivals)
  anticip: (t, s = 0.12) => { t = clamp(t); return t < 0.25 ? -s * Math.sin(t / 0.25 * Math.PI) : M.back((t - 0.25) / 0.75); }, // wind-up then go
  spring: (t, freq = 3, damp = 5) => { t = Math.max(0, t); return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); },  // settle wobble (t in s)
};
/** Centripetal Catmull-Rom through 3D points; u in [0,1] over the whole path (constant-ish speed). */
export const spline = (pts, u) => {
  const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
};
/** Camera from keys {f,pos,look,fov,roll,ease?}. 3+ keys inside one glide use a spline (no corners).
 *  Every hold creeps (push-in) so nothing ever freezes; add kicks for impacts. */
export const camFromKeys = (K, f, { creep = 0.0012, kicks = [] } = {}) => {
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1];
    const ease = M[b.ease || 'smooth'], t = ease((f - a.f) / (b.f - a.f));
    if (b.path) { // optional via-points for curved moves: b.path = [[x,y,z], ...]
      const pts = [a.pos, ...b.path, b.pos]; c = { pos: spline(pts, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    } else c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  c.fov *= 1 - creep * Math.max(0, f - K[0].f) * 0.15; // gentle push-in during holds
  for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  return c;
};
/** Idle life for a card: breathing bob + small sway, deterministic per seed. Use on EVERY on-screen character. */
export const idle = (f, seed = 1) => ({
  bob: 0.006 * Math.sin((f + seed * 11) * 0.11),
  tilt: 1.2 * Math.sin((f + seed * 7) * 0.05),
  headTilt: 1.5 * Math.sin((f + seed * 5) * 0.037 + 1),
});
/** Blink: 4-frame lid every 0.5-2.3 s. */
export const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
/** Walk: phase for step cycles + planted travel. speed m/s, stride m. */
export const walk = (f, f0, speed = 1.1, stride = 0.8) => { const t = Math.max(0, f - f0) / 30; return { dist: t * speed, phase: (t * speed / (2 * stride)) % 1 }; };
/** Round values used in card keys so canvas redraws happen only when the pose visibly changes. */
export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

/** ---- RicksClips framing (measured 2026-11-28, see RICKSCLIPS_GAP_ANALYSIS.md) ----
 *  Hero fill targets (% of frame height): MS 55-65, CU face 80+, WS establishing 20-30.
 *  frameFor(charH, frac, fov): camera distance (m) that makes a character of
 *  DRAWN height charH (m) fill `frac` of the frame height at vertical fov `fov` (deg).
 *  NOTE: the card is 2.25 m tall but the drawing occupies ~78% of it, so an adult's
 *  drawn height is ~1.75 m — pass 1.75, not 2.25.
 *  Example: frameFor(1.75, 0.60, 34) = 4.8 m for a medium shot;
 *  frameFor(1.75, 0.85, 30) = 3.8 m for a close-up.
 *  Old videos shot at 6-9.5 m (hero ~35-40%); the refs sit at ~4.4-5.2 m for a
 *  medium (hero ~55%). Always aim the look point at chest height (~1.3 m) so
 *  the head lands in the upper third. */
export const frameFor = (charH, frac, fov) => (charH / frac) / (2 * Math.tan(fov * Math.PI / 360));
export const SHOT_SCALE = {
  CU: { frac: 0.85, fov: 30 },   // close-up: face fills the frame, hard edge-crop is fine
  MS: { frac: 0.60, fov: 34 },   // medium: the default dialogue shot, hero 55-65%
  WS: { frac: 0.25, fov: 42 },   // wide: establishing only, hero small on purpose
};

/** ---- Per-shot camera moves (LANDED 2026-12-01, trial skill-upgrade-cameramotion) ----
 * A shot declares `move` and story.js resolves it with shotCam(S, f, base).
 * base: {pos:[x,y,z], look:[x,y,z], fov, roll?} — the shot's framing.
 * move: one object, or an array applied in order. Every move eases over the
 * whole shot (u = (f - S.a)/(S.b - S.a), smootherstep by default, or the
 * named ease in `ease`). Moves are deliberately SMALL: the hero must stay
 * framed for the whole shot. Rule of thumb: push/pull <= 1.2 m, pan <= 1.5 m,
 * orbit <= 18 deg, zoom <= 6 deg, tilt <= 0.8 m.
 * Two-person shots: pan <= 1.0 m (1.4 m pushed a character out of frame
 * in the trial).
 *   {type:'push',  amount}  dolly toward the look point, metres (default 0.6)
 *   {type:'pull',  amount}  dolly away from the look point (default 0.6)
 *   {type:'pan',   dx}      camera AND look shift sideways, metres (default 0.8)
 *   {type:'tilt',  dy}      look point rises (+) / falls (-), metres (default 0.5)
 *   {type:'zoom',  dfov}    fov change, degrees, negative = zoom in (default -4)
 *   {type:'orbit', deg}     arc around the look point, degrees (default 12)
 *   {type:'keys',  keys}    full keyframes via camFromKeys; keys use
 *                            shot-relative frames {f:0..len, pos, look, fov}
 * DRIFT preset (FLOWMOTION TRIAL 2026-12-01, SKILL.md §4.5b): dialogue shots
 * use push 0.05-0.10 m (or zoom -0.5 deg) — the Flow clip drifts only +1.1 %
 * over 8 s; our 0.6 m default is ~13x stronger. Keep 0.3-0.6 m for payoffs.
 * A shot with no `move` returns base unchanged — existing behaviour.
 * NOTE: push/pull/pan/orbit move the camera in WORLD space around the shot's
 * look point; they do not need the character to move. For a push-in on a
 * close-up, prefer a smaller amount (0.3-0.5 m) so the face never clips. */
const _sub3 = (a, b) => a.map((v, i) => v - b[i]);
const _add3 = (a, b) => a.map((v, i) => v + b[i]);
const _scale3 = (a, s) => a.map((v) => v * s);
const _len3 = (a) => Math.hypot(a[0], a[1], a[2]);
const _norm3 = (a) => { const l = _len3(a) || 1; return a.map((v) => v / l); };
const _cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const camMove = (base, move, u) => {
  const c = { pos: [...base.pos], look: [...base.look], fov: base.fov, roll: base.roll || 0 };
  const moves = Array.isArray(move) ? move : [move];
  for (const m of moves) {
    const e = M[m.ease || 'smooth'](u);
    const dir = _norm3(_sub3(c.look, c.pos));       // camera -> look
    const right = _norm3(_cross3(dir, [0, 1, 0])); // camera-right
    switch (m.type) {
      case 'push': c.pos = _add3(c.pos, _scale3(dir, (m.amount ?? 0.6) * e)); break;
      case 'pull': c.pos = _add3(c.pos, _scale3(dir, -(m.amount ?? 0.6) * e)); break;
      case 'pan': { const d = (m.dx ?? 0.8) * e; c.pos = _add3(c.pos, _scale3(right, d)); c.look = _add3(c.look, _scale3(right, d)); break; }
      case 'tilt': c.look[1] += (m.dy ?? 0.5) * e; break;
      case 'zoom': c.fov += (m.dfov ?? -4) * e; break;
      case 'orbit': {
        const a = ((m.deg ?? 12) * Math.PI / 180) * e;
        const off = _sub3(c.pos, c.look), cos = Math.cos(a), sin = Math.sin(a);
        c.pos = [c.look[0] + off[0] * cos - off[2] * sin, c.pos[1], c.look[2] + off[0] * sin + off[2] * cos];
        break;
      }
      default: break; // unknown move type: ignore, keep the camera where it is
    }
  }
  return c;
};

/** Resolve a shot's camera for frame f. S: {a, b, move?}, base: framing.
 *  Returns {pos, look, fov, roll, flash} — the shape main.js expects. */
export const shotCam = (S, f, base) => {
  const plain = { ...base, pos: [...base.pos], look: [...base.look], roll: base.roll || 0, flash: 0 };
  if (!S.move) return plain;
  const list = Array.isArray(S.move) ? S.move : [S.move];
  const keys = list.find((m) => m.type === 'keys');
  if (keys) { // keyframe move: keys are shot-relative frames, convert to absolute
    const K = keys.keys.map((k) => ({ ...k, f: S.a + k.f }));
    return { ...camFromKeys(K, f), flash: 0 };
  }
  const u = clamp((f - S.a) / Math.max(1, S.b - S.a));
  return { ...camMove(base, S.move, u), flash: 0 };
};

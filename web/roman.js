FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
// Yawn: eyes squeezed shut, mouth wide open. Used on every contagious-yawn beat.
FACE.yawn = { eye: ["dash", "dash"], brow: [-2, -2], mouth: "O" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  // --- Heart-race cast (our own designs) ---
  hero: { tunic: "#2f4a6b", skin: SKIN, hair: "#2b211c" },
  ancestor: { tunic: "#8a6a4a", skin: "#c99067", hair: "#1e1714", beard: "#3a2a1a" },
  // --- Yawn cast (our own designs) ---
  friend: { tunic: "#c25a7a", skin: "#f5c9a0", hair: "#5a3b2a", dress: "#c25a7a" },
  stranger: { tunic: "#4a5a6b", skin: "#ecd0b6", cap: "#7a6a4a", apron: "#d8c9a6" },
  scientist: { tunic: "#e8e8e8", skin: "#f5c9a0", hair: "#8a8078", beard: "#8a8078" },
  // --- Paris 1925 cast (kept from the template; unused here) ---
  lustig: { tunic: "#2b2b33", skin: SKIN, hair: "#1e1714", moustache: "#1e1714", tophat: true },
  dealer: { tunic: "#5a5148", skin: "#f5c9a0", hair: "#8a8078", moustache: "#6a5a4a", stout: true },
  dealer2: { tunic: "#3f5a4a", skin: "#f5c9a0", hair: "#2b211c", moustache: "#2b211c" },
  dealer3: { tunic: "#6b3a3a", skin: "#ecd0b6", hair: "#5a3b2a" },
  worker: { tunic: "#4a5a6b", skin: "#f5c9a0", cap: "#7a6a4a", apron: "#d8c9a6" },
  worker2: { tunic: "#6b4a3a", skin: "#ecd0b6", cap: "#3f4a3a", apron: "#c9b896" },
  police: { tunic: "#2a3242", skin: "#f5c9a0", cap: "#1e2430", moustache: "#3a2a1a" },
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.tophat) hatOn(p, { hat: "tophat", jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };
/** sealed letter (envelope with red wax seal) */
export const fxLetter = (p) => {
  p.poly([[180, 380], [420, 380], [420, 600], [180, 600]], "#f2e8cf", 10);
  p.stroke([[180, 380], [300, 490], [420, 380]], 8, "#c9b896");
  p.stroke([[180, 600], [300, 490], [420, 600]], 6, "#c9b896");
  p.ell(300, 490, 26, 26, "#a32e2e", 6);
  p.ell(300, 490, 14, 14, "#c94a4a", 0);
};
/** stack of cash with a band */
export const fxMoney = (p) => {
  for (let i = 0; i < 3; i++) p.poly([[190, 420 + i * 26], [410, 420 + i * 26], [410, 446 + i * 26], [190, 446 + i * 26]], i % 2 ? "#7fb069" : "#8fc47e", 8);
  p.band([[300, 400], [300, 510]], "#c9a24a", 26, 4);
  p.ell(300, 465, 30, 30, "#e8d27a", 6);
};
/** signed contract with wax seal */
export const fxContract = (p) => {
  p.poly([[170, 330], [430, 330], [430, 660], [170, 660]], "#f7f1de", 10);
  for (let i = 0; i < 5; i++) p.stroke([[200, 380 + i * 46], [400, 380 + i * 46]], 6, "#8a8078");
  p.stroke([[200, 610], [330, 610]], 7, "#2b2b33");
  p.ell(385, 600, 24, 24, "#a32e2e", 6);
};
/** "FOR SALE" placard — text drawn with the raw canvas context so it reads correctly */
export const fxSaleSign = (p) => {
  p.poly([[140, 380], [460, 380], [460, 620], [140, 620]], "#f2e8cf", 12);
  p.poly([[140, 380], [460, 380], [460, 620], [140, 620]], null, 8);
  const g = p.g; g.save(); g.font = "900 64px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 10; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("FOR SALE", 300, 470); g.fillStyle = "#a32e2e"; g.fillText("FOR SALE", 300, 470);
  g.font = "900 40px Arial Black, Arial"; g.strokeText("1 TOWER", 300, 550); g.fillStyle = "#2b2b33"; g.fillText("1 TOWER", 300, 550);
  g.restore();
  p.stroke([[300, 620], [300, 700]], 12, "#5a3b2a");
};

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

// ---------------- Heart-race FX cards (our own designs) ----------------
/** pulsing red heart (card scale is animated by the shot, this just draws it) */
export const fxHeart = (p) => {
  const g = p.g; g.save();
  g.translate(300, 500); g.scale(1, 0.92);
  const path = () => { g.beginPath(); g.moveTo(0, 90); g.bezierCurveTo(-150, -20, -110, -160, 0, -70); g.bezierCurveTo(110, -160, 150, -20, 0, 90); g.closePath(); };
  path(); g.fillStyle = "#c0302c"; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(-55, -70, 34, 22, -0.5, 0, Math.PI * 2); g.fillStyle = "#ffffff44"; g.fill();
  g.restore();
};
/** row of seated audience heads/shoulders (seed 0/1 = two variants) */
export const fxAudience = (p, seed = 0) => {
  const cols = ["#3a3f4a", "#4a3a2a", "#2a3a4a", "#5a2a2a", "#3a4a3a"];
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 120, y = 700 + ((i + seed) % 2) * 30, skin = ["#f5c9a0", "#c99067", "#ecd0b6"][ (i + seed) % 3];
    p.ell(x, y + 120, 62, 78, cols[(i + seed) % 5], 8);
    p.ell(x, y, 42, 50, skin, 8);
    p.ell(x, y - 28, 46, 26, ["#2b211c", "#5a3b2a", "#8a8078"][(i + seed) % 3], 0);
  }
};
/** labelled brain diagram board: brain sketch + AMYGDALA arrow + ALARM label. Text drawn raw so it reads correctly. */
export const fxBrainDiagram = (p) => {
  p.poly([[120, 300], [480, 300], [480, 700], [120, 700]], "#f7f1de", 12);
  p.poly([[120, 300], [480, 300], [480, 700], [120, 700]], null, 8);
  // brain blob
  const g = p.g; g.save();
  g.beginPath(); g.ellipse(300, 460, 110, 80, 0, 0, Math.PI * 2); g.fillStyle = "#e88aa0"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = "#a34a62"; g.lineWidth = 7;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(250 + i * 50, 440 + (i % 2) * 30, 30, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }
  // alarm dot + arrow
  g.beginPath(); g.arc(330, 500, 16, 0, Math.PI * 2); g.fillStyle = "#c0302c"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = "#c0302c"; g.lineWidth = 8; g.beginPath(); g.moveTo(330, 516); g.lineTo(330, 580); g.lineTo(318, 566); g.moveTo(330, 580); g.lineTo(342, 566); g.stroke();
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("AMYGDALA", 300, 350); g.fillStyle = "#2b2b33"; g.fillText("AMYGDALA", 300, 350);
  g.font = "900 34px Arial Black, Arial";
  g.strokeText("THE ALARM", 300, 640); g.fillStyle = "#a32e2e"; g.fillText("THE ALARM", 300, 640);
  g.restore();
};
/** glowing signal dot (a bright yellow-white orb with halo) */
export const fxSignal = (p) => {
  p.ell(300, 500, 60, 60, "#ffe98a", 0);
  p.ell(300, 500, 34, 34, "#fffbe0", 0);
  p.ell(300, 500, 80, 80, "#ffe98a55", 0);
};
/** red blood cell disc (biconcave look via darker centre) */
export const fxBloodCell = (p) => {
  p.ell(300, 500, 90, 60, "#c0302c", 10);
  p.ell(300, 500, 42, 26, "#8f1d1d", 0);
};
/** red adrenaline droplet */
export const fxDrop = (p) => {
  const g = p.g; g.save(); g.translate(300, 500);
  g.beginPath(); g.moveTo(0, -70); g.quadraticCurveTo(55, 10, 45, 45); g.quadraticCurveTo(30, 80, 0, 80); g.quadraticCurveTo(-30, 80, -45, 45); g.quadraticCurveTo(-55, 10, 0, -70);
  g.fillStyle = "#d2372f"; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore();
};
/** side-profile lion: tawny body, big mane, head, tail. Faces LEFT. */
export const fxLion = (p) => {
  const g = p.g; g.save();
  // tail: curves down from the rear with a dark tuft
  p.stroke([[185, 640], [120, 690], [95, 780]], 16, "#d9a441");
  p.ell(92, 800, 26, 32, "#8a5a34", 6);
  // back leg (bent) + front leg (bent)
  p.stroke([[240, 700], [228, 820], [222, 930]], 34, "#d9a441");
  p.stroke([[420, 700], [432, 820], [438, 930]], 34, "#d9a441");
  // body
  p.ell(330, 650, 150, 92, "#d9a441", 10);
  // mane (big circle behind the head)
  p.ell(450, 520, 130, 135, "#8a4a22", 10);
  p.ell(450, 520, 108, 112, "#a86a32", 0);
  // head
  p.ell(440, 520, 82, 76, "#d9a441", 10);
  // muzzle + nose
  p.ell(372, 545, 42, 30, "#e8c27a", 6);
  p.ell(350, 528, 14, 10, "#2b211c", 0);
  // eye
  p.ell(420, 495, 10, 12, "#241726", 0);
  // ear
  p.ell(500, 440, 26, 22, "#d9a441", 8);
  // mouth line
  g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.moveTo(352, 560); g.quadraticCurveTo(380, 575, 410, 560); g.stroke();
  g.restore();
};
/** soft breath waves (three pale blue arcs) */
export const fxBreath = (p) => {
  const g = p.g; g.save(); g.globalAlpha = 0.75; g.strokeStyle = "#bcd8ff"; g.lineWidth = 10; g.lineCap = "round";
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(200, 420 + i * 70); g.quadraticCurveTo(300, 380 + i * 70, 400, 420 + i * 70); g.stroke(); }
  g.restore();
};

// ---------------- Yawn FX cards (our own designs) ----------------
/** Lab chart board: "ABOUT HALF OF ADULTS YAWN" + a 50% bar. Text drawn raw so it reads correctly. */
export const fxChart = (p) => {
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  const g = p.g; g.save();
  g.font = "900 52px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("ABOUT HALF", 300, 270); g.fillStyle = "#2b2b33"; g.fillText("ABOUT HALF", 300, 270);
  g.strokeText("OF ADULTS", 300, 335); g.fillText("OF ADULTS", 300, 335);
  g.strokeText("YAWN", 300, 400); g.fillStyle = "#a32e2e"; g.fillText("YAWN", 300, 400);
  // 50% bar: half filled red, half outline
  g.fillStyle = "#c0302c"; g.fillRect(120, 470, 180, 60);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(120, 470, 360, 60);
  g.font = "900 72px Arial Black, Arial";
  g.strokeText("50%", 300, 610); g.fillStyle = "#2b2b33"; g.fillText("50%", 300, 610);
  g.font = "900 42px Arial Black, Arial";
  g.strokeText("CATCH IT", 300, 700); g.fillStyle = "#a32e2e"; g.fillText("CATCH IT", 300, 700);
  g.restore();
};
/** Lab screen showing a yawning face (the video the hero watches). */
export const fxYawnScreen = (p) => {
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#1e2430", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  const g = p.g; g.save();
  // big round face, eyes squeezed shut, mouth wide open
  g.beginPath(); g.ellipse(300, 500, 150, 165, 0, 0, Math.PI * 2); g.fillStyle = "#f5c9a0"; g.fill(); g.lineWidth = 10; g.strokeStyle = "#241726"; g.stroke();
  g.strokeStyle = "#241726"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(215, 450); g.quadraticCurveTo(240, 435, 265, 450); g.stroke();
  g.beginPath(); g.moveTo(335, 450); g.quadraticCurveTo(360, 435, 385, 450); g.stroke();
  g.beginPath(); g.ellipse(300, 560, 48, 62, 0, 0, Math.PI * 2); g.fillStyle = "#5a1e28"; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(300, 582, 23, 20, 0, 0, Math.PI * 2); g.fillStyle = "#c96a7a"; g.fill();
  // play triangle in the corner
  g.beginPath(); g.moveTo(470, 210); g.lineTo(470, 280); g.lineTo(525, 245); g.closePath(); g.fillStyle = "#ffffff"; g.fill();
  g.restore();
};
/** expanding sound-wave arcs (t 0..1 = growth). */
export const fxSound = (p, t = 0.5) => {
  const g = p.g; g.save(); g.strokeStyle = "#2b6cb0"; g.lineWidth = 10; g.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const r = 40 + i * 55 + t * 30;
    g.globalAlpha = Math.max(0, 0.9 - i * 0.25);
    g.beginPath(); g.arc(300, 500, r, -Math.PI * 0.45, Math.PI * 0.45); g.stroke();
  }
  g.restore();
};
/** open book with the title YAWNING on the left page. */
export const fxBook = (p) => {
  const g = p.g; g.save();
  // pages
  p.poly([[90, 400], [300, 340], [510, 400], [510, 640], [300, 580], [90, 640]], "#f7f1de", 10);
  p.stroke([[300, 340], [300, 580]], 6, "#c9b896");
  g.font = "900 54px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("YAWN-", 195, 460); g.fillStyle = "#2b2b33"; g.fillText("YAWN-", 195, 460);
  g.strokeText("ING", 195, 520); g.fillText("ING", 195, 520);
  // fake text lines on the right page
  g.strokeStyle = "#8a8078"; g.lineWidth = 6;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(340, 440 + i * 34); g.lineTo(470, 440 + i * 34); g.stroke(); }
  g.restore();
};
/** big green checkmark card. */
export const fxCheck = (p) => {
  p.ell(300, 500, 110, 110, "#3f8a4a", 10);
  const g = p.g; g.save(); g.strokeStyle = "#ffffff"; g.lineWidth = 22; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(235, 500); g.lineTo(285, 555); g.lineTo(375, 445); g.stroke(); g.restore();
};
/** brain-scan printout: brain outline + glowing red spot, label "INFERIOR FRONTAL GYRUS". glow 0..1. */
export const fxScan = (p, glow = 0.3) => {
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  const g = p.g; g.save();
  g.beginPath(); g.ellipse(300, 480, 155, 115, 0, 0, Math.PI * 2); g.fillStyle = "#3a3f4a"; g.fill(); g.lineWidth = 9; g.strokeStyle = "#241726"; g.stroke();
  g.strokeStyle = "#6a7078"; g.lineWidth = 7;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(235 + i * 65, 455 + (i % 2) * 40, 36, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }
  // glowing spot (front-left of the brain = inferior frontal gyrus)
  g.globalAlpha = 0.55 + 0.45 * glow;
  g.beginPath(); g.arc(215, 545, 46 + 12 * glow, 0, Math.PI * 2); g.fillStyle = "#ff5040"; g.fill();
  g.beginPath(); g.arc(215, 545, 22, 0, Math.PI * 2); g.fillStyle = "#ffe98a"; g.fill();
  g.globalAlpha = 1;
  g.font = "900 38px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("INFERIOR FRONTAL", 300, 250); g.fillStyle = "#2b2b33"; g.fillText("INFERIOR FRONTAL", 300, 250);
  g.strokeText("GYRUS", 300, 300); g.fillText("GYRUS", 300, 300);
  g.font = "900 40px Arial Black, Arial";
  g.strokeText("LIGHTS UP", 300, 720); g.fillStyle = "#a32e2e"; g.fillText("LIGHTS UP", 300, 720);
  g.restore();
};
/** mirror-neuron diagram: two mirrored stick figures with arrows between them. */
export const fxMirrorDiagram = (p) => {
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  const g = p.g; g.save();
  const fig = (cx, flip) => {
    g.beginPath(); g.arc(cx, 450, 44, 0, Math.PI * 2); g.fillStyle = "#f5c9a0"; g.fill(); g.lineWidth = 8; g.strokeStyle = "#241726"; g.stroke();
    g.strokeStyle = "#241726"; g.lineWidth = 9; g.lineCap = "round";
    g.beginPath(); g.moveTo(cx, 494); g.lineTo(cx, 600); g.stroke();
    g.beginPath(); g.moveTo(cx, 525); g.lineTo(cx + flip * 52, 485); g.stroke();
    g.beginPath(); g.moveTo(cx, 600); g.lineTo(cx - 28, 680); g.moveTo(cx, 600); g.lineTo(cx + 28, 680); g.stroke();
  };
  fig(185, 1); fig(415, -1);
  // double arrow between them
  g.strokeStyle = "#c0302c"; g.lineWidth = 9;
  g.beginPath(); g.moveTo(250, 510); g.lineTo(350, 510); g.lineTo(335, 496); g.moveTo(350, 510); g.lineTo(335, 524); g.stroke();
  g.beginPath(); g.moveTo(350, 560); g.lineTo(250, 560); g.lineTo(265, 546); g.moveTo(250, 560); g.lineTo(265, 574); g.stroke();
  g.font = "900 44px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("MIRROR", 300, 260); g.fillStyle = "#2b2b33"; g.fillText("MIRROR", 300, 260);
  g.strokeText("NEURONS", 300, 315); g.fillText("NEURONS", 300, 315);
  g.font = "900 34px Arial Black, Arial";
  g.strokeText("SEE IT = DO IT", 300, 740); g.fillStyle = "#a32e2e"; g.fillText("SEE IT = DO IT", 300, 740);
  g.restore();
};
/** big red question mark card. */
export const fxQuestion = (p) => {
  const g = p.g; g.save();
  g.font = "900 300px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 18; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("?", 300, 500); g.fillStyle = "#c0302c"; g.fillText("?", 300, 500);
  g.restore();
};
/** mixed-evidence chart: two bars, one lit, one dim, with a "?" */
export const fxMixed = (p) => {
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], "#f7f1de", 12);
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], null, 8);
  const g = p.g; g.save();
  g.fillStyle = "#3f8a4a"; g.fillRect(150, 420, 100, 220);
  g.fillStyle = "#b8b0a0"; g.fillRect(320, 520, 100, 120);
  g.strokeStyle = "#241726"; g.lineWidth = 7; g.strokeRect(150, 420, 100, 220); g.strokeRect(320, 520, 100, 120);
  g.font = "900 48px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.strokeText("MIXED", 300, 300); g.fillStyle = "#2b2b33"; g.fillText("MIXED", 300, 300);
  g.font = "900 40px Arial Black, Arial";
  g.strokeText("EVIDENCE", 300, 710); g.fillStyle = "#a32e2e"; g.fillText("EVIDENCE", 300, 710);
  g.restore();
};
/** two syncing arrows (payoff): glow 0..1 fades them in. */
export const fxSync = (p, glow = 1) => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, Math.min(1, glow));
  g.strokeStyle = "#ffe98a"; g.lineWidth = 12; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(200, 460); g.quadraticCurveTo(300, 400, 400, 460); g.stroke();
  g.beginPath(); g.moveTo(400, 460); g.lineTo(370, 450); g.moveTo(400, 460); g.lineTo(380, 485); g.stroke();
  g.beginPath(); g.moveTo(400, 540); g.quadraticCurveTo(300, 600, 200, 540); g.stroke();
  g.beginPath(); g.moveTo(200, 540); g.lineTo(230, 530); g.moveTo(200, 540); g.lineTo(220, 565); g.stroke();
  g.restore();
};

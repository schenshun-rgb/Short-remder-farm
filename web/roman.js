FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  // --- Pyramids (#11) cast (our own designs) ---
  worker: { tunic: "#f2ead8", skin: "#c99067", hair: "#1e1714", headband: "#ffffff" }, // white linen kilt + headband, the Egyptian worker (hero)
  worker2: { tunic: "#e8d8b0", skin: "#a06a42", hair: "#1e1714", headband: "#d9a845" }, // second worker, gold headband
  pharaoh: { tunic: "#f2ead8", skin: "#c99067", nemes: true, collar: "#d9a845" }, // Khufu: gold/blue nemes headdress + broad gold collar
  priest: { tunic: "#ffffff", skin: "#c99067", collar: "#d9a845" }, // shaved head, white robe, gold collar
  merer: { tunic: "#f2ead8", skin: "#b57a4a", hair: "#1e1714", headband: "#ffffff" }, // inspector Merer, the scribe
  archaeologist: { tunic: "#c9b896", skin: "#f5c9a0", hair: "#5a3b2a", cap: "#8a6a3a" }, // modern digger, khaki shirt + pith cap
  // --- Flags (#12) cast (our own designs) ---
  traveller: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a", cap: "#c2733a" }, // curious hero: blue shirt + orange cap
  aidworker: { tunic: "#dfe8f0", skin: "#c99067", hair: "#1e1714", cap: "#2e6fb0", apron: "#f2c230" }, // aid worker: light shirt + blue cap + yellow vest
  diplomat: { tunic: "#2e3a5a", skin: "#e8c9a0", hair: "#3b2a20" }, // UN diplomat: dark navy suit
  // --- English (#13) cast (our own designs) ---
  sailor: { tunic: "#2e4a7a", skin: "#e8c9a0", hair: "#3b2a20", cap: "#f2f2f2" }, // harbour sailor: navy shirt + white cap
  // --- Negativity bias (#16) cast (our own designs) ---
  caveman: { tunic: "#8a5d3b", skin: "#c99067", hair: "#1e1714", headband: "#d9a845", stout: true }, // ancient hero: fur tunic + gold headband
  critic: { tunic: "#2e3a5a", skin: "#e8c9a0", hair: "#3b2a20", stout: true }, // the one critic: dark suit, stern
  fanwin: { tunic: "#b8322f", skin: "#f5c9a0", hair: "#5a3b2a", cap: "#c0302c" }, // winning fan: red shirt + red cap
  fanlose: { tunic: "#2e4a7a", skin: "#e8c9a0", hair: "#3b2a20", cap: "#2b4a8a" }, // losing fan: navy shirt + blue cap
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

/** nemes: striped gold/blue pharaoh headdress — top cap over the head, side flaps to the shoulders, gold brow band + uraeus */
const nemesOn = (p, H, cx, hc, chin, HH, light, thick, ow, u) => {
  const GOLD = "#d9a845", BLUE = "#2b4a8a";
  // side flaps hanging from the temples to the shoulders
  for (const s of [-1, 1]) {
    const flap = [[cx + s * 0.72 * H.a, hc - 0.55 * H.b], [cx + s * 1.12 * H.a, hc - 0.5 * H.b], [cx + s * 1.45 * H.a, chin + 0.35 * HH], [cx + s * 0.98 * H.a, chin + 0.35 * HH]];
    p.shadedFill(flap, GOLD, mul(GOLD, [0.7, 0.66, 0.72]), light, H.a, 0.4);
    p.clip(flap, () => { for (let k = 0; k < 4; k++) p.band([[cx + s * 0.7 * H.a, hc - 0.3 * H.b + k * 0.35 * HH], [cx + s * 1.5 * H.a, hc - 0.3 * H.b + k * 0.35 * HH]], BLUE, 5 * u, 0); });
    p.inkRing(flap, ow * 0.85, thick);
  }
  // top cap over the upper head
  const bandY = hc - H.b * 0.15;
  const bp = ellPts(cx, bandY, H.a * 1.06, H.b * 0.72, 180, 360, 0, 48);
  p.shadedFill(bp, GOLD, mul(GOLD, [0.7, 0.66, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = -4; i <= 4; i++) p.band([[cx + i * 16 * u, bandY - 0.7 * H.b], [cx + i * 16 * u + 8 * u, bandY + 0.1 * H.b]], BLUE, 6 * u, 0); });
  p.poly(bp, null, ow * 0.9);
  // gold brow band + uraeus cobra dot
  p.band([[cx - H.a * 1.02, hc - H.b * 0.42], [cx + H.a * 1.02, hc - H.b * 0.42]], GOLD, 7 * u, 1.8 * u, "round");
  p.ell(cx, hc - H.b * 0.42, 6 * u, 8 * u, BLUE, 2 * u);
  p.dot(cx, hc - H.b * 0.42, 2.5 * u, "#ff5040");
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 128, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.25, sole = 975;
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
  if (O.collar) { // broad gold collar under the chin (pharaoh, priest)
    p.band([[tcx - 0.85 * T.a, chin + 0.06 * HH], [tcx + 0.85 * T.a, chin + 0.06 * HH]], O.collar, 0.14 * HH, 1.6 * u);
    p.band([[tcx - 0.7 * T.a, chin + 0.2 * HH], [tcx + 0.7 * T.a, chin + 0.2 * HH]], "#2b4a8a", 0.05 * HH, 1.2 * u);
    for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.28 * T.a, chin + 0.06 * HH, 2.2 * u, "#fff3c4");
  }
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
  } else if (O.nemes) nemesOn(p, H, cx, hc, chin, HH, light, thick, ow, u);
  else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.headband) p.band([[cx - H.a * 0.98, hc - H.b * 0.3], [cx + H.a * 0.98, hc - H.b * 0.3]], O.headband, 6 * u, 1.5 * u, "round");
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
  const H = headBlob(3, 128, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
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
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k) * 0.55;
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 0); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

// ---------------- Pyramids (#11) FX cards (our own designs) ----------------
/** stone cartouche(s): one big name, or three stacked king names. Text drawn raw so it reads correctly. */
export const fxCartouche = (p, l1, l2 = "", l3 = "") => {
  const g = p.g; g.save();
  p.poly([[120, 180], [480, 180], [480, 820], [120, 820]], "#d8c9a6", 12);
  p.poly([[120, 180], [480, 180], [480, 820], [120, 820]], null, 8);
  // speckle the stone
  for (let i = 0; i < 40; i++) p.ell(140 + ((i * 37) % 320), 200 + ((i * 53) % 600), 4 + (i % 3) * 2, 3 + (i % 2) * 2, "#b8a888", 0);
  const names = [l1, l2, l3].filter(Boolean);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  if (names.length === 1) {
    g.beginPath(); g.ellipse(300, 500, 135, 95, 0, 0, Math.PI * 2); g.fillStyle = "#e8dcb8"; g.fill(); g.lineWidth = 9; g.stroke();
    g.beginPath(); g.moveTo(195, 600); g.lineTo(405, 600); g.lineWidth = 9; g.stroke();
    g.font = "900 58px Arial Black, Arial"; g.lineWidth = 9;
    g.strokeText(names[0], 300, 500); g.fillStyle = "#2b2b33"; g.fillText(names[0], 300, 500);
  } else {
    names.forEach((n, i) => {
      const y = 300 + i * 200;
      g.beginPath(); g.ellipse(300, y, 125, 62, 0, 0, Math.PI * 2); g.fillStyle = "#e8dcb8"; g.fill(); g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(205, y + 68); g.lineTo(395, y + 68); g.lineWidth = 8; g.stroke();
      g.font = "900 38px Arial Black, Arial"; g.lineWidth = 8;
      g.strokeText(n, 300, y); g.fillStyle = "#2b2b33"; g.fillText(n, 300, y);
    });
  }
  g.restore();
};
/** Merer's papyrus diary: title + delivery line + rows of fake hieroglyphs. Text drawn raw so it reads correctly. */
export const fxPapyrus = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 220], [510, 220], [510, 780], [90, 780]], "#e8d9a8", 12);
  p.poly([[90, 220], [510, 220], [510, 780], [90, 780]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 62px Arial Black, Arial"; g.lineWidth = 9;
  g.strokeText("MERER", 300, 290); g.fillStyle = "#2b2b33"; g.fillText("MERER", 300, 290);
  g.font = "900 34px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("LIMESTONE, DAY 12", 300, 355); g.fillStyle = "#a32e2e"; g.fillText("LIMESTONE, DAY 12", 300, 355);
  // hieroglyph rows: little birds, eyes, snakes, water lines
  g.strokeStyle = "#5a3b22"; g.fillStyle = "#5a3b22"; g.lineWidth = 5;
  for (let r = 0; r < 4; r++) {
    const y = 440 + r * 70;
    for (let k = 0; k < 5; k++) {
      const x = 140 + k * 68, kind = (r * 5 + k) % 4;
      if (kind === 0) { g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); }
      else if (kind === 1) { g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.moveTo(x, y - 12); g.lineTo(x, y + 12); g.stroke(); }
      else if (kind === 2) { g.beginPath(); g.moveTo(x - 14, y + 8); g.quadraticCurveTo(x, y - 14, x + 14, y + 8); g.stroke(); }
      else { g.beginPath(); g.moveTo(x - 14, y - 8); g.lineTo(x + 14, y - 8); g.moveTo(x - 14, y + 8); g.lineTo(x + 14, y + 8); g.stroke(); }
    }
  }
  g.restore();
};
/** bread + beer: the workers' pay. Loaf + jar on a cream card. */
export const fxBreadBeer = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 36px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("PAID IN", 300, 250); g.fillStyle = "#2b2b33"; g.fillText("PAID IN", 300, 250);
  g.font = "900 54px Arial Black, Arial"; g.lineWidth = 9;
  g.strokeText("BREAD + BEER", 300, 315); g.fillStyle = "#a32e2e"; g.fillText("BREAD + BEER", 300, 315);
  // bread loaf
  p.ell(300, 460, 120, 62, "#c98a4a", 10);
  p.ell(300, 445, 90, 34, "#e8b878", 0);
  g.strokeStyle = "#8a5a22"; g.lineWidth = 7; g.lineCap = "round";
  for (const dx of [-50, 0, 50]) { g.beginPath(); g.moveTo(300 + dx - 14, 430); g.lineTo(300 + dx + 14, 460); g.stroke(); }
  // beer jar
  p.poly([[240, 580], [360, 580], [350, 740], [250, 740]], "#b8d8e8", 10);
  p.ell(300, 580, 60, 18, "#e8f4fa", 8);
  for (let i = 0; i < 4; i++) p.ell(265 + i * 24, 572, 12, 10, "#ffffff", 0);
  g.font = "900 32px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("SKILLED WORKERS", 300, 790); g.fillStyle = "#2b2b33"; g.fillText("SKILLED WORKERS", 300, 790);
  g.restore();
};
/** measuring rod: tall marked rod with "147 M" — the Great Pyramid's height. */
export const fxMeasure = (p) => {
  const g = p.g; g.save();
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 72px Arial Black, Arial"; g.lineWidth = 10;
  g.strokeText("147 M", 300, 110); g.fillStyle = "#a32e2e"; g.fillText("147 M", 300, 110);
  // the rod
  p.poly([[270, 180], [330, 180], [330, 820], [270, 820]], "#e8d9a6", 10);
  for (let i = 0; i <= 10; i++) {
    const y = 180 + i * 64, w = i % 5 === 0 ? 60 : 34;
    g.strokeStyle = "#241726"; g.lineWidth = i % 5 === 0 ? 9 : 6;
    g.beginPath(); g.moveTo(330, y); g.lineTo(330 + w, y); g.stroke();
  }
  // red arrow at the top
  g.strokeStyle = "#c0302c"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(300, 200); g.lineTo(300, 160); g.lineTo(288, 176); g.moveTo(300, 160); g.lineTo(312, 176); g.stroke();
  g.font = "900 34px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("METRES TALL", 300, 890); g.fillStyle = "#2b2b33"; g.fillText("METRES TALL", 300, 890);
  g.restore();
};

// ---------------- Flags (#12) FX cards (our own designs) ----------------
/** flag name label: big country name + small note underneath. Text drawn raw so it reads correctly. */
export const fxFlagName = (p, name, sub = "") => {
  const g = p.g; g.save();
  p.poly([[40, 380], [560, 380], [560, 620], [40, 620]], "#f7f1de", 12);
  p.poly([[40, 380], [560, 380], [560, 620], [40, 620]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  const fs = name.length > 9 ? 44 : 56;
  g.font = `900 ${fs}px Arial Black, Arial`; g.lineWidth = 9;
  g.strokeText(name, 300, 470); g.fillStyle = "#2b2b33"; g.fillText(name, 300, 470);
  if (sub) {
    g.font = "900 30px Arial Black, Arial"; g.lineWidth = 7;
    g.strokeText(sub, 300, 545); g.fillStyle = "#a32e2e"; g.fillText(sub, 300, 545);
  }
  g.restore();
};
/** quiz card: "SAME FLAG?" — the hook question. */
export const fxQuiz = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], "#f7f1de", 12);
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 84px Arial Black, Arial"; g.lineWidth = 10;
  g.strokeText("SAME", 300, 380); g.fillStyle = "#2b2b33"; g.fillText("SAME", 300, 380);
  g.strokeText("FLAG?", 300, 490); g.fillStyle = "#a32e2e"; g.fillText("FLAG?", 300, 490);
  g.font = "900 34px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("GUESS WHICH", 300, 610); g.fillStyle = "#2b2b33"; g.fillText("GUESS WHICH", 300, 610);
  g.strokeText("IS WHICH", 300, 660); g.fillStyle = "#2b2b33"; g.fillText("IS WHICH", 300, 660);
  g.restore();
};
/** year card: big year + country underneath (1848 ROMANIA / 1959 CHAD / 1794 FRANCE). */
export const fxYear = (p, year, country) => {
  const g = p.g; g.save();
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], "#f7f1de", 12);
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 96px Arial Black, Arial"; g.lineWidth = 10;
  g.strokeText(year, 300, 420); g.fillStyle = "#a32e2e"; g.fillText(year, 300, 420);
  g.font = "900 44px Arial Black, Arial"; g.lineWidth = 8;
  g.strokeText(country, 300, 560); g.fillStyle = "#2b2b33"; g.fillText(country, 300, 560);
  g.restore();
};
/** UN document: the 2004 complaint. */
export const fxDoc = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 180], [510, 180], [510, 820], [90, 820]], "#e8d9a8", 12);
  p.poly([[90, 180], [510, 180], [510, 820], [90, 820]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 88px Arial Black, Arial"; g.lineWidth = 10;
  g.strokeText("2004", 300, 300); g.fillStyle = "#a32e2e"; g.fillText("2004", 300, 300);
  g.font = "900 32px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("UNITED NATIONS", 300, 400); g.fillStyle = "#2b2b33"; g.fillText("UNITED NATIONS", 300, 400);
  g.font = "900 30px Arial Black, Arial"; g.lineWidth = 6;
  g.strokeText("CHAD COMPLAINS:", 300, 480); g.fillStyle = "#2b2b33"; g.fillText("CHAD COMPLAINS:", 300, 480);
  g.strokeText("OUR FLAG IS", 300, 540); g.fillStyle = "#2b2b33"; g.fillText("OUR FLAG IS", 300, 540);
  g.strokeText("TOO SIMILAR!", 300, 590); g.fillStyle = "#a32e2e"; g.fillText("TOO SIMILAR!", 300, 590);
  // fake typed lines
  g.strokeStyle = "#5a3b22"; g.lineWidth = 5;
  for (let r = 0; r < 3; r++) { const y = 660 + r * 40; g.beginPath(); g.moveTo(150, y); g.lineTo(450, y); g.stroke(); }
  g.restore();
};
/** palette board: the few colours that work on flags + three shape examples. */
export const fxPalette = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], "#f7f1de", 12);
  p.poly([[60, 180], [540, 180], [540, 820], [60, 820]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 34px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("ONLY SO MANY", 300, 240); g.fillStyle = "#2b2b33"; g.fillText("ONLY SO MANY", 300, 240);
  g.strokeText("COLOURS", 300, 285); g.fillStyle = "#a32e2e"; g.fillText("COLOURS", 300, 285);
  // six colour swatches
  const cols = ["#c60c30", "#fecb00", "#002b7f", "#169b62", "#ffffff", "#2b2b33"];
  cols.forEach((c, i) => {
    const x = 100 + i * 68;
    p.poly([[x, 330], [x + 56, 330], [x + 56, 400], [x, 400]], c, 6);
  });
  g.font = "900 34px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("ONLY SO MANY", 300, 470); g.fillStyle = "#2b2b33"; g.fillText("ONLY SO MANY", 300, 470);
  g.strokeText("SHAPES", 300, 515); g.fillStyle = "#a32e2e"; g.fillText("SHAPES", 300, 515);
  // three stripes mini flag
  const stripes = ["#002b7f", "#fcd116", "#ce1126"];
  stripes.forEach((c, i) => p.poly([[120 + i * 44, 560], [120 + (i + 1) * 44, 560], [120 + (i + 1) * 44, 660], [120 + i * 44, 660]], c, 4));
  // cross mini flag
  p.poly([[240, 560], [360, 560], [360, 660], [240, 660]], "#ffffff", 4);
  p.poly([[288, 570], [312, 570], [312, 650], [288, 650]], "#c0302c", 0);
  p.poly([[250, 598], [350, 598], [350, 622], [250, 622]], "#c0302c", 0);
  // star mini flag
  p.poly([[390, 560], [480, 560], [480, 660], [390, 660]], "#002b7f", 4);
  const star = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 32; star.push([435 + Math.cos(a) * r, 610 + Math.sin(a) * r]); }
  p.poly(star, "#fcd116", 4);
  g.font = "900 26px Arial Black, Arial"; g.lineWidth = 6;
  g.strokeText("STRIPES  CROSS  STAR", 300, 720); g.fillStyle = "#2b2b33"; g.fillText("STRIPES  CROSS  STAR", 300, 720);
  g.restore();
};
/** cross flag card: white field, red cross. */
export const fxCross = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], "#ffffff", 12);
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], null, 8);
  p.poly([[260, 260], [340, 260], [340, 740], [260, 740]], "#c0302c", 0);
  p.poly([[100, 460], [500, 460], [500, 540], [100, 540]], "#c0302c", 0);
  g.restore();
};
/** star flag card: blue field, gold five-point star. */
export const fxStar = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], "#002b7f", 12);
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], null, 8);
  const star = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 62 : 150; star.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]); }
  p.poly(star, "#fcd116", 6);
  g.restore();
};
/** family chart: two rows of mini flags — Pan-African (red/gold/green) above, Pan-Slavic (white/blue/red) below. */
export const fxChart = (p) => {
  const g = p.g; g.save();
  p.poly([[40, 120], [560, 120], [560, 880], [40, 880]], "#f7f1de", 12);
  p.poly([[40, 120], [560, 120], [560, 880], [40, 880]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 40px Arial Black, Arial"; g.lineWidth = 8;
  g.strokeText("FLAG FAMILIES", 300, 180); g.fillStyle = "#2b2b33"; g.fillText("FLAG FAMILIES", 300, 180);
  const row = (y, label, cols, labelCol) => {
    g.font = "900 32px Arial Black, Arial"; g.lineWidth = 7;
    g.strokeText(label, 300, y - 55); g.fillStyle = labelCol; g.fillText(label, 300, y - 55);
    // three mini horizontal tricolours in the row
    for (let k = 0; k < 3; k++) {
      const x0 = 110 + k * 140;
      cols.forEach((c, i) => p.poly([[x0, y + i * 26], [x0 + 120, y + i * 26], [x0 + 120, y + (i + 1) * 26], [x0, y + (i + 1) * 26]], c, 4));
    }
  };
  row(330, "PAN-AFRICAN", ["#ce1126", "#fcd116", "#009e60"], "#a32e2e");
  row(700, "PAN-SLAVIC", ["#ffffff", "#0039a6", "#ce1126"], "#2b4a8a");
  g.restore();
};

export const headCenter = (seed = 3) => { const H = headBlob(seed, 128, 0), HH = 2 * H.b; return 975 - 1.25 * HH - 1.08 * HH - H.b; };

// ---------------- English (#13) FX cards (our own designs) ----------------
/** generic two-line card: big red line + smaller dark line, auto-fit so long text never overflows. */
export const fxBig = (p, l1, l2 = "") => {
  const g = p.g; g.save();
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], "#f7f1de", 12);
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  const fit = (text, maxSize, y, col) => {
    let fs = maxSize;
    g.font = `900 ${fs}px Arial Black, Arial`;
    while (fs > 20 && g.measureText(text).width > 420) { fs -= 4; g.font = `900 ${fs}px Arial Black, Arial`; }
    g.lineWidth = Math.max(6, fs / 10);
    g.strokeText(text, 300, y); g.fillStyle = col; g.fillText(text, 300, y);
  };
  fit(l1, 84, 420, "#a32e2e");
  if (l2) fit(l2, 40, 560, "#2b2b33");
  g.restore();
};
/** 1922 map card: the year + "a quarter of the world", with red empire dots. */
export const fxMapCard = (p) => {
  const g = p.g; g.save();
  p.poly([[40, 120], [560, 120], [560, 880], [40, 880]], "#f7f1de", 12);
  p.poly([[40, 120], [560, 120], [560, 880], [40, 880]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 96px Arial Black, Arial"; g.lineWidth = 10;
  g.strokeText("1922", 300, 300); g.fillStyle = "#a32e2e"; g.fillText("1922", 300, 300);
  g.font = "900 44px Arial Black, Arial"; g.lineWidth = 8;
  g.strokeText("A QUARTER OF", 300, 460); g.fillStyle = "#2b2b33"; g.fillText("A QUARTER OF", 300, 460);
  g.strokeText("THE WORLD", 300, 530); g.fillStyle = "#2b2b33"; g.fillText("THE WORLD", 300, 530);
  for (let i = 0; i < 5; i++) p.ell(140 + i * 80, 660, 26, 20, "#c0302c", 4);
  g.font = "900 30px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("RED = BRITISH EMPIRE", 300, 760); g.fillStyle = "#2b2b33"; g.fillText("RED = BRITISH EMPIRE", 300, 760);
  g.restore();
};
/** the four lands the flag went to: India / Africa / Australia / America. */
export const fxLands = (p) => {
  const g = p.g; g.save();
  p.poly([[40, 120], [560, 120], [560, 880], [40, 880]], "#f7f1de", 12);
  p.poly([[40, 120], [560, 120], [560, 880], [40, 880]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 40px Arial Black, Arial"; g.lineWidth = 8;
  g.strokeText("THE FLAG WENT TO", 300, 200); g.fillStyle = "#2b2b33"; g.fillText("THE FLAG WENT TO", 300, 200);
  const lands = ["INDIA", "AFRICA", "AUSTRALIA", "AMERICA"];
  lands.forEach((n, i) => {
    const y = 320 + i * 120;
    g.font = "900 56px Arial Black, Arial"; g.lineWidth = 9;
    g.strokeText(n, 300, y); g.fillStyle = "#a32e2e"; g.fillText(n, 300, y);
  });
  g.restore();
};
/** factory sign: "INDUSTRIAL REVOLUTION" + gear doodle. */
export const fxFactorySign = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], "#f7f1de", 12);
  p.poly([[60, 220], [540, 220], [540, 780], [60, 780]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 64px Arial Black, Arial"; g.lineWidth = 9;
  g.strokeText("INDUSTRIAL", 300, 400); g.fillStyle = "#2b2b33"; g.fillText("INDUSTRIAL", 300, 400);
  g.strokeText("REVOLUTION", 300, 500); g.fillStyle = "#a32e2e"; g.fillText("REVOLUTION", 300, 500);
  g.strokeStyle = "#2b2b33"; g.lineWidth = 8;
  g.beginPath(); g.arc(300, 650, 55, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.moveTo(300 + Math.cos(a) * 55, 650 + Math.sin(a) * 55); g.lineTo(300 + Math.cos(a) * 78, 650 + Math.sin(a) * 78); g.stroke(); }
  g.beginPath(); g.arc(300, 650, 18, 0, Math.PI * 2); g.stroke();
  g.restore();
};
/** book cover: "ENGLISH — THE WORLD'S LANGUAGE" on a blue cover. */
export const fxBook = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 180], [510, 180], [510, 820], [90, 820]], "#2b4a8a", 12);
  p.poly([[90, 180], [510, 180], [510, 820], [90, 820]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#f7f1de";
  g.font = "900 72px Arial Black, Arial"; g.lineWidth = 9;
  g.strokeText("ENGLISH", 300, 420); g.fillStyle = "#ffffff"; g.fillText("ENGLISH", 300, 420);
  g.font = "900 30px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("THE WORLD'S", 300, 540); g.fillStyle = "#fcd116"; g.fillText("THE WORLD'S", 300, 540);
  g.strokeText("LANGUAGE", 300, 590); g.fillStyle = "#fcd116"; g.fillText("LANGUAGE", 300, 590);
  p.poly([[140, 700], [460, 700], [460, 780], [140, 780]], "#f7f1de", 6);
  g.restore();
};
/** book cover: "INSINUATION ANXIETY" on a dark red cover (auto-fit like fxBig). */
export const fxAnxiety = (p) => {
  const g = p.g; g.save();
  p.poly([[90, 180], [510, 180], [510, 820], [90, 820]], "#7a2a2a", 12);
  p.poly([[90, 180], [510, 180], [510, 820], [90, 820]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#f7f1de";
  const fit = (text, maxSize, y, col) => {
    let fs = maxSize;
    g.font = `900 ${fs}px Arial Black, Arial`;
    while (fs > 20 && g.measureText(text).width > 380) { fs -= 4; g.font = `900 ${fs}px Arial Black, Arial`; }
    g.lineWidth = Math.max(6, fs / 10);
    g.strokeText(text, 300, y); g.fillStyle = col; g.fillText(text, 300, y);
  };
  fit("INSINUATION", 72, 420, "#ffffff");
  fit("ANXIETY", 72, 560, "#fcd116");
  p.poly([[140, 700], [460, 700], [460, 780], [140, 780]], "#f7f1de", 6);
  g.restore();
};
/** cinema marquee: "HOLLYWOOD" in lights + "FILMS • SONGS • INTERNET". */
export const fxMarquee = (p) => {
  const g = p.g; g.save();
  p.poly([[40, 300], [560, 300], [560, 700], [40, 700]], "#2b2b33", 12);
  p.poly([[40, 300], [560, 300], [560, 700], [40, 700]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#f7f1de";
  g.font = "900 64px Arial Black, Arial"; g.lineWidth = 9;
  g.strokeText("HOLLYWOOD", 300, 450); g.fillStyle = "#ffd94a"; g.fillText("HOLLYWOOD", 300, 450);
  g.font = "900 26px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("FILMS • SONGS • INTERNET", 300, 560); g.fillStyle = "#ffffff"; g.fillText("FILMS • SONGS • INTERNET", 300, 560);
  for (let i = 0; i < 12; i++) { p.ell(70 + i * 40, 330, 10, 10, "#ffd94a", 0); p.ell(70 + i * 40, 670, 10, 10, "#ffd94a", 0); }
  g.restore();
};
/** 3-to-1 chart: 1 gold bar (born with it) vs 3 blue bars (learned it). */
export const fxThreeToOne = (p) => {
  const g = p.g; g.save();
  p.poly([[40, 120], [560, 120], [560, 880], [40, 880]], "#f7f1de", 12);
  p.poly([[40, 120], [560, 120], [560, 880], [40, 880]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 84px Arial Black, Arial"; g.lineWidth = 10;
  g.strokeText("3 TO 1", 300, 260); g.fillStyle = "#a32e2e"; g.fillText("3 TO 1", 300, 260);
  p.poly([[120, 360], [200, 360], [200, 700], [120, 700]], "#d9a845", 6); // 1 native
  for (let i = 0; i < 3; i++) p.poly([[240 + i * 90, 360], [240 + (i + 1) * 90 - 12, 360], [240 + (i + 1) * 90 - 12, 700], [240 + i * 90, 700]], "#2b4a8a", 6);
  g.font = "900 28px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("BORN", 160, 760); g.fillStyle = "#2b2b33"; g.fillText("BORN", 160, 760);
  g.strokeText("LEARNED", 370, 760); g.fillStyle = "#2b2b33"; g.fillText("LEARNED", 370, 760);
  g.restore();
};

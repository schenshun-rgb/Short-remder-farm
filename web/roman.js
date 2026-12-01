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
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", jeans: "#3a6ea5" }, // JEANS TRIAL 2026-12-01: was dress "#c25a7a" — the slimmed dress read as ugly purple long pants, so she wears blue denim jeans instead (dress system untouched, still driven by O.dress)
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  // #23 Iran war — generic figures only, no real living person depicted.
  you: { tunic: "#3a6a9a", skin: SKIN, hair: "#2b211c" }, // protagonist civilian, deep-blue top (from #22)
  analyst: { tunic: "#5a5a62", skin: "#f5c9a0", hair: "#8a8a8a", moustache: "#8a8a8a" }, // grey-suited analyst, strait room
  sailor: { tunic: "#2b3a5a", skin: "#f5c9a0", hair: "#1e1714", cap: "#1e2a4a" }, // navy figure, Bahrain base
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
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0,
    // FLOWMOTION TRIAL: talking-mouth aperture 0..1, head-turn -1..1
    mouth = 0, turn = 0 } = opts;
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
  // PANTS TRIAL 2026-12-01: modern characters (no dress/armor/toga) wear
  // TROUSERS — two thick legs from the waist to the shoes. The old rig drew
  // one pear-shaped torso + a skirt/pteruges panel + two thin 5.8u stick
  // lines, which read as a dress. Armor keeps its pteruges, toga keeps its
  // drape, dress keeps its dress.
  const dress = !!O.dress;
  const jeans = !!O.jeans; // JEANS TRIAL 2026-12-01: civB wears blue denim jeans
  const trousers = !dress && !O.armor && !O.toga;
  // jeans legs are explicit denim blue, NOT the darkened-tunic colour (that
  // would read as her old purple); other trousers keep darkened tunic.
  const trouserCol = jeans ? O.jeans : mix(O.tunic, INK, 0.72);
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    if (trousers) {
      // thick trouser leg: top tucked 0.12*HH above the hip line so it hides
      // under the torso (no waist gap), 15u wide so the two legs read as
      // separate trouser legs with a clear gap between them.
      p.stroke(curve([hx, hipY - 0.12 * HH], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 15 * u, trouserCol);
    } else {
      p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    }
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    // shoes: wider + longer for trousers so they stay visible under the thick legs
    const shoeW = trousers ? 11 * u : 7.5 * u, shoeFwd = trousers ? 18 : 13;
    p.stroke([[fx - side * 3 * u, fy], [fx + side * shoeFwd * u, fy + 0.5 * u]], shoeW + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * shoeFwd * u, fy + 0.5 * u]], shoeW, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // JEANS TRIAL: waistband + pocket stitch hints, on the legs just below
  // the shirt hem (hipY sits 0.04*HH below the torso hem, so the band is
  // visible). Darker denim so they read as detail, not ink. The pocket
  // mouth curves from the waist down to each leg's outer seam.
  if (jeans) {
    const denimDark = mul(O.jeans, [0.55, 0.62, 0.72]);
    p.band([[cx - 26 * u, hipY], [cx + 26 * u, hipY]], denimDark, 6 * u, 1.5 * u, "round");
    for (const side of [-1, 1]) {
      const hx = cx + side * 16 * u;
      p.stroke(curve([hx, hipY + 2 * u], [hx + side * 6 * u, hipY + 0.10 * HH], [hx + side * 9 * u, hipY + 0.16 * HH]), 2.2 * u, denimDark);
    }
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  // PANTS TRIAL: trouser characters get a straighter shirt torso. blobPts
  // uses a superellipse exponent e = 2/nBot: nBot 2.6 (old) stays wide to
  // the hem (the dress flare), nBot 1.5 goes pointed. nBot 2.0 (e = 1) is a
  // plain ellipse — gently rounded hem, neither flared nor pointed. egg 0
  // (was 0.12) stops the bottom widening, and the hem sits 0.08*HH higher,
  // at the waist.
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: trousers ? 2.0 : 2.6, egg: O.stout ? 0.17 : (trousers ? 0 : 0.12), asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b - (trousers ? 0.08 * HH : 0), tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": {
        // FLOWMOTION TRIAL: middle control point DROOPS +0.08*HH (relaxed sag
        // of the arm in the Flow clip — the old -0.02*HH made the arm bow up).
        const pk = opts.pointK;
        const pts = [s, [X(28), s[1] + 0.08 * HH], [X(62), s[1] - 0.1 * HH]];
        if (pk === undefined) return { pts, front: false, finger: true };
        // pointK 0..1: lerp the whole arm from the hang pose to the point pose
        // (smooth raise over ~0.4 s, driven by the charmotion point gesture).
        const hang = [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]];
        const k = Math.max(0, Math.min(1, pk));
        const ip = hang.map((h, i) => [h[0] + (pts[i][0] - h[0]) * k, h[1] + (pts[i][1] - h[1]) * k]);
        return { pts: ip, front: false, finger: k > 0.95 };
      }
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
      // shrug (LANDED 2026-11-30, charmotion) — elbows out to the sides, hands up at shoulder height, palms up
      case "shrug": return { pts: [s, [X(28), s[1] - 0.05 * HH], [X(40), s[1] - 0.32 * HH]], front: false };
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
  // skirt / pteruges below the torso (skipped for trousers — the thick legs
  // take its place; armor keeps its pteruges, toga keeps its drape)
  if (!dress && !trousers) {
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
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], (O.apron || jeans) ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u); // JEANS TRIAL: brown leather belt with jeans (was gold)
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
  // FLOWMOTION FIX (flaw 1): the hair mass follows the turn at HALF strength
  // (turn*4u) — the fringe in hatOn tracks the face at full turn*8u, but the
  // mass behind the head would overhang the head outline at full shift.
  if (O.hair && !helmet) { const hb = blobPts(cx + turn * 4 * u, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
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
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false, turn);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false, turn);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout, mouth, turn);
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
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 128, 0), HH = 2 * H.b; return 975 - 1.25 * HH - 1.08 * HH - H.b; };

// ---------------- #23 Iran War FX cards (fxCard/fxBig/fxMissile copied from #22; fxCalendar gains a date param) ----------------
export const fxCard = (p, title, sub, accent = "#2b2b33") => {
  const g = p.g; g.save();
  p.poly([[80, 170], [520, 170], [520, 830], [80, 830]], "#f7f1de", 12);
  p.poly([[80, 170], [520, 170], [520, 830], [80, 830]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  const fit = (txt, px, maxW) => { let s = px; g.font = "900 " + s + "px Arial Black, Arial"; while (g.measureText(txt).width > maxW && s > 20) { s -= 2; g.font = "900 " + s + "px Arial Black, Arial"; } return s; };
  const lines = title.split("\n");
  const y0 = 500 - (lines.length - 1) * 45;
  lines.forEach((ln, i) => {
    const s = fit(ln, 64, 420); g.lineWidth = Math.max(6, s / 7);
    g.strokeText(ln, 300, y0 + i * 90); g.fillStyle = accent; g.fillText(ln, 300, y0 + i * 90);
  });
  if (sub) {
    const s = fit(sub, 36, 420); g.lineWidth = Math.max(5, s / 5);
    g.strokeText(sub, 300, 700); g.fillStyle = "#2b2b33"; g.fillText(sub, 300, 700);
  }
  g.restore();
};
export const fxBig = (p, big, line1, line2, accent = "#a32e2e") => {
  const g = p.g; g.save();
  p.poly([[60, 170], [540, 170], [540, 830], [60, 830]], "#f7f1de", 12);
  p.poly([[60, 170], [540, 170], [540, 830], [60, 830]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  const fit = (txt, px, maxW) => { let s = px; g.font = "900 " + s + "px Arial Black, Arial"; while (g.measureText(txt).width > maxW && s > 20) { s -= 2; g.font = "900 " + s + "px Arial Black, Arial"; } return s; };
  let s = fit(big, 170, 440); g.lineWidth = Math.max(8, s / 13);
  g.strokeText(big, 300, 400); g.fillStyle = accent; g.fillText(big, 300, 400);
  s = fit(line1, 40, 440); g.lineWidth = Math.max(6, s / 5);
  g.strokeText(line1, 300, 580); g.fillStyle = "#2b2b33"; g.fillText(line1, 300, 580);
  s = fit(line2, 34, 440); g.lineWidth = Math.max(5, s / 5);
  g.strokeText(line2, 300, 650); g.fillStyle = "#2b4a8a"; g.fillText(line2, 300, 650);
  g.restore();
};
/** calendar card: red label band + big month + date line (date param — #22 hardcoded "NOV 2026"). */
export const fxCalendar = (p, big, label, date = "NOV 2026") => {
  const g = p.g; g.save();
  p.poly([[90, 180], [510, 180], [510, 820], [90, 820]], "#f7f1de", 12);
  p.poly([[90, 180], [510, 180], [510, 820], [90, 820]], null, 8);
  p.poly([[90, 180], [510, 180], [510, 300], [90, 300]], "#a32e2e", 0);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 44px Arial Black, Arial"; g.lineWidth = 8;
  g.strokeText(label, 300, 240); g.fillStyle = "#f7f1de"; g.fillText(label, 300, 240);
  g.font = "900 110px Arial Black, Arial"; g.lineWidth = 12;
  g.strokeText(big, 300, 480); g.fillStyle = "#2b2b33"; g.fillText(big, 300, 480);
  g.font = "900 36px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText(date, 300, 620); g.fillStyle = "#2b4a8a"; g.fillText(date, 300, 620);
  g.restore();
};
/** night-sky missile + drone swarm card (no text; captions carry it). */
export const fxMissile = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 170], [540, 170], [540, 830], [60, 830]], "#0e1424", 12);
  p.poly([[60, 170], [540, 170], [540, 830], [60, 830]], null, 8);
  g.fillStyle = "#dfe8ff";
  for (const [x, y, r] of [[120, 240, 4], [200, 210, 3], [300, 260, 4], [420, 220, 3], [480, 300, 4], [160, 330, 3], [380, 340, 3], [250, 700, 4], [450, 680, 3]]) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  for (const [x0, y0, x1, y1] of [[150, 420, 330, 300], [200, 520, 380, 400], [120, 600, 280, 500]]) {
    g.strokeStyle = "#ffb46c"; g.lineWidth = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = "#ff7a2a"; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
  g.save(); g.translate(360, 290); g.rotate(-0.55);
  p.poly([[-70, -12], [70, -12], [95, 0], [70, 12], [-70, 12]], "#d8dce2", 5);
  p.poly([[55, -12], [95, 0], [55, 12]], "#a32e2e", 4);
  g.fillStyle = "#ffb46c"; g.beginPath(); g.arc(-78, 0, 16, 0, Math.PI * 2); g.fill();
  g.restore();
  g.fillStyle = "#2b2b33";
  for (const [x, y] of [[180, 640], [260, 690], [340, 640], [430, 700]]) {
    g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = "#2b2b33";
  }
  g.restore();
};
/** Strait of Hormuz map: Iran north, Arabian peninsula south, the Gulf as a blue band,
    Hormuz chokepoint circled red at the right end, tanker dots in the lane. */
export const fxMapHormuz = (p) => {
  const g = p.g; g.save();
  p.poly([[60, 170], [540, 170], [540, 830], [60, 830]], "#1e2a3a", 12);
  p.poly([[60, 170], [540, 170], [540, 830], [60, 830]], null, 8);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "#241726";
  g.font = "900 38px Arial Black, Arial"; g.lineWidth = 8;
  g.strokeText("STRAIT OF HORMUZ", 300, 250); g.fillStyle = "#f7f1de"; g.fillText("STRAIT OF HORMUZ", 300, 250);
  // Iran (north landmass)
  p.poly([[70, 300], [530, 300], [530, 410], [470, 445], [400, 425], [330, 455], [250, 435], [160, 455], [70, 415]], "#7a9a5a", 6);
  // the Gulf: blue band curving down to the chokepoint
  g.strokeStyle = "#5a8ab8"; g.lineWidth = 52; g.lineCap = "round"; g.beginPath();
  g.moveTo(90, 490); g.quadraticCurveTo(280, 500, 480, 545); g.stroke();
  g.strokeStyle = "#7ab4e0"; g.lineWidth = 20; g.beginPath();
  g.moveTo(90, 482); g.quadraticCurveTo(280, 492, 478, 538); g.stroke();
  // Arabian peninsula (south landmass) + Oman (bottom right)
  p.poly([[70, 585], [530, 585], [530, 700], [460, 760], [380, 720], [300, 760], [200, 720], [120, 755], [70, 680]], "#c8a860", 6);
  p.poly([[470, 610], [530, 610], [530, 685], [495, 705], [465, 655]], "#b89858", 5);
  // tanker dots in the lane
  for (const [x, y] of [[180, 488], [300, 502], [420, 528]]) {
    g.fillStyle = "#f7f1de"; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
  }
  // Hormuz chokepoint: red circle + ring at the narrow end
  g.fillStyle = "#ff3b30"; g.beginPath(); g.arc(492, 548, 16, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#ff3b30"; g.lineWidth = 5; g.beginPath(); g.arc(492, 548, 30, 0, Math.PI * 2); g.stroke();
  g.font = "900 34px Arial Black, Arial"; g.lineWidth = 7;
  g.strokeText("IRAN", 300, 365); g.fillStyle = "#f7f1de"; g.fillText("IRAN", 300, 365);
  g.strokeText("ARABIA", 300, 660); g.fillStyle = "#2b2b33"; g.fillText("ARABIA", 300, 660);
  g.font = "900 30px Arial Black, Arial"; g.lineWidth = 6;
  g.strokeText("HORMUZ", 380, 605); g.fillStyle = "#ffb46c"; g.fillText("HORMUZ", 380, 605);
  g.font = "900 26px Arial Black, Arial"; g.lineWidth = 6;
  g.strokeText("33 KM AT ITS NARROWEST", 300, 775); g.fillStyle = "#8a9ab8"; g.fillText("33 KM AT ITS NARROWEST", 300, 775);
  g.restore();
};

// ---------------- #23 REBUILD — SHOW, DON'T WRITE (2026-12-01 ~21:00) ----------------
// Object painters replacing the text cards that duplicated the narration.
// Same 600x1000 design canvas, same framed panel [60,170]-[540,830] as fxMissile.
// NO words anywhere — the kinetic caption already says them. The one exception is
// fxPriceSign, whose "$93" is the pump's own LED display (a diegetic prop, not a card).
const PANEL = { x0: 60, y0: 170, x1: 540, y1: 830 };
const panelClip = (p) => { const g = p.g; g.save(); g.beginPath(); g.rect(PANEL.x0, PANEL.y0, PANEL.x1 - PANEL.x0, PANEL.y1 - PANEL.y0); g.clip(); };
const panelFrame = (p, bg) => {
  const g = p.g; g.save();
  p.poly([[PANEL.x0, PANEL.y0], [PANEL.x1, PANEL.y0], [PANEL.x1, PANEL.y1], [PANEL.x0, PANEL.y1]], bg, 12);
  g.restore();
};
/** one oil barrel, centre (cx, baseY), width w, height h. */
const barrel = (p, cx, baseY, w, h, body, band, top) => {
  const g = p.g;
  p.ell(cx, baseY + 8, w * 0.62, 10, "#00000033", 0);
  p.poly(rrect(cx - w / 2, baseY - h, cx + w / 2, baseY, 10), body, 8);
  p.poly(rrect(cx - w / 2, baseY - h, cx + w / 2, baseY, 10), null, 0);
  g.fillStyle = band;
  g.fillRect(cx - w / 2 + 4, baseY - h * 0.72, w - 8, 10);
  g.fillRect(cx - w / 2 + 4, baseY - h * 0.30, w - 8, 10);
  p.ell(cx, baseY - h, w * 0.5, 12, top, 7);
  g.fillStyle = "#ffffff2e"; g.fillRect(cx - w * 0.28, baseY - h + 14, w * 0.16, h - 28);
};
/** one ship, side view, hull centre (cx, cy), length L, dir 1 = bow right, -1 = bow left.
    The mast is a thin rect: a p.line's ink halo turns a short mast into a fat pill.
    The wake trails BEHIND the stern (it was drawn ahead of the bow). */
const shipSide = (p, cx, cy, L, hull, deck, dir = 1) => {
  const H = L * 0.32, d = dir || 1;
  const rr = (x0, y0, x1, y1, r) => rrect(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1), r);
  // trailing wake (behind the stern)
  p.ell(cx - d * L * 0.55, cy + H * 0.5, L * 0.30, 5, "#dfe8ff55", 0);
  // hull: bow at +d*L/2
  p.poly([[cx - d * L / 2, cy - H * 0.55], [cx + d * L / 2, cy - H * 0.55], [cx + d * L * 0.42, cy + H * 0.45], [cx - d * L * 0.38, cy + H * 0.45]], hull, 7);
  // deck line
  p.line([[cx - d * L * 0.46, cy - H * 0.55], [cx + d * L * 0.46, cy - H * 0.55]], "#8a919a", 4);
  // bridge near the stern + two lit windows
  p.poly(rr(cx - d * L * 0.18, cy - H * 1.15, cx + d * L * 0.12, cy - H * 0.55, 4), deck, 6);
  p.ell(cx - d * L * 0.22, cy - H * 0.86, 4, 4, "#ffd9a0", 0);
  p.ell(cx - d * L * 0.12, cy - H * 0.86, 4, 4, "#ffd9a0", 0);
  // funnel
  p.poly(rr(cx + d * L * 0.14, cy - H * 0.95, cx + d * L * 0.28, cy - H * 0.55, 4), "#c03028", 5);
  // thin mast rising from the bridge top
  const mx = cx - d * L * 0.15;
  p.poly(rrect(mx - 3, cy - H * 1.78, mx + 3, cy - H * 1.15, 2), "#2b2b33", 4);
  p.ell(mx, cy - H * 1.78, 4, 4, "#2b2b33", 0);
};
/** one tanker, side view: long low brown hull — distinct from the grey warships. */
const shipTanker = (p, cx, cy, L, dir = 1) => {
  const H = L * 0.32, d = dir || 1;
  p.ell(cx - d * L * 0.55, cy + H * 0.5, L * 0.30, 5, "#dfe8ff55", 0);
  p.poly([[cx - d * L / 2, cy - H * 0.4], [cx + d * L / 2, cy - H * 0.4], [cx + d * L * 0.44, cy + H * 0.45], [cx - d * L * 0.44, cy + H * 0.45]], "#8a5a30", 6);
  p.line([[cx - d * L * 0.46, cy - H * 0.4], [cx + d * L * 0.46, cy - H * 0.4]], "#a06a38", 4);
  p.ell(cx - d * L * 0.25, cy - H * 0.15, 7, 5, "#6a4520", 0);
  p.ell(cx, cy - H * 0.15, 7, 5, "#6a4520", 0);
  p.ell(cx + d * L * 0.25, cy - H * 0.15, 7, 5, "#6a4520", 0);
  // small bridge tower at the stern
  const bx0 = cx - d * L * 0.48, bx1 = cx - d * L * 0.36;
  p.poly(rrect(Math.min(bx0, bx1), cy - H * 1.1, Math.max(bx0, bx1), cy - H * 0.4, 3), "#f0ead8", 4);
};
/** dashed U-turn wake arc, to the right of a ship that just turned (bow now left). */
const uturnWake = (p, cx, cy, L) => {
  const g = p.g;
  g.save(); g.setLineDash([10, 8]); g.strokeStyle = "#dfe8ff"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.arc(cx + L * 0.5 + 20, cy, 55, -1.35, 1.35); g.stroke(); g.restore();
};
/** one missile on a launcher rail, nose up-right, centre (cx, cy), length L. */
const missileDiag = (p, cx, cy, L, ang = -0.5) => {
  const g = p.g; g.save(); g.translate(cx, cy); g.rotate(ang);
  p.poly([[-L / 2, -9], [L / 2 - 18, -9], [L / 2 + 12, 0], [L / 2 - 18, 9], [-L / 2, 9]], "#d8dce2", 5);
  p.poly([[L / 2 - 18, -9], [L / 2 + 12, 0], [L / 2 - 18, 9]], "#a32e2e", 4);
  p.poly([[-L / 2 + 6, -9], [-L / 2 - 8, -22], [-L / 2 - 2, -9]], "#8a8f96", 4);
  p.poly([[-L / 2 + 6, 9], [-L / 2 - 8, 22], [-L / 2 - 2, 9]], "#8a8f96", 4);
  g.fillStyle = "#ffb46c"; g.beginPath(); g.arc(-L / 2 - 6, 0, 11, 0, Math.PI * 2); g.fill();
  g.restore();
};
/** night-sea panel: dark sky + water with glints. */
const nightSea = (p) => {
  panelFrame(p, "#0e1424");
  panelClip(p);
  const g = p.g;
  g.fillStyle = "#16324a"; g.fillRect(PANEL.x0, 430, PANEL.x1 - PANEL.x0, PANEL.y1 - 430);
  g.fillStyle = "#dfe8ff";
  for (const [x, y, r] of [[120, 230, 3], [260, 200, 4], [420, 240, 3], [180, 320, 3], [360, 300, 4], [480, 340, 3]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#8fa8ff88"; g.lineWidth = 5; g.lineCap = "round";
  for (const [x, y, w] of [[110, 520, 70], [300, 600, 90], [420, 700, 70], [180, 760, 80]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); }
  g.restore();
};

/** 5 oil barrels, the first one gold — "one in five". */
export const fxBarrels5 = (p) => {
  const g = p.g; g.save();
  panelFrame(p, "#1e2a3a");
  panelClip(p);
  g.fillStyle = "#2a2a34"; g.fillRect(PANEL.x0, 700, PANEL.x1 - PANEL.x0, PANEL.y1 - 700);
  // gold glow behind the first barrel — inside the clip, so it cannot spill past the panel edge
  g.save(); g.globalAlpha = 0.28; p.ell(108, 550, 95, 190, "#e8a020", 0); g.restore();
  g.restore();
  barrel(p, 108, 700, 78, 300, "#e8a020", "#b07810", "#f8c040");
  barrel(p, 204, 700, 78, 300, "#4a6a8a", "#2a4a6a", "#6a8aaa");
  barrel(p, 300, 700, 78, 300, "#4a6a8a", "#2a4a6a", "#6a8aaa");
  barrel(p, 396, 700, 78, 300, "#4a6a8a", "#2a4a6a", "#6a8aaa");
  barrel(p, 492, 700, 78, 300, "#4a6a8a", "#2a4a6a", "#6a8aaa");
  // sparkle over the gold barrel
  p.poly([[108, 330], [118, 356], [108, 382], [98, 356]], "#ffd970", 4);
  p.poly([[86, 356], [108, 366], [130, 356], [108, 346]], "#ffd970", 4);
  g.restore();
};
/** convoy of n ships on the night sea (n=9: two rows, busy lane; n=2: two big ships, empty lane). */
export const fxShipConvoy = (p, n = 2) => {
  const g = p.g; g.save();
  nightSea(p);
  if (n >= 6) {
    // two staggered rows with real gaps between hulls (L < spacing, so no merged-barge look)
    for (let i = 0; i < 5; i++) shipSide(p, 105 + i * 95, 470, 90, "#5a5f66", "#3a3f46");
    for (let i = 0; i < 4; i++) shipSide(p, 125 + i * 120, 690, 115, "#6a6f76", "#3a3f46");
  } else {
    shipSide(p, 190, 560, 210, "#6a6f76", "#3a3f46");
    shipSide(p, 420, 660, 190, "#5a5f66", "#3a3f46");
  }
  g.restore();
};
/** warship line blocking the lane; a tanker turns away behind a dashed red blockade line. */
export const fxBlockade = (p) => {
  const g = p.g; g.save();
  nightSea(p);
  // tanker behind the line, already turned away (bow left), its U-turn wake arcing back right
  uturnWake(p, 400, 470, 150);
  shipTanker(p, 400, 470, 150, -1);
  // warship line guarding the lane
  shipSide(p, 150, 620, 175, "#5a5f66", "#3a3f46");
  shipSide(p, 310, 650, 185, "#6a6f76", "#3a3f46");
  shipSide(p, 465, 620, 175, "#5a5f66", "#3a3f46");
  g.restore();
};
/** three merchant ships with U-turn wakes — turned back by the warships. */
export const fxShipsTurn = (p) => {
  const g = p.g; g.save();
  nightSea(p);
  // upright ships, already turned around (bow left) — the U-wake behind each shows the turn;
  // a 20-degree list reads as capsizing, not turning.
  for (const [cx, cy, L] of [[170, 500, 165], [330, 630, 165], [400, 480, 140]]) {
    uturnWake(p, cx, cy, L);
    shipSide(p, cx, cy, L, "#6a6f76", "#3a3f46", -1);
  }
  g.restore();
};
/** five ships in a row; the middle one lists with smoke — disabled at sea. */
export const fxShipsDisabled = (p) => {
  const g = p.g; g.save();
  nightSea(p);
  // five ships with real gaps (L 85 < spacing 95); the middle one lists, its smoke
  // small puffs hugging the deck instead of a giant cloud floating in the sky.
  for (let i = 0; i < 5; i++) {
    const cx = 105 + i * 95;
    if (i === 2) {
      g.save(); g.translate(cx, 610); g.rotate(0.24);
      shipSide(p, 0, 0, 85, "#6a6f76", "#3a3f46");
      g.restore();
      p.ell(cx + 6, 560, 15, 12, "#9aa0a8", 0);
      p.ell(cx + 16, 538, 18, 14, "#9aa0a8", 0);
      p.ell(cx + 28, 518, 13, 11, "#9aa0a8", 0);
    } else {
      shipSide(p, cx, 610, 85, "#6a6f76", "#3a3f46");
    }
  }
  g.restore();
};
/** one explosion burst: jagged flame blob + pale core + small smoke puffs — never a sun with rays. */
const burst = (p, cx, cy, r) => {
  const pts = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const rr = r * (0.82 + ((i * 37) % 10) / 10 * 0.35);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  p.poly(pts, "#ff7a2a", 5);
  p.ell(cx, cy, r * 0.62, r * 0.62, "#ffb46c", 4);
  p.ell(cx, cy, r * 0.34, r * 0.34, "#fff3b0", 0);
  p.ell(cx - r * 0.25, cy - r * 1.05, r * 0.22, r * 0.18, "#6a6a72", 0);
  p.ell(cx + r * 0.15, cy - r * 1.3, r * 0.26, r * 0.2, "#6a6a72", 0);
  // ground fire where the burst hit the base
  p.ell(cx, 705, r * 0.55, 10, "#ff7a2a", 0);
  p.ell(cx, 700, r * 0.35, 7, "#ffb46c", 0);
};
/** three fireball bursts over the base at dusk. */
export const fxTripleStrike = (p) => {
  const g = p.g; g.save();
  panelFrame(p, "#2a1a3a");
  panelClip(p);
  // stars
  g.fillStyle = "#fff8e0";
  for (const [x, y, r] of [[120, 240, 3], [430, 220, 3], [490, 300, 2]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  // soft horizon glow (alpha bands, not a flat stripe)
  g.save(); g.globalAlpha = 0.35; g.fillStyle = "#ff9a4a"; g.fillRect(PANEL.x0, 640, PANEL.x1 - PANEL.x0, 50); g.restore();
  g.save(); g.globalAlpha = 0.18; g.fillStyle = "#ff7a2a"; g.fillRect(PANEL.x0, 610, PANEL.x1 - PANEL.x0, 30); g.restore();
  // base silhouette, lighter than before, with lit windows
  g.fillStyle = "#3a2a3a"; g.fillRect(PANEL.x0, 700, PANEL.x1 - PANEL.x0, PANEL.y1 - 700);
  p.poly(rrect(110, 700, 300, 790, 6), "#453347", 4);
  p.poly(rrect(340, 670, 400, 790, 4), "#453347", 4);
  p.ell(160, 740, 5, 4, "#ffb46c", 0);
  p.ell(200, 740, 5, 4, "#ffb46c", 0);
  p.ell(370, 710, 5, 4, "#ffb46c", 0);
  g.restore();
  burst(p, 190, 520, 58);
  burst(p, 320, 470, 72);
  burst(p, 440, 540, 52);
  g.restore();
};
/** one upright missile on a launcher: thick body + red nose + fins + wheeled base. */
const missileVert = (p, cx, baseY, h) => {
  const bw = 30;
  p.poly(rrect(cx - bw / 2, baseY - h, cx + bw / 2, baseY, 6), "#e8e8e8", 5);
  p.poly([[cx - bw / 2, baseY - h], [cx + bw / 2, baseY - h], [cx, baseY - h - 26]], "#c03028", 5);
  p.poly([[cx - bw / 2, baseY - 8], [cx - bw / 2 - 12, baseY + 6], [cx - bw / 2, baseY + 6]], "#3a3f46", 4);
  p.poly([[cx + bw / 2, baseY - 8], [cx + bw / 2 + 12, baseY + 6], [cx + bw / 2, baseY + 6]], "#3a3f46", 4);
  p.poly(rrect(cx - 34, baseY + 4, cx + 34, baseY + 26, 4), "#23262b", 5);
  p.ell(cx - 20, baseY + 32, 9, 9, "#3a3f46", 4);
  p.ell(cx + 20, baseY + 32, 9, 9, "#3a3f46", 4);
};
/** a row of missiles standing on launcher rails — upright, so they read as missiles, not pencils. */
export const fxMissileRow = (p) => {
  const g = p.g; g.save();
  panelFrame(p, "#3a2a4a");
  panelClip(p);
  g.fillStyle = "#2a2a2e"; g.fillRect(PANEL.x0, 700, PANEL.x1 - PANEL.x0, PANEL.y1 - 700);
  g.fillStyle = "#dfe8ff";
  for (const [x, y, r] of [[130, 240, 3], [300, 210, 4], [460, 250, 3]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  g.restore();
  const xs = [110, 200, 290, 380, 470];
  const hs = [270, 310, 285, 320, 265];
  for (let i = 0; i < 5; i++) missileVert(p, xs[i], 690, hs[i]);
  g.restore();
};
/** an intelligence document: paper with text lines + red seal. No words. */
export const fxDocument = (p) => {
  const g = p.g; g.save();
  panelFrame(p, "#6a4a2e");
  panelClip(p);
  g.strokeStyle = "#4a2e1a"; g.lineWidth = 4;
  for (let y = 200; y < 820; y += 46) { g.beginPath(); g.moveTo(80, y); g.lineTo(520, y); g.stroke(); }
  g.restore();
  g.save(); g.translate(300, 500); g.rotate(-0.06);
  p.poly(rrect(-160, -240, 160, 240, 10), "#f0ede6", 10);
  g.fillStyle = "#b8b8b0";
  for (let i = 0; i < 8; i++) { const w = 200 - (i % 3) * 34; g.fillRect(-130, -190 + i * 44, w, 12); }
  g.restore();
  g.strokeStyle = "#a32e2e"; g.lineWidth = 9;
  g.beginPath(); g.arc(400, 650, 46, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(400, 650, 34, 0, Math.PI * 2); g.stroke();
  p.ell(400, 650, 12, 12, "#a32e2e", 0);
  g.restore();
};
/** one missile lying flat: thick body (never a pencil) + red nose + tail fins. */
const missileFlat = (p, cx, cy, L, ang = 0) => {
  const g = p.g, w = 13;
  g.save(); g.translate(cx, cy); g.rotate(ang);
  p.poly([[-L / 2, -w], [L / 2 - 22, -w], [L / 2, 0], [L / 2 - 22, w], [-L / 2, w]], "#e8e8e8", 5);
  p.poly([[L / 2 - 22, -w], [L / 2, 0], [L / 2 - 22, w]], "#c03028", 5);
  p.poly([[-L / 2, -w], [-L / 2 - 14, -w - 12], [-L / 2 - 2, -w]], "#3a3f46", 4);
  p.poly([[-L / 2, w], [-L / 2 - 14, w + 12], [-L / 2 - 2, w]], "#3a3f46", 4);
  g.restore();
};
/** missile production line: conveyor with missiles, one more hanging from a crane hook. */
export const fxMissileLine = (p) => {
  const g = p.g; g.save();
  panelFrame(p, "#4a4a55");
  panelClip(p);
  // floor
  g.fillStyle = "#3a3d44"; g.fillRect(PANEL.x0, 700, PANEL.x1 - PANEL.x0, PANEL.y1 - 700);
  // crane rail across the top (kept low enough to stay in frame)
  p.poly(rrect(60, 300, 540, 328, 6), "#23262b", 4);
  g.restore();
  // thin crane cable + hook, holding a missile by its nose
  p.poly(rrect(297, 328, 303, 420, 2), "#2b2b33", 4);
  g.save(); g.strokeStyle = "#2b2b33"; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.arc(300, 432, 10, 0.3, Math.PI * 1.1); g.stroke(); g.restore();
  // hanging missile: nose at the hook, body below
  p.poly(rrect(287, 445, 313, 575, 6), "#e8e8e8", 5);
  p.poly([[287, 445], [313, 445], [300, 421]], "#c03028", 5);
  p.poly([[287, 569], [275, 583], [287, 583]], "#3a3f46", 4);
  p.poly([[313, 569], [325, 583], [313, 583]], "#3a3f46", 4);
  // conveyor belt with legs + three missiles lying on it
  p.poly(rrect(70, 640, 530, 700, 8), "#2b2b33", 8);
  g.fillStyle = "#3a3f46";
  for (let x = 100; x <= 500; x += 50) { g.beginPath(); g.arc(x, 670, 12, 0, Math.PI * 2); g.fill(); }
  p.poly(rrect(120, 700, 140, 800, 3), "#23262b", 0);
  p.poly(rrect(460, 700, 480, 800, 3), "#23262b", 0);
  for (const cx of [140, 290, 440]) {
    missileFlat(p, cx, 620, 110, -0.06);
    p.poly(rrect(cx - 20, 632, cx + 20, 640, 3), "#23262b", 0);
  }
  g.restore();
};
/** a warship with a flag flying from the mast. */
export const fxWarshipFlag = (p) => {
  const g = p.g; g.save();
  nightSea(p);
  shipSide(p, 300, 620, 380, "#6a6f76", "#3a3f46");
  // US flag flying from the ship's own mast (mast x = 300 - 380*0.15 = 243, top y ≈ 404)
  g.save(); g.translate(243, 294);
  p.poly([[0, 0], [200, 0], [200, 110], [0, 110]], "#f0ede6", 6);
  g.fillStyle = "#a32e2e";
  for (let i = 0; i < 7; i++) g.fillRect(0, i * 16, 200, 8);
  p.poly([[0, 0], [84, 0], [84, 62], [0, 62]], "#2b4a8a", 0);
  g.fillStyle = "#f7f1de";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { g.beginPath(); g.arc(12 + c * 17, 12 + r * 14, 4, 0, Math.PI * 2); g.fill(); }
  g.restore();
  g.restore();
};
/** the strait from above: two land masses, a narrow blue channel, ships sailing through,
    a gold bracket across the narrowest gap. No words. */
export const fxStraitNarrows = (p) => {
  const g = p.g; g.save();
  panelFrame(p, "#e8e2d0");
  panelClip(p);
  // north land (green) + south land (tan) framing a WIDE blue channel — the channel is the hero
  p.poly([[60, 170], [540, 170], [540, 400], [60, 400]], "#7aa15a", 0);
  p.poly([[60, 640], [540, 640], [540, 830], [60, 830]], "#c8a86a", 0);
  p.poly([[60, 400], [540, 400], [540, 640], [60, 640]], "#4a86c8", 0);
  p.poly([[60, 470], [540, 470], [540, 500], [60, 500]], "#6aa0d8", 0);
  // wavy coastlines
  p.line([[60, 400], [150, 380], [260, 410], [380, 385], [540, 405]], "#2b2b33", 5);
  p.line([[60, 640], [160, 660], [280, 630], [400, 655], [540, 635]], "#2b2b33", 5);
  g.restore();
  // three ships in single file through the channel, grey hulls so they read against the blue
  shipSide(p, 170, 530, 95, "#6a7078", "#3a3f46");
  shipSide(p, 300, 545, 95, "#6a7078", "#3a3f46");
  shipSide(p, 430, 530, 95, "#6a7078", "#3a3f46");
  // small gold bracket marking the narrow gap, across the channel only
  p.poly([[505, 404], [490, 428], [520, 428]], "#f5a623", 4);
  p.poly(rrect(501, 428, 509, 612, 2), "#f5a623", 4);
  p.poly([[505, 636], [490, 612], [520, 612]], "#f5a623", 4);
  g.restore();
};
/** diegetic gas-pump price display: the pump's own LED window shows $93.
    This is a prop, not a card — the price lives on the pump, small and in-world. */
export const fxPriceSign = (p) => {
  const g = p.g; g.save();
  panelFrame(p, "#a8c8e8");
  panelClip(p);
  g.fillStyle = "#3d3d42"; g.fillRect(PANEL.x0, 690, PANEL.x1 - PANEL.x0, PANEL.y1 - 690);
  g.fillStyle = "#7a8a7a"; g.fillRect(PANEL.x0, 660, PANEL.x1 - PANEL.x0, 30);
  g.restore();
  // the pump
  p.poly(rrect(200, 300, 400, 780, 14), "#c03028", 10);
  p.poly(rrect(220, 320, 380, 470, 8), "#f0ede6", 8);
  // LED price window
  p.poly(rrect(236, 340, 364, 440, 6), "#222222", 6);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.font = "900 62px Arial Black, Arial"; g.lineWidth = 4; g.strokeStyle = "#241726";
  g.strokeText("$93", 300, 392); g.fillStyle = "#ffb46c"; g.fillText("$93", 300, 392);
  // hose loop + nozzle
  g.strokeStyle = "#222222"; g.lineWidth = 12; g.lineCap = "round";
  g.beginPath(); g.moveTo(400, 520); g.quadraticCurveTo(452, 560, 430, 640); g.stroke();
  p.poly(rrect(418, 620, 452, 690, 6), "#2b2b33", 6);
  g.restore();
};
/** open wallet with cash fanned out, on a wooden counter. */
export const fxWallet = (p) => {
  const g = p.g; g.save();
  panelFrame(p, "#c8a878");
  panelClip(p);
  g.strokeStyle = "#8a6a3a"; g.lineWidth = 4;
  for (let y = 220; y < 820; y += 64) { g.beginPath(); g.moveTo(60, y); g.lineTo(540, y); g.stroke(); }
  g.restore();
  // bills fanned out of the wallet
  g.save(); g.translate(300, 480);
  for (const [a, x] of [[-0.5, -70], [-0.18, -24], [0.14, 24], [0.46, 70]]) {
    g.save(); g.translate(x, -40); g.rotate(a);
    p.poly(rrect(-42, -110, 42, 10, 6), "#4a8a4a", 8);
    p.ell(0, -50, 16, 26, "#8ac88a", 0);
    g.restore();
  }
  g.restore();
  // the wallet: two leather flaps, open
  p.poly(rrect(130, 480, 470, 700, 18), "#6a3a1a", 10);
  p.poly(rrect(150, 500, 450, 620, 12), "#8a5a2a", 8);
  p.poly(rrect(150, 620, 450, 680, 10), "#5a2e12", 8);
  g.fillStyle = "#2b2b33";
  for (let x = 180; x <= 420; x += 60) { g.fillRect(x, 640, 26, 20); }
  // coins beside the wallet
  p.ell(480, 740, 26, 26, "#e8c860", 7);
  p.ell(440, 758, 20, 20, "#d8b850", 6);
  g.restore();
};

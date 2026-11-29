import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: texM(P.texFlat('#6a4a32', 29), 1, 1), cypress: texM(P.grass(26), 2, 2), pine: texM(P.grass(27), 2, 2), bush: texM(P.grass(28), 2, 2),
  hill: texM(P.texFlat('#7aa64c', 21), 2, 2), hillFar: texM(P.texFlat('#86ad60', 22), 2, 2), mount: texM(P.stone(24, 210, 12, 58), 2, 2), snow: texM(P.texFlat('#f4f6fa', 25), 1, 1),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
// Five sets, one world. OFFICE (0,0,0) — day: desk, 2 chairs, wall calendar, window, plant, rug.
// HOME (45,0,0) — evening: sofa, coffee table, lamp, wall planner, mug.
// BRAINLAB (-45,0,0) — night: scanner machine (white arch + sliding bed), brain model on a
//   pedestal (pink lumpy cluster + red pain-zone overlay, shots 16/19 only), desk with a ball,
//   shelves with jars, tossed ball (shots 17-18, freezes at f1440).
// LIBRARY (-90,0,0) — day: tall shelves with coloured books, reading table, big open book
//   with a "PICKLE" page (shots 21-22 only), chart easel ('guessed'/'reality' only).
// WEEKEND (90,0,0) — golden -> sunset: park bench, tree, path, bushes, clock prop (second
//   hand at 10 seconds; WEEKEND shots only).
// FACTS the pictures must get right: Bohns' library study — people guessed 28% would agree
// to write "pickle" in pen in a library book, reality 64% said yes; Cyberball exclusion lit
// up the same brain areas as physical pain; insinuation anxiety = a no feels like saying
// "I do not trust you"; the awkward moment lasts about ten seconds.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground: one big grass plane under every set (each set adds its own floor on top)
const ground = add(new THREE.PlaneGeometry(400, 260), texM(P.plaster(8), 30, 20, '#7a9a5a'), 0, -0.02, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the #14 sets
const M2 = {
  pole: toon({ color: '#6a6a6a' }),
  fieldGreen: texM(P.grass(6), 10, 10, '#7aa64c'),
  plankFloor: texM(P.planks(1), 2, 2),
  boardCream: texM(P.plaster(8), 1, 1, '#e8dcb8'),
  boardDark: texM(P.plaster(8), 1, 1, '#4a4468'),
  woodDark: toon({ color: '#7a5434' }),
  woodLight: toon({ color: '#a8763e' }),
  bush: texM(P.grass(28), 2, 2),
  palmTrunk: texM(P.texFlat('#6a4a32', 29), 1, 1),
  stone: texM(P.stone(4, 40, 14, 72), 1, 1, '#d8c9a6'),
  lampGlow: toon({ color: '#ffe2a8' }),
  flowerRed: toon({ color: '#c0302c' }),
  flowerYellow: toon({ color: '#f2c230' }),
  hedge: texM(P.grass(6), 4, 4, '#4a7a3a'),
  dirt: texM(P.dirt(7), 6, 6),
  wallCream: texM(P.plaster(8), 3, 2, '#d8cbb0'),
  wallBlue: texM(P.plaster(8), 3, 2, '#7a8698'),
  sofaRed: texM(P.plaster(8), 2, 2, '#a85a4a'),
  sofaCushion: texM(P.plaster(8), 2, 2, '#c0785a'),
  labWhite: texM(P.plaster(8), 1, 1, '#e8e8ea'),
  labFloor: texM(P.cobble(12), 4, 4, '#8a8a9a'),
  brainPink: texM(P.mottle(P.texFlat('#e88a9a'), 41, 1.4), 1, 1),
  windowGlow: texM(P.mottle(P.texFlat('#a8d0e8'), 31, 1.2), 1, 1),
  rugRed: texM(P.mottle(P.texFlat('#a85a4a'), 32, 1.3), 2, 2),
  rugBlue: texM(P.mottle(P.texFlat('#4a6a8a'), 33, 1.3), 2, 2),
};

// wall board with a title + 7-column grid (office calendar / home planner).
// accent = the highlighted cell (the Saturday that got eaten / the plan that got eaten).
function gridBoardCanvas(title, accent) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#2b2b33'; g.font = '900 44px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(title, 256, 40);
  g.strokeStyle = '#8a8078'; g.lineWidth = 3;
  for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(24 + i * 66, 70); g.lineTo(24 + i * 66, 360); g.stroke(); }
  for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(24, 70 + j * 58); g.lineTo(486, 70 + j * 58); g.stroke(); }
  g.fillStyle = accent; g.fillRect(24 + 6 * 66 + 4, 70 + 2 * 58 + 4, 58, 50);
  return c;
}
// open-book page: "PICKLE" written in red pen, slightly slanted, with ruled lines.
function picklePageCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#b8b0a0'; g.lineWidth = 2;
  for (let y = 60; y < 384; y += 48) { g.beginPath(); g.moveTo(30, y); g.lineTo(482, y); g.stroke(); }
  g.save(); g.translate(256, 190); g.rotate(-0.06);
  g.font = '900 92px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#c0302c'; g.fillText('PICKLE', 0, 0);
  g.restore();
  g.strokeStyle = '#c0302c'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(110, 250); g.lineTo(400, 242); g.stroke();
  return c;
}
// park clock face: white dial, ticks, 12/3/6/9 — hour + minute hands near 12,
// the red second hand points at 10 seconds (the 2 on the dial).
function clockFaceCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2b2b33'; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 244, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    g.lineWidth = i % 3 === 0 ? 10 : 5;
    g.beginPath();
    g.moveTo(256 + Math.sin(a) * 210, 256 - Math.cos(a) * 210);
    g.lineTo(256 + Math.sin(a) * 232, 256 - Math.cos(a) * 232);
    g.stroke();
  }
  g.font = '900 44px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b2b33';
  g.fillText('12', 256, 62); g.fillText('6', 256, 450); g.fillText('3', 450, 256); g.fillText('9', 62, 256);
  const hand = (a, len, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(a) * len, 256 - Math.cos(a) * len); g.stroke(); };
  hand(0, 120, 16, '#2b2b33');            // hour hand at 12
  hand(0.1, 180, 10, '#2b2b33');          // minute hand just past 12
  hand(Math.PI / 3, 200, 6, '#c0302c');    // second hand at 10 seconds (the 2)
  g.fillStyle = '#c0302c'; g.beginPath(); g.arc(256, 256, 14, 0, Math.PI * 2); g.fill();
  return c;
}

// easel board (wood frame + cream panel) for FX cards; board centre y = cy.
const easel = (parent, x, z, w, h, cy, mat = M2.boardCream) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(tbox(w + 0.15, h + 0.15, 0.08, 1), M2.woodDark, 0, cy, -0.06, g);
  add(tbox(w, h, 0.1, 1), mat, 0, cy, 0, g);
  for (const s of [-1, 1]) { const leg = add(tbox(0.1, cy - h / 2 + 0.4, 0.1, 1), M2.woodDark, s * (w / 2 - 0.15), (cy - h / 2 + 0.4) / 2, 0.12, g, { cast: false }); leg.rotation.x = 0.12; }
  return g;
};
const bushAt = (parent, x, z, s = 1) => {
  const b = add(new THREE.SphereGeometry(0.7 * s, 10, 8), M2.bush, x, 0.35 * s, z, parent, { cast: false }); b.scale.y = 0.7; return b;
};
const tree = (parent, x, z) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.15, 0.22, 1.6, 6), M2.palmTrunk, 0, 0.8, 0, g);
  const c1 = add(new THREE.ConeGeometry(1.0, 2.2, 8), M2.hedge, 0, 2.4, 0, g); c1.scale.y = 1.2;
  const c2 = add(new THREE.ConeGeometry(0.7, 1.6, 8), M2.hedge, 0, 3.6, 0, g); c2.scale.y = 1.2;
  return g;
};
// office chair: seat + back + 4 legs, facing +z (ry to turn).
const chair = (parent, x, z, ry = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  add(tbox(0.55, 0.08, 0.55, 1), M2.woodDark, 0, 0.45, 0, g);
  add(tbox(0.55, 0.65, 0.08, 1), M2.woodDark, 0, 0.8, -0.26, g);
  for (const [lx, lz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]])
    add(tbox(0.07, 0.45, 0.07, 1), M2.woodDark, lx, 0.22, lz, g, { cast: false });
  return g;
};
// tall library shelf: side boards + 4 shelves of coloured book boxes.
const bookMats = ['#b8322f', '#2e5a8a', '#5d8a3a', '#d9a441', '#6b3c8f', '#c25a7a'].map((c, i) => texM(P.mottle(P.texFlat(c), 50 + i, 1.1), 1, 1));
const shelfUnit = (parent, x, z) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(tbox(0.25, 3.2, 1.0, 1), M2.woodDark, -1.1, 1.6, 0, g);
  add(tbox(0.25, 3.2, 1.0, 1), M2.woodDark, 1.1, 1.6, 0, g);
  for (let s = 0; s < 4; s++) {
    const y = 0.35 + s * 0.8;
    add(tbox(2.2, 0.08, 0.95, 1), M2.woodLight, 0, y, 0, g);
    for (let b = 0; b < 8; b++) {
      const bw = 0.2 + ((b * 7 + s * 3) % 3) * 0.03;
      add(tbox(bw, 0.55 + ((b + s) % 3) * 0.06, 0.7, 1), bookMats[(b + s) % bookMats.length], -0.95 + b * 0.26, y + 0.32, 0, g, { cast: false });
    }
  }
  add(tbox(2.4, 0.1, 1.1, 1), M2.woodDark, 0, 3.25, 0, g);
  return g;
};

// ---------- OFFICE (0,0,0) — day ----------
// local coords: desk (0,0.78,-0.8), chairs (+-1.4,0,-0.6), wall calendar (0.6,2.0,-3.9),
// window (-2.8,2.3,-4.4), plant (-3.2,0,-1.5), rug (0,0,0.8).
const office = new THREE.Group(); office.position.set(0, 0, 0); world.add(office);
const officeFloor = add(new THREE.PlaneGeometry(14, 12), M2.plankFloor, 0, 0.01, -2, office, { cast: false }); officeFloor.rotation.x = -Math.PI / 2;
// back wall + window (bright day glass, wood frame + cross bars)
add(tbox(14, 7.0, 0.2, 2), M2.wallCream, 0, 3.5, -4.5, office, { cast: false });
add(new THREE.PlaneGeometry(1.6, 1.4), M2.windowGlow, -2.8, 2.3, -4.36, office, { cast: false });
for (const [wx, wy, ww, wh] of [[-2.8, 3.05, 1.8, 0.1], [-2.8, 1.55, 1.8, 0.1], [-3.65, 2.3, 0.1, 1.6], [-1.95, 2.3, 0.1, 1.6]])
  add(tbox(ww, wh, 0.06, 1), M2.woodDark, wx, wy, -4.34, office, { cast: false });
add(tbox(0.06, 1.4, 0.05, 1), M2.woodDark, -2.8, 2.3, -4.33, office, { cast: false });
add(tbox(1.6, 0.06, 0.05, 1), M2.woodDark, -2.8, 2.3, -4.33, office, { cast: false });
// wall calendar (Saturday highlighted) — the fxBig "SATURDAY" card floats in front of it in 'cover'
add(tbox(1.4, 1.1, 0.06, 1), M2.woodDark, 0.6, 2.0, -4.42, office);
const calendar = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), toon({ map: P.tex(gridBoardCanvas('SATURDAY', '#c0302c')) }));
calendar.position.set(0.6, 2.0, -4.38); calendar.castShadow = true; calendar.receiveShadow = true; office.add(calendar);
// desk + papers + chairs
add(tbox(2.2, 0.12, 1.0, 1), M2.woodLight, 0, 0.78, -0.8, office);
for (const [lx, lz] of [[-1.0, -1.2], [1.0, -1.2], [-1.0, -0.4], [1.0, -0.4]])
  add(tbox(0.1, 0.78, 0.1, 1), M2.woodDark, lx, 0.39, lz, office, { cast: false });
add(tbox(0.5, 0.02, 0.35, 1), M2.boardCream, -0.5, 0.85, -0.8, office, { cast: false });
add(tbox(0.4, 0.02, 0.3, 1), M2.boardCream, 0.45, 0.85, -0.7, office, { cast: false });
chair(office, -1.4, -0.6, 0.3); chair(office, 1.4, -0.6, -0.3);
// rug + potted plant
const officeRug = add(new THREE.PlaneGeometry(3.2, 2.2), M2.rugRed, 0, 0.02, 0.8, office, { cast: false }); officeRug.rotation.x = -Math.PI / 2;
add(new THREE.CylinderGeometry(0.28, 0.22, 0.45, 10), M2.woodDark, -3.2, 0.22, -1.5, office);
add(new THREE.SphereGeometry(0.55, 10, 8), M2.bush, -3.2, 0.85, -1.5, office, { cast: false });
add(new THREE.SphereGeometry(0.4, 10, 8), M2.bush, -3.2, 1.25, -1.5, office, { cast: false });

// ---------- HOME (45,0,0) — evening ----------
// local coords: sofa (0,0,-1.2), coffee table (0.7,0,0.85) + mug, floor lamp (-1.8,0,-1.0),
// wall planner (-1.6,2.0,-4.4), rug (0,0,0.6).
const home = new THREE.Group(); home.position.set(45, 0, 0); world.add(home);
const homeFloor = add(new THREE.PlaneGeometry(12, 10), M2.plankFloor, 0, 0.01, -2, home, { cast: false }); homeFloor.rotation.x = -Math.PI / 2;
add(tbox(12, 7.0, 0.2, 2), M2.wallCream, 0, 3.5, -4.5, home, { cast: false });
// wall planner (moved to x -3.2: at -1.6 it was half cut at the frame edge in 'tired')
add(tbox(1.4, 1.1, 0.06, 1), M2.woodDark, -3.2, 2.0, -4.42, home);
const planner = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), toon({ map: P.tex(gridBoardCanvas('MY PLANS', '#2e5a8a')) }));
planner.position.set(-3.2, 2.0, -4.38); planner.castShadow = true; planner.receiveShadow = true; home.add(planner);
// sofa: base + back + arms + two cushions
add(tbox(2.0, 0.5, 0.9, 1), M2.sofaRed, 0, 0.25, -1.2, home);
add(tbox(2.0, 0.8, 0.25, 1), M2.sofaRed, 0, 0.75, -1.6, home);
for (const s of [-1, 1]) add(tbox(0.25, 0.35, 0.9, 1), M2.sofaRed, s * 1.0, 0.65, -1.2, home);
add(tbox(0.85, 0.15, 0.8, 1), M2.sofaCushion, -0.5, 0.55, -1.15, home, { cast: false });
add(tbox(0.85, 0.15, 0.8, 1), M2.sofaCushion, 0.5, 0.55, -1.15, home, { cast: false });
// coffee table + mug
add(tbox(1.0, 0.08, 0.6, 1), M2.woodLight, 0.7, 0.4, 0.85, home);
for (const [lx, lz] of [[0.3, 0.6], [1.1, 0.6], [0.3, 1.1], [1.1, 1.1]])
  add(tbox(0.07, 0.4, 0.07, 1), M2.woodDark, lx, 0.2, lz, home, { cast: false });
add(new THREE.CylinderGeometry(0.09, 0.08, 0.16, 10), M2.sofaCushion, 0.45, 0.52, 0.7, home, { cast: false });
// floor lamp (pole + shade + glow bulb)
add(new THREE.CylinderGeometry(0.06, 0.09, 1.6, 8), M2.pole, -1.8, 0.8, -1.0, home, { cast: false });
add(new THREE.ConeGeometry(0.35, 0.4, 10, 1, true), M2.lampGlow, -1.8, 1.75, -1.0, home, { cast: false });
add(new THREE.SphereGeometry(0.12, 8, 6), M2.lampGlow, -1.8, 1.6, -1.0, home, { cast: false });
const homeRug = add(new THREE.PlaneGeometry(3.0, 2.0), M2.rugBlue, 0, 0.02, 0.6, home, { cast: false }); homeRug.rotation.x = -Math.PI / 2;

// ---------- BRAINLAB (-45,0,0) — night ----------
// local coords: brain pedestal (0,0,-2.2) brain y 1.5, scanner arch (0,0,-3.5) + bed,
// desk with ball (1.0,0,-2.0), shelves with jars (-1.9,0,-3.0), minis toss ball at z -1.0.
const brainlab = new THREE.Group(); brainlab.position.set(-45, 0, 0); world.add(brainlab);
const labFloor = add(new THREE.PlaneGeometry(14, 12), M2.labFloor, 0, 0.01, -2, brainlab, { cast: false }); labFloor.rotation.x = -Math.PI / 2;
add(tbox(14, 7.0, 0.2, 2), M2.wallBlue, 0, 3.5, -4.5, brainlab, { cast: false });
// scanner machine: white arch (pillars + half-torus) + bed that slides out (worldState)
const scannerArch = new THREE.Group(); scannerArch.position.set(0, 0, -3.5); brainlab.add(scannerArch);
for (const s of [-1, 1]) add(tbox(0.3, 1.7, 0.5, 1), M2.labWhite, s * 0.95, 0.85, 0, scannerArch);
add(new THREE.TorusGeometry(0.95, 0.2, 10, 20, Math.PI), M2.labWhite, 0, 1.7, 0, scannerArch);
const scannerBed = new THREE.Group(); scannerBed.position.set(0, 0, -3.5); brainlab.add(scannerBed);
add(tbox(0.9, 0.3, 2.4, 1), M2.labWhite, 0, 0.45, 0, scannerBed);
add(tbox(0.8, 0.12, 1.6, 1), M2.boardDark, 0, 0.66, 0, scannerBed, { cast: false });
// brain model on a pedestal: pink lumpy sphere cluster
const brainPedestal = new THREE.Group(); brainPedestal.position.set(0, 0, -2.2); brainlab.add(brainPedestal);
add(new THREE.CylinderGeometry(0.32, 0.42, 1.0, 12), M2.stone, 0, 0.5, 0, brainPedestal);
add(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 12), M2.stone, 0, 1.04, 0, brainPedestal, { cast: false });
const brain = new THREE.Group(); brain.position.set(0, 1.5, 0); brainPedestal.add(brain);
for (const [lx, ly, lz, lr] of [[0, 0, 0, 0.34], [0.26, 0.08, 0.05, 0.26], [-0.26, 0.06, -0.02, 0.26], [0.1, 0.2, -0.12, 0.24], [-0.12, 0.18, 0.1, 0.24], [0.05, -0.05, 0.22, 0.22], [-0.05, -0.02, -0.22, 0.22]])
  add(new THREE.SphereGeometry(lr, 12, 10), M2.brainPink, lx, ly, lz, brain, { cast: false });
// red pain-zone overlay: a shell over the brain, visible in 'brainpain'/'painareas' only
const brainOverlay = new THREE.Mesh(
  new THREE.SphereGeometry(0.52, 16, 12, 0.4, 2.4, 0.5, 1.8),
  new THREE.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
brainOverlay.position.set(0, 1.5, 0); brainOverlay.castShadow = false; brainOverlay.userData.ndSkip = true;
brainPedestal.add(brainOverlay);
// desk with a ball + shelves with jars
add(tbox(1.4, 0.1, 0.8, 1), M2.woodLight, 1.0, 0.75, -2.0, brainlab);
for (const [lx, lz] of [[0.4, -2.3], [1.6, -2.3], [0.4, -1.7], [1.6, -1.7]])
  add(tbox(0.09, 0.75, 0.09, 1), M2.woodDark, lx, 0.37, lz, brainlab, { cast: false });
// desk (ball removed — the tossed ball is the only ball, shots 17-18)
// the tossed ball (shots 17-18 only): worldState arcs it between the two minis, freezes at f1440
const tossBall = add(new THREE.SphereGeometry(0.18, 12, 10), M2.flowerRed, 0, 1.3, -1.0, brainlab, { cast: false });
tossBall.visible = false;
// shelves with jars (against the back wall, left of the brain)
const jarShelf = new THREE.Group(); jarShelf.position.set(-1.9, 0, -3.0); brainlab.add(jarShelf);
add(tbox(0.25, 2.6, 1.2, 1), M2.woodDark, -0.7, 1.3, 0, jarShelf);
add(tbox(0.25, 2.6, 1.2, 1), M2.woodDark, 0.7, 1.3, 0, jarShelf);
const jarCols = ['#7ab8a0', '#c0a0d0', '#d0b070', '#90a8d8'];
for (let s = 0; s < 3; s++) {
  const y = 0.4 + s * 0.8;
  add(tbox(1.5, 0.07, 1.1, 1), M2.woodLight, 0, y, 0, jarShelf);
  for (let j = 0; j < 3; j++) {
    add(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 10), texM(P.mottle(P.texFlat(jarCols[(j + s) % 4]), 60 + j + s, 1.2), 1, 1), -0.45 + j * 0.45, y + 0.25, 0, jarShelf, { cast: false });
    add(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 10), M2.woodDark, -0.45 + j * 0.45, y + 0.48, 0, jarShelf, { cast: false });
  }
}

// ---------- LIBRARY (-90,0,0) — day ----------
// local coords: tall shelves (+-2.6,0,-3.6), reading table (0,0,-1.5),
// big open "PICKLE" book (0,1.03,-1.5, shots 21-22 only), chart easel (0,0,-2.2, shots 23-24 only).
const library = new THREE.Group(); library.position.set(-90, 0, 0); world.add(library);
const libFloor = add(new THREE.PlaneGeometry(12, 10), M2.plankFloor, 0, 0.01, -2, library, { cast: false }); libFloor.rotation.x = -Math.PI / 2;
add(tbox(12, 7.0, 0.2, 2), M2.wallCream, 0, 3.5, -4.5, library, { cast: false });
// tall shelves with coloured books, flanking the back wall
shelfUnit(library, -2.6, -3.6); shelfUnit(library, 2.6, -3.6);
// reading table + small stack of closed books
add(tbox(2.0, 0.1, 1.1, 1), M2.woodLight, 0, 0.78, -1.5, library);
for (const [lx, lz] of [[-0.9, -1.9], [0.9, -1.9], [-0.9, -1.1], [0.9, -1.1]])
  add(tbox(0.09, 0.78, 0.09, 1), M2.woodDark, lx, 0.39, lz, library, { cast: false });
add(tbox(0.5, 0.08, 0.4, 1), bookMats[0], -0.6, 0.87, -1.3, library, { cast: false });
add(tbox(0.45, 0.07, 0.38, 1), bookMats[3], -0.58, 0.94, -1.32, library, { cast: false });
// big open book with the "PICKLE" page (shots 21-22 only); pages tilt up toward the camera
const pickleBook = new THREE.Group(); pickleBook.position.set(0, 1.03, -1.5); pickleBook.rotation.x = 0.45; library.add(pickleBook);
add(tbox(1.5, 0.06, 0.62, 1), M2.woodDark, 0, -0.03, 0, pickleBook, { cast: false });
const pageL = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.55), M2.boardCream);
pageL.rotation.x = -Math.PI / 2; pageL.rotation.z = 0.06; pageL.position.set(-0.37, 0.02, 0); pageL.receiveShadow = true; pickleBook.add(pageL);
const pageR = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.55), toon({ map: P.tex(picklePageCanvas()) }));
pageR.rotation.x = -Math.PI / 2; pageR.rotation.z = -0.06; pageR.position.set(0.37, 0.02, 0); pageR.receiveShadow = true; pickleBook.add(pageR);
// chart easel (guessed/reality shots only)
const chartEasel = easel(library, 0, -2.2, 2.2, 3.4, 2.0);

// ---------- WEEKEND (90,0,0) — golden -> sunset ----------
// local coords: bench (-2,0,-1.5), path (0,0,-2), trees (+-4,0,-5), clock prop (0,1.6,-1.5).
const weekend = new THREE.Group(); weekend.position.set(90, 0, 0); world.add(weekend);
const weekGrass = add(new THREE.PlaneGeometry(20, 14), M2.fieldGreen, 0, 0.01, -2, weekend, { cast: false }); weekGrass.rotation.x = -Math.PI / 2;
const weekPath = add(new THREE.PlaneGeometry(2.2, 10), M2.dirt, 0, 0.02, -2, weekend, { cast: false }); weekPath.rotation.x = -Math.PI / 2;
// park bench: seat + back + legs
add(tbox(1.6, 0.12, 0.6, 1), M2.woodDark, -2, 0.45, -1.5, weekend);
add(tbox(1.6, 0.7, 0.1, 1), M2.woodDark, -2, 0.85, -1.8, weekend);
for (const s of [-1, 1]) add(tbox(0.1, 0.45, 0.5, 1), M2.woodDark, -2 + s * 0.7, 0.22, -1.5, weekend, { cast: false });
// trees + bushes + flowers
tree(weekend, -4, -5); tree(weekend, 4, -5); tree(weekend, 3.5, -1);
bushAt(weekend, -5, -2, 1.0); bushAt(weekend, 5, -2.5, 1.1); bushAt(weekend, -3.5, 1.5, 0.9);
{
  const r = P.rng(56);
  for (let i = 0; i < 8; i++) {
    const x = -6 + r() * 12, z = -1 - r() * 5;
    if (Math.abs(x) < 2.2 && z > -4) continue;
    add(new THREE.SphereGeometry(0.09, 6, 5), i % 2 ? M2.flowerRed : M2.flowerYellow, x, 0.35, z, weekend, { cast: false });
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 4), M2.hedge, x, 0.17, z, weekend, { cast: false });
  }
}
// park clock: post + round face, second hand at 10 seconds (WEEKEND shots only)
const clockProp = new THREE.Group(); clockProp.position.set(0, 0, -1.5); weekend.add(clockProp);
add(new THREE.CylinderGeometry(0.09, 0.12, 1.15, 8), M2.pole, 0, 0.57, 0, clockProp, { cast: false });
const clockBack = add(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 28), M2.woodDark, 0, 1.6, 0, clockProp, { cast: false }); clockBack.rotation.x = Math.PI / 2;
const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), toon({ map: P.tex(clockFaceCanvas()) }));
clockFace.position.set(0, 1.6, 0.06); clockFace.castShadow = true; clockFace.receiveShadow = true; clockProp.add(clockFace);
add(new THREE.TorusGeometry(0.55, 0.05, 8, 28), M2.woodDark, 0, 1.6, 0.06, clockProp, { cast: false });

const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- cards ----------

const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.0 }, contrast: { value: 1.08 }, warm: { value: new THREE.Color(1.03, 1.0, 0.96) }, cool: { value: new THREE.Color(0.96, 1.0, 1.05) },
  lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, contrast; uniform vec3 fogCol, lift, gain, warm, cool; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    // S-curve in GAMMA space: the buffer is linear, and a 0.5 pivot in linear
    // crushes shadows (linear 0.07 is a mid-dark sRGB tone; the pivot sends its
    // green/blue channels negative, so dark walls render pure red). Convert to
    // sRGB, curve, convert back. (Fix 2026-11-28: lamp-lit room rendered (54,0,0).)
    c = max(c, vec3(0.0));
    vec3 sg = pow(c, vec3(1.0/2.2));
    sg = (sg - vec3(.5)) * contrast + vec3(.5);
    c = pow(max(sg, vec3(0.0)), vec3(2.2));                      // S-curve contrast (gamma space)
    float lum = dot(c, vec3(.299,.587,.114));
    c *= mix(cool, warm, smoothstep(.12, .72, lum));            // split-tone: cool shadows, warm highlights
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat ?? 1.0; inkU.contrast.value = L.contrast ?? 1.08;
  inkU.warm.value.set(L.warm || '#fff8f0'); inkU.cool.value.set(L.cool || '#f2f4ff');
  inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ramp01 = (f, a, b) => clamp01((f - a) / (b - a));
const smooth01 = (t) => { t = clamp01(t); return t * t * t * (t * (t * 6 - 15) + 10); };
function worldState(S, f) {
  const W_ = worldAt(f);
  // brain red-overlay: visible in 'brainpain'/'painareas' only, pulsing while lit
  brainOverlay.visible = (S.id === 'brainpain' || S.id === 'painareas');
  if (brainOverlay.visible) brainOverlay.scale.setScalar(1 + 0.08 * Math.sin(f * 0.3));
  // scanner bed slides out during 'scanner', stays out for 'ballstop'/'painareas'
  const slide = S.id === 'scanner' ? smooth01(ramp01(f, 1300, 1395)) : (S.id === 'ballstop' || S.id === 'painareas' ? 1 : 0);
  scannerBed.position.z = -3.5 + slide * 0.9;
  // tossed ball: arcs between the two minis in 'scanner', freezes mid-air at f1440 in 'ballstop'
  // (local coords: brainlab group sits at x -45, so the minis at world -45.8/-44.2 are local -0.8/0.8)
  tossBall.visible = (S.id === 'scanner' || S.id === 'ballstop');
  if (tossBall.visible) {
    const ft = Math.min(f, 1440);
    const ph = (ft - 1295) / 28, u = ph % 1, dir = Math.floor(ph) % 2;
    const bx = dir ? 0.8 - 1.6 * u : -0.8 + 1.6 * u;
    tossBall.position.set(bx, 1.25 + 0.55 * Math.sin(Math.PI * u), -1.0);
  }
  // big "PICKLE" book: only in 'pickleask'/'picklepage' (else it fights the anxiety card in 'fearname')
  pickleBook.visible = (S.id === 'pickleask' || S.id === 'picklepage');
  // chart easel: only in 'guessed'/'reality' (a blank board would pollute the other library shots)
  chartEasel.visible = (S.id === 'guessed' || S.id === 'reality');
  // park clock: only in 'tensec' — in 'twist'/'rest' it sat behind the hero's head like a halo
  clockProp.visible = (S.id === 'tensec');
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}


const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  worldState(S, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;



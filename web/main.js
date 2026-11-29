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
// Five sets, one world. LIVING (0,0,0) — night: sofa, coffee table, lamp, moon window,
//   rug, phone prop with a glowing "GREAT JOB!" screen.
// SAVANNA (45,0,0) — day: dry grass, acacia trees, rocks, a dark cave mouth with glowing
//   eyes, a berry bush with red berries.
// BRAIN (90,0,0) — night-blue: the inside of the head — a giant pink brain cluster, a
//   glowing amber amygdala almond with a brass bell, a pink hippocampus tube, an ink
//   bottle + quill and a glue bottle on side tables.
// STADIUM (-45,0,0) — golden: green field, dirt diamond, tiered stands with a crowd,
//   a big scoreboard reading "FINAL / RED SOX 4 / YANKEES 3", floodlights.
// PARK (135,0,0) — golden -> sunset: bench, path, trees, bushes, flowers, a notebook
//   prop ("3 GOOD THINGS") on an easel, an ice cream cone on the bench.
// FACTS the pictures must get right: the brain weights bad news more heavily than good
// (negativity bias); the amygdala is a small almond-shaped alarm that tells the
// hippocampus to write bad moments down in ink, not pencil; stress hormones act like
// glue; in Kensinger & Schacter 2006, fans of the LOSING team remembered more detail
// than fans of the winners; the payoff is a guard dog barking at shadows — pause, name
// three good things, let the guard dog rest.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground: one big grass plane under every set (each set adds its own floor on top)
const ground = add(new THREE.PlaneGeometry(400, 260), texM(P.plaster(8), 30, 20, '#7a9a5a'), 0, -0.02, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the #16 sets
const M2 = {
  pole: toon({ color: '#6a6a6a' }),
  fieldGreen: texM(P.grass(6), 10, 10, '#7aa64c'),
  savannaGrass: texM(P.grass(6), 10, 10, '#b8a44a'),
  dryDirt: texM(P.dirt(7), 6, 6, '#c09a5a'),
  plankFloor: texM(P.planks(1), 2, 2),
  boardCream: texM(P.plaster(8), 1, 1, '#e8dcb8'),
  boardDark: texM(P.plaster(8), 1, 1, '#4a4468'),
  woodDark: toon({ color: '#7a5434' }),
  woodLight: toon({ color: '#a8763e' }),
  bush: texM(P.grass(28), 2, 2),
  acaciaTop: texM(P.grass(6), 4, 4, '#5d8a3a'),
  palmTrunk: texM(P.texFlat('#6a4a32', 29), 1, 1),
  stone: texM(P.stone(4, 40, 14, 72), 1, 1, '#d8c9a6'),
  mtnTan: texM(P.stone(4, 36, 20, 62), 1, 1, '#b08a5a'),
  rockGrey: texM(P.stone(4, 30, 8, 40), 1, 1, '#6a5a48'),
  lampGlow: toon({ color: '#ffe2a8' }),
  flowerRed: toon({ color: '#c0302c' }),
  flowerYellow: toon({ color: '#f2c230' }),
  hedge: texM(P.grass(6), 4, 4, '#4a7a3a'),
  dirt: texM(P.dirt(7), 6, 6),
  wallCream: texM(P.plaster(8), 3, 2, '#d8cbb0'),
  wallDark: texM(P.plaster(8), 3, 2, '#3a3450'),
  brainWall: texM(P.plaster(8), 3, 2, '#2e2448'),
  sofaRed: texM(P.plaster(8), 2, 2, '#a85a4a'),
  sofaCushion: texM(P.plaster(8), 2, 2, '#c0785a'),
  labWhite: texM(P.plaster(8), 1, 1, '#e8e8ea'),
  labFloor: texM(P.cobble(12), 4, 4, '#8a8a9a'),
  brainFloor: texM(P.cobble(12), 4, 4, '#4a3a5a'),
  brainPink: texM(P.mottle(P.texFlat('#f2a8b8'), 41, 1.4), 1, 1),
  brainPink2: texM(P.mottle(P.texFlat('#e89a9a'), 42, 1.4), 1, 1),
  hippocPink: texM(P.mottle(P.texFlat('#f2a8b8'), 43, 1.3), 1, 1),
  windowGlow: texM(P.mottle(P.texFlat('#a8d0e8'), 31, 1.2), 1, 1),
  moonGlow: texM(P.mottle(P.texFlat('#d8d8f0'), 31, 1.2), 1, 1),
  rugRed: texM(P.mottle(P.texFlat('#a85a4a'), 32, 1.3), 2, 2),
  rugBlue: texM(P.mottle(P.texFlat('#4a6a8a'), 33, 1.3), 2, 2),
  bedBlue: texM(P.plaster(8), 2, 2, '#4a5a8a'),
  pillow: texM(P.plaster(8), 1, 1, '#f7f1de'),
  phoneDark: toon({ color: '#1e1e28' }),
  screenGlow: toon({ color: '#bfe8ff' }),
  brass: toon({ color: '#b08a4a' }),
  almond: toon({ color: '#d9a845' }),
  almondGlow: new THREE.MeshBasicMaterial({ color: '#ffd94a' }),
  eyeGlow: new THREE.MeshBasicMaterial({ color: '#ffe94a' }),
  caveDark: toon({ color: '#1a1218' }),
  berryRed: toon({ color: '#c0302c' }),
  berryLeaf: texM(P.grass(28), 2, 2, '#3a6a2a'),
  inkBlue: toon({ color: '#2b2b6a' }),
  glueWhite: toon({ color: '#f2f2f2' }),
  glueOrange: toon({ color: '#d97a2a' }),
  scoreGreen: texM(P.plaster(8), 1, 1, '#1e4a2e'),
  standGrey: texM(P.plaster(8), 2, 2, '#8a8a9a'),
  standGrey2: texM(P.plaster(8), 2, 2, '#6a6a7a'),
  crowdRed: toon({ color: '#b8322f' }),
  crowdBlue: toon({ color: '#2e4a7a' }),
  crowdYellow: toon({ color: '#d9a441' }),
  crowdWhite: toon({ color: '#f2f2f2' }),
  coneTan: toon({ color: '#d9a441' }),
  icePink: toon({ color: '#f2a8c8' }),
  notebookBlue: texM(P.plaster(8), 1, 1, '#f7f1de'),
  quillWhite: toon({ color: '#f7f1de' }),
};

// phone praise screen: dark card, a big smiling face + stars, and "GREAT JOB!".
function praiseCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#14141e'; g.fillRect(0, 0, 512, 640);
  g.fillStyle = '#2b2b3a'; g.fillRect(24, 24, 464, 420);
  // smiling face: round head + two happy eyes + big open smile
  g.fillStyle = '#fcd116';
  g.beginPath(); g.arc(256, 230, 105, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2b2b33'; g.lineWidth = 8;
  g.beginPath(); g.arc(256, 230, 105, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#2b2b33';
  g.beginPath(); g.arc(218, 205, 13, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(294, 205, 13, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(256, 265, 42, 0.15 * Math.PI, 0.85 * Math.PI); g.fill();
  // little stars around the face
  g.fillStyle = '#ffffff';
  for (const [sx, sy, sr] of [[120, 140, 14], [392, 140, 14], [120, 330, 11], [392, 330, 11]]) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? sr * 0.45 : sr; const px = sx + Math.cos(a) * rr, py = sy + Math.sin(a) * rr; i === 0 ? g.moveTo(px, py) : g.lineTo(px, py); }
    g.closePath(); g.fill();
  }
  g.font = '900 62px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = '#14141e';
  g.strokeText('GREAT JOB!', 256, 520); g.fillStyle = '#ffffff'; g.fillText('GREAT JOB!', 256, 520);
  g.font = '900 28px Arial'; g.fillStyle = '#8a8a9a';
  g.fillText('♥ 10 PEOPLE   💬 42', 256, 590);
  return c;
}
// stadium scoreboard: dark green board, "FINAL" + the 2004 result.
function scoreboardCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#1e4a2e'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#f2e8c8'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 364);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 56px Arial Black, Arial'; g.lineWidth = 8; g.strokeStyle = '#14141e';
  g.strokeText('FINAL', 256, 62); g.fillStyle = '#fcd116'; g.fillText('FINAL', 256, 62);
  g.font = '900 64px Arial Black, Arial'; g.lineWidth = 9;
  g.strokeText('RED SOX 4', 256, 160); g.fillStyle = '#ffffff'; g.fillText('RED SOX 4', 256, 160);
  g.strokeText('YANKEES 3', 256, 250); g.fillStyle = '#ffffff'; g.fillText('YANKEES 3', 256, 250);
  g.font = '900 30px Arial Black, Arial'; g.lineWidth = 7;
  g.strokeText('2004', 256, 330); g.fillStyle = '#fcd116'; g.fillText('2004', 256, 330);
  return c;
}
// notebook page: "3 GOOD THINGS" + three ruled lines; checks appear one by one (n = 0..3).
function notebookCanvas(n) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = '#b8b0a0'; g.lineWidth = 3; g.strokeRect(14, 14, 484, 612);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#241726';
  g.font = '900 52px Arial Black, Arial'; g.lineWidth = 8;
  g.strokeText('3 GOOD', 256, 100); g.fillStyle = '#2b2b33'; g.fillText('3 GOOD', 256, 100);
  g.strokeText('THINGS', 256, 165); g.fillStyle = '#a32e2e'; g.fillText('THINGS', 256, 165);
  const lines = ['SUNSHINE', 'A KIND WORD', 'GOOD COFFEE'];
  lines.forEach((t, i) => {
    const y = 280 + i * 110;
    g.strokeStyle = '#b8b0a0'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(90, y + 30); g.lineTo(430, y + 30); g.stroke();
    g.font = '900 40px Arial Black, Arial'; g.lineWidth = 7; g.strokeStyle = '#241726';
    g.textAlign = 'left'; g.strokeText(t, 110, y); g.fillStyle = '#2b2b33'; g.fillText(t, 110, y);
    g.textAlign = 'center';
    if (i < n) { // green check mark in the box
      g.strokeStyle = '#2e8a3a'; g.lineWidth = 10; g.lineCap = 'round';
      g.beginPath(); g.moveTo(52, y - 4); g.lineTo(66, y + 12); g.lineTo(92, y - 16); g.stroke();
    } else {
      g.strokeStyle = '#b8b0a0'; g.lineWidth = 4;
      g.strokeRect(48, y - 22, 40, 40);
    }
  });
  return c;
}
// small bottle label: one word, coloured band.
function labelCanvas(text, bg, fg) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#241726'; g.lineWidth = 6; g.strokeRect(4, 4, 248, 120);
  g.font = '900 56px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#241726';
  g.strokeText(text, 128, 66); g.fillStyle = fg; g.fillText(text, 128, 66);
  return c;
}

const bushAt = (parent, x, z, s = 1, mat = null) => {
  const b = add(new THREE.SphereGeometry(0.7 * s, 10, 8), mat || M2.bush, x, 0.35 * s, z, parent, { cast: false }); b.scale.y = 0.7; return b;
};
const tree = (parent, x, z) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.15, 0.22, 1.6, 6), M2.palmTrunk, 0, 0.8, 0, g);
  const c1 = add(new THREE.ConeGeometry(1.0, 2.2, 8), M2.hedge, 0, 2.4, 0, g); c1.scale.y = 1.2;
  const c2 = add(new THREE.ConeGeometry(0.7, 1.6, 8), M2.hedge, 0, 3.6, 0, g); c2.scale.y = 1.2;
  return g;
};
// flat-top acacia: trunk + wide flat canopy disc.
const acacia = (parent, x, z, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  add(new THREE.CylinderGeometry(0.14, 0.24, 2.2, 6), M2.palmTrunk, 0, 1.1, 0, g);
  const top = add(new THREE.SphereGeometry(1.5, 12, 8), M2.acaciaTop, 0, 2.5, 0, g); top.scale.y = 0.35;
  const top2 = add(new THREE.SphereGeometry(0.9, 10, 8), M2.acaciaTop, 0.9, 2.7, 0.3, g); top2.scale.y = 0.35;
  return g;
};

// ---------- LIVING (0,0,0) — night ----------
// local coords: sofa (0,0,-1.2), coffee table (1.2,0,-0.2), side table + lamp (-2.2,0,-1.5),
// moon window (-2.8,2.3,-4.4), rug (0,0,0.8), phone prop "GREAT JOB!" (0.35,1.05,0.85).
const living = new THREE.Group(); living.position.set(0, 0, 0); world.add(living);
const livingFloor = add(new THREE.PlaneGeometry(14, 12), M2.plankFloor, 0, 0.01, -2, living, { cast: false }); livingFloor.rotation.x = -Math.PI / 2;
add(tbox(14, 7.0, 0.2, 2), M2.wallDark, 0, 3.5, -4.5, living, { cast: false });
// moon window (pale blue glass, wood frame + cross bars, crescent moon)
add(new THREE.PlaneGeometry(1.6, 1.4), M2.moonGlow, -2.8, 2.3, -4.36, living, { cast: false });
for (const [wx, wy, ww, wh] of [[-2.8, 3.05, 1.8, 0.1], [-2.8, 1.55, 1.8, 0.1], [-3.65, 2.3, 0.1, 1.6], [-1.95, 2.3, 0.1, 1.6]])
  add(tbox(ww, wh, 0.06, 1), M2.woodDark, wx, wy, -4.34, living, { cast: false });
add(tbox(0.06, 1.4, 0.05, 1), M2.woodDark, -2.8, 2.3, -4.33, living, { cast: false });
add(tbox(1.6, 0.06, 0.05, 1), M2.woodDark, -2.8, 2.3, -4.33, living, { cast: false });
add(new THREE.CircleGeometry(0.22, 20), toon({ color: '#f4f6fa' }), -2.5, 2.6, -4.34, living, { cast: false });
// framed picture on the wall (sunset hills) + potted plant — breaks the flat dark wall
{
  const pc = document.createElement('canvas'); pc.width = 256; pc.height = 192;
  const pg = pc.getContext('2d');
  pg.fillStyle = '#ffbe8e'; pg.fillRect(0, 0, 256, 192);
  pg.fillStyle = '#fff0c8'; pg.beginPath(); pg.arc(180, 60, 34, 0, Math.PI * 2); pg.fill();
  pg.fillStyle = '#5d8a3a'; pg.beginPath(); pg.moveTo(0, 192); pg.lineTo(0, 130); pg.lineTo(128, 90); pg.lineTo(256, 140); pg.lineTo(256, 192); pg.fill();
  pg.fillStyle = '#3a6a2a'; pg.beginPath(); pg.moveTo(0, 192); pg.lineTo(0, 160); pg.lineTo(90, 120); pg.lineTo(200, 165); pg.lineTo(256, 150); pg.lineTo(256, 192); pg.fill();
  add(tbox(1.15, 0.9, 0.06, 1), M2.woodDark, 1.8, 2.6, -4.38, living, { cast: false });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), toon({ map: P.tex(pc) }));
  pic.position.set(1.8, 2.6, -4.34); pic.castShadow = true; living.add(pic);
}
add(new THREE.CylinderGeometry(0.22, 0.17, 0.35, 10), M2.sofaRed, 2.8, 0.18, -3.0, living, { cast: false });
{
  const pl1 = add(new THREE.SphereGeometry(0.35, 10, 8), M2.berryLeaf, 2.8, 0.65, -3.0, living, { cast: false }); pl1.scale.y = 1.3;
  const pl2 = add(new THREE.SphereGeometry(0.25, 10, 8), M2.berryLeaf, 2.6, 0.95, -3.0, living, { cast: false }); pl2.scale.y = 1.2;
}
// sofa: base + back + arms + two cushions + two pillows
add(tbox(2.2, 0.35, 1.0, 1), M2.sofaRed, 0, 0.28, -1.2, living);
add(tbox(2.2, 0.75, 0.25, 1), M2.sofaRed, 0, 0.65, -1.65, living);
for (const s of [-1, 1]) add(tbox(0.25, 0.5, 1.0, 1), M2.sofaRed, s * 1.0, 0.45, -1.2, living, { cast: false });
add(tbox(1.0, 0.14, 0.85, 1), M2.sofaCushion, -0.5, 0.52, -1.15, living, { cast: false });
add(tbox(1.0, 0.14, 0.85, 1), M2.sofaCushion, 0.5, 0.52, -1.15, living, { cast: false });
add(tbox(0.45, 0.4, 0.15, 1), M2.pillow, -0.8, 0.7, -1.5, living, { cast: false });
add(tbox(0.45, 0.4, 0.15, 1), M2.pillow, 0.8, 0.7, -1.5, living, { cast: false });
// side table + lamp + book stack + mug
add(tbox(0.7, 0.55, 0.5, 1), M2.woodLight, -2.2, 0.28, -1.5, living);
add(new THREE.CylinderGeometry(0.05, 0.07, 0.5, 8), M2.pole, -2.2, 0.8, -1.5, living, { cast: false });
add(new THREE.ConeGeometry(0.22, 0.28, 10, 1, true), M2.lampGlow, -2.2, 1.15, -1.5, living, { cast: false });
add(new THREE.SphereGeometry(0.08, 8, 6), M2.lampGlow, -2.2, 1.02, -1.5, living, { cast: false });
// coffee table + mug + book
add(tbox(1.2, 0.1, 0.6, 1), M2.woodLight, 1.2, 0.45, -0.2, living);
for (const [lx, lz] of [[0.7, -0.45], [1.7, -0.45], [0.7, 0.05], [1.7, 0.05]])
  add(tbox(0.08, 0.45, 0.08, 1), M2.woodDark, lx, 0.22, lz, living, { cast: false });
add(new THREE.CylinderGeometry(0.08, 0.07, 0.14, 10), M2.sofaCushion, 1.0, 0.57, -0.2, living, { cast: false });
add(tbox(0.35, 0.06, 0.28, 1), M2.boardCream, 1.5, 0.53, -0.25, living, { cast: false });
// rug + slippers
const livingRug = add(new THREE.PlaneGeometry(3.2, 2.2), M2.rugBlue, 0, 0.02, 0.8, living, { cast: false }); livingRug.rotation.x = -Math.PI / 2;
add(tbox(0.28, 0.08, 0.12, 1), M2.sofaRed, -0.9, 0.05, 0.2, living, { cast: false });
add(tbox(0.28, 0.08, 0.12, 1), M2.sofaRed, -0.55, 0.05, 0.25, living, { cast: false });
// HERO PROP — the phone: dark slab + glowing "GREAT JOB!" screen (faces +z, hero behind at z 0.5).
// Small and off to the hero's side so it never covers his face or torso.
const phoneProp = new THREE.Group(); phoneProp.position.set(0.55, 0.95, 0.7); phoneProp.rotation.x = -0.15; living.add(phoneProp);
add(tbox(0.36, 0.66, 0.05, 1), M2.phoneDark, 0, 0, 0, phoneProp);
const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), new THREE.MeshBasicMaterial({ map: P.tex(praiseCanvas()) }));
phoneScreen.position.set(0, 0.05, 0.03); phoneProp.add(phoneScreen);
add(new THREE.CircleGeometry(0.018, 10), M2.phoneDark, 0, -0.29, 0.03, phoneProp, { cast: false });

// ---------- SAVANNA (45,0,0) — day ----------
// local coords: cave mouth (0,0,-3.0) with glowing eyes, berry bush (-1.2,0.6,-1.5),
// acacia trees (+-3.5,0,-4.5), rocks, distant mountains, grass tufts.
const savanna = new THREE.Group(); savanna.position.set(45, 0, 0); world.add(savanna);
const savFloor = add(new THREE.PlaneGeometry(16, 14), M2.savannaGrass, 0, 0.01, -2, savanna, { cast: false }); savFloor.rotation.x = -Math.PI / 2;
const savDirt = add(new THREE.PlaneGeometry(6, 8), M2.dryDirt, 0, 0.02, -1.5, savanna, { cast: false }); savDirt.rotation.x = -Math.PI / 2;
// distant mountains (tan/brown cones — savanna, not grey tents)
for (const [mx, mz, ms] of [[-8, -9, 3.2], [-3, -10, 4.0], [3, -9.5, 3.6], [8, -9, 3.0]]) {
  const mtn = add(new THREE.ConeGeometry(ms, ms * 1.1, 7), M2.mtnTan, mx, ms * 0.5, mz, savanna, { cast: false });
  mtn.scale.y = 1.0;
}
// acacia trees + bushes + rocks + grass tufts (trees close enough to show in WS shots)
acacia(savanna, -1.9, -4.2, 1.0); acacia(savanna, 1.9, -4.2, 0.9); acacia(savanna, 3.2, -1.0, 0.7);
bushAt(savanna, -4.5, -2, 1.0); bushAt(savanna, 5, -2.5, 1.1); bushAt(savanna, -3.5, 1.5, 0.9);
for (const [rx, rz, rs] of [[-2.2, -3.8, 0.5], [2.4, -3.6, 0.4], [-4.2, 0.5, 0.35]]) {
  const rock = add(new THREE.SphereGeometry(rs, 8, 6), M2.rockGrey, rx, rs * 0.5, rz, savanna, { cast: false }); rock.scale.y = 0.7;
}
{
  const r = P.rng(61);
  for (let i = 0; i < 10; i++) {
    const x = -6 + r() * 12, z = -1 - r() * 5;
    if (Math.abs(x) < 2.2 && z > -4) continue;
    add(new THREE.ConeGeometry(0.09, 0.4, 5), M2.hedge, x, 0.2, z, savanna, { cast: false });
  }
}
// CAVE MOUTH — angular rock pillars + lintel + a wide dark opening; glowing eyes inside (danger shots).
const caveGroup = new THREE.Group(); caveGroup.position.set(0, 0, -3.0); savanna.add(caveGroup);
for (const s of [-1, 1]) add(tbox(0.55, 2.3, 0.7, 1), M2.rockGrey, s * 1.0, 1.15, 0, caveGroup);
add(tbox(2.6, 0.55, 0.7, 1), M2.rockGrey, 0, 2.4, 0, caveGroup);
add(new THREE.PlaneGeometry(1.7, 2.1), M2.caveDark, 0, 1.05, -0.2, caveGroup, { cast: false });
const caveEyes = new THREE.Group(); caveEyes.position.set(0, 1.35, 0.0); caveGroup.add(caveEyes);
for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.09, 8, 6), M2.eyeGlow, s * 0.3, 0, 0.02, caveEyes, { cast: false });
caveEyes.visible = false;
// HERO PROP — berry bush: leafy cluster + red berries (kept small: a CU frame is only ~1.3 m wide).
const berryBush = new THREE.Group(); berryBush.position.set(-1.2, 0, -1.5); berryBush.scale.setScalar(0.6); savanna.add(berryBush);
{
  const b1 = add(new THREE.SphereGeometry(0.55, 10, 8), M2.berryLeaf, 0, 0.55, 0, berryBush, { cast: false }); b1.scale.y = 0.85;
  const b2 = add(new THREE.SphereGeometry(0.4, 10, 8), M2.berryLeaf, 0.35, 0.75, 0.15, berryBush, { cast: false }); b2.scale.y = 0.85;
  const b3 = add(new THREE.SphereGeometry(0.35, 10, 8), M2.berryLeaf, -0.35, 0.7, -0.1, berryBush, { cast: false }); b3.scale.y = 0.85;
  const r = P.rng(16);
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, rr = 0.3 + r() * 0.35;
    add(new THREE.SphereGeometry(0.07, 8, 6), M2.berryRed, Math.cos(a) * rr, 0.55 + r() * 0.5, Math.sin(a) * rr * 0.6, berryBush, { cast: false });
  }
}

// ---------- BRAIN (90,0,0) — night-blue ----------
// local coords: giant brain cluster (0,2.4,-3.5), amygdala almond (0.9,1.7,-2.2) + bell,
// hippocampus tube (-0.9,1.6,-2.2), ink table (-0.9,0,-1.0), glue table (0.9,0,-1.0).
const brain = new THREE.Group(); brain.position.set(90, 0, 0); world.add(brain);
const brainFloor = add(new THREE.PlaneGeometry(14, 12), M2.brainFloor, 0, 0.01, -2, brain, { cast: false }); brainFloor.rotation.x = -Math.PI / 2;
add(tbox(14, 7.0, 0.2, 2), M2.brainWall, 0, 3.5, -4.5, brain, { cast: false });
// GIANT BRAIN — a cluster of pink lumps with squiggle tubes on top (kept compact so it
// does not loom over the hero in MS shots).
const brainGroup = new THREE.Group(); brainGroup.position.set(0, 2.7, -3.8); brainGroup.scale.setScalar(0.72); brain.add(brainGroup);
{
  const lumps = [[0, 0, 0, 1.1], [-0.9, -0.2, 0.1, 0.8], [0.9, -0.15, 0.1, 0.8], [0, 0.7, 0, 0.85], [-0.5, 0.5, -0.3, 0.6], [0.5, 0.45, -0.3, 0.6]];
  lumps.forEach(([lx, ly, lz, lr], i) => {
    const lump = add(new THREE.SphereGeometry(lr, 14, 12), i % 2 ? M2.brainPink2 : M2.brainPink, lx, ly, lz, brainGroup, { cast: false });
    lump.scale.y = 0.85;
  });
  for (let i = 0; i < 3; i++) {
    const sq = add(new THREE.TorusGeometry(0.5, 0.09, 8, 16, Math.PI * 1.3), M2.brainPink2, -0.7 + i * 0.7, 0.95, 0.3, brainGroup, { cast: false });
    sq.rotation.set(0.4, 0.3 * i, 0.6 * i);
  }
}
// AMYGDALA — glowing amber almond on a small pedestal, with a brass bell on top.
const amygdalaGroup = new THREE.Group(); amygdalaGroup.position.set(0.55, 1.7, -2.2); brain.add(amygdalaGroup);
add(new THREE.CylinderGeometry(0.16, 0.22, 0.5, 10), M2.woodDark, 0, -0.85, 0, amygdalaGroup, { cast: false });
const almond = add(new THREE.SphereGeometry(0.28, 14, 12), M2.almond, 0, 0, 0, amygdalaGroup);
almond.scale.set(1, 0.62, 0.45); almond.rotation.z = 0.5;
const almondGlow = add(new THREE.SphereGeometry(0.34, 14, 12), M2.almondGlow, 0, 0, -0.02, amygdalaGroup, { cast: false });
almondGlow.scale.set(1, 0.62, 0.3); almondGlow.material.transparent = true; almondGlow.material.opacity = 0.25;
const bellGroup = new THREE.Group(); bellGroup.position.set(0, 0.28, 0); amygdalaGroup.add(bellGroup);
add(new THREE.ConeGeometry(0.10, 0.12, 12, 1, true), M2.brass, 0, 0.04, 0, bellGroup, { cast: false });
add(new THREE.SphereGeometry(0.05, 8, 6), M2.brass, 0, -0.04, 0, bellGroup, { cast: false });
add(new THREE.SphereGeometry(0.02, 6, 4), M2.brass, 0, 0.15, 0, bellGroup, { cast: false });
// HIPPOCAMPUS — a pink curved tube (a seahorse-shaped memory centre).
const hippocampus = add(new THREE.TorusGeometry(0.35, 0.13, 10, 18, Math.PI * 1.25), M2.hippocPink, -0.9, 1.6, -2.2, brain, { cast: false });
hippocampus.rotation.set(0.2, 0.3, 2.2);
// side tables with the ink bottle and the glue bottle
const inkTable = new THREE.Group(); inkTable.position.set(-0.9, 0, -1.0); brain.add(inkTable);
add(tbox(0.7, 0.08, 0.5, 1), M2.woodDark, 0, 0.78, 0, inkTable);
for (const [lx, lz] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]])
  add(tbox(0.06, 0.78, 0.06, 1), M2.woodDark, lx, 0.39, lz, inkTable, { cast: false });
const inkBottle = new THREE.Group(); inkBottle.position.set(0, 0.95, 0); inkTable.add(inkBottle);
add(new THREE.CylinderGeometry(0.11, 0.12, 0.22, 12), M2.inkBlue, 0, 0.05, 0, inkBottle, { cast: false });
add(new THREE.CylinderGeometry(0.04, 0.05, 0.08, 8), M2.inkBlue, 0, 0.2, 0, inkBottle, { cast: false });
const inkLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), toon({ map: P.tex(labelCanvas('INK', '#f7f1de', '#2b2b6a')) }));
inkLabel.position.set(0, 0.05, 0.13); inkBottle.add(inkLabel);
// quill: white feather (thin tilted box + tip) lying on the table
const quill = add(tbox(0.05, 0.4, 0.02, 1), M2.quillWhite, 0.25, 0.86, 0.05, inkTable, { cast: false });
quill.rotation.z = 0.9; quill.rotation.y = 0.4;
const glueTable = new THREE.Group(); glueTable.position.set(0.9, 0, -1.0); brain.add(glueTable);
add(tbox(0.7, 0.08, 0.5, 1), M2.woodDark, 0, 0.78, 0, glueTable);
for (const [lx, lz] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]])
  add(tbox(0.06, 0.78, 0.06, 1), M2.woodDark, lx, 0.39, lz, glueTable, { cast: false });
const glueBottle = new THREE.Group(); glueBottle.position.set(0, 0.98, 0); glueTable.add(glueBottle);
add(new THREE.CylinderGeometry(0.12, 0.13, 0.3, 12), M2.glueWhite, 0, 0.1, 0, glueBottle, { cast: false });
add(new THREE.CylinderGeometry(0.05, 0.07, 0.1, 8), M2.glueOrange, 0, 0.3, 0, glueBottle, { cast: false });
const glueLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), toon({ map: P.tex(labelCanvas('GLUE', '#f2c230', '#2b2b33')) }));
glueLabel.position.set(0, 0.1, 0.14); glueBottle.add(glueLabel);
// sticky glue strands (visible in glue-a / glue-b, grow with the squeeze)
const glueStrands = new THREE.Group(); glueStrands.position.set(0, 0.82, 0.1); glueTable.add(glueStrands);
for (let i = 0; i < 3; i++) {
  const s = add(new THREE.CylinderGeometry(0.015, 0.02, 0.3, 6), M2.glueWhite, -0.08 + i * 0.08, -0.1, 0, glueStrands, { cast: false });
  s.rotation.z = (i - 1) * 0.15;
}
glueStrands.visible = false;

// ---------- STADIUM (-45,0,0) — golden ----------
// local coords: scoreboard (0,2.2,-3.5), stands (0,0,-5.5), field, floodlights (+-4,0,-4).
const stadium = new THREE.Group(); stadium.position.set(-45, 0, 0); world.add(stadium);
const field = add(new THREE.PlaneGeometry(20, 14), M2.fieldGreen, 0, 0.01, -2, stadium, { cast: false }); field.rotation.x = -Math.PI / 2;
const diamond = add(new THREE.CircleGeometry(2.2, 24), M2.dirt, 0, 0.02, -1.5, stadium, { cast: false }); diamond.rotation.x = -Math.PI / 2;
add(new THREE.CircleGeometry(0.5, 16), M2.dirt, 0, 0.03, -1.5, stadium, { cast: false }).rotation.x = -Math.PI / 2;
// tiered stands behind the field + a crowd of coloured dots
for (let t = 0; t < 3; t++) {
  add(tbox(12, 0.9, 1.2, 1), t % 2 ? M2.standGrey2 : M2.standGrey, 0, 0.45 + t * 0.9, -5.5 - t * 1.1, stadium, { cast: false });
}
{
  const r = P.rng(24), mats = [M2.crowdRed, M2.crowdBlue, M2.crowdYellow, M2.crowdWhite];
  for (let t = 0; t < 3; t++) for (let i = 0; i < 22; i++) {
    const x = -5.5 + (i % 11) * 1.1 + (t % 2) * 0.5;
    add(new THREE.SphereGeometry(0.16, 6, 5), mats[(i + t * 3) % 4], x, 1.0 + t * 0.9, -5.5 - t * 1.1, stadium, { cast: false });
  }
}
// HERO PROP — the scoreboard: dark green board with the 2004 result.
const scoreboard = new THREE.Group(); scoreboard.position.set(0, 2.2, -3.5); stadium.add(scoreboard);
add(tbox(2.6, 1.9, 0.12, 1), M2.woodDark, 0, 0, 0, scoreboard, { cast: false });
const scoreFace = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), toon({ map: P.tex(scoreboardCanvas()) }));
scoreFace.position.set(0, 0, 0.07); scoreFace.castShadow = true; scoreboard.add(scoreFace);
for (const s of [-1, 1]) add(tbox(0.12, 2.2, 0.12, 1), M2.pole, s * 1.1, -1.9, 0, scoreboard, { cast: false });
// floodlight poles
for (const s of [-1, 1]) {
  add(new THREE.CylinderGeometry(0.09, 0.12, 5.5, 8), M2.pole, s * 4, 2.75, -4, stadium, { cast: false });
  add(tbox(0.9, 0.5, 0.15, 1), M2.lampGlow, s * 4, 5.6, -4, stadium, { cast: false });
}

// ---------- PARK (135,0,0) — golden -> sunset ----------
// local coords: bench (-2,0,-1.5), path (0,0,-2), trees (+-4,0,-5), notebook easel (0,0,-1.5),
// ice cream cone on the bench (0.4,0.9,-1.3).
const park = new THREE.Group(); park.position.set(135, 0, 0); world.add(park);
const parkGrass = add(new THREE.PlaneGeometry(20, 14), M2.fieldGreen, 0, 0.01, -2, park, { cast: false }); parkGrass.rotation.x = -Math.PI / 2;
const parkPath = add(new THREE.PlaneGeometry(2.2, 10), M2.dirt, 0, 0.02, -2, park, { cast: false }); parkPath.rotation.x = -Math.PI / 2;
// park bench: seat + back + legs
add(tbox(1.6, 0.12, 0.6, 1), M2.woodDark, -2, 0.45, -1.5, park);
add(tbox(1.6, 0.7, 0.1, 1), M2.woodDark, -2, 0.85, -1.8, park);
for (const s of [-1, 1]) add(tbox(0.1, 0.45, 0.5, 1), M2.woodDark, -2 + s * 0.7, 0.22, -1.5, park, { cast: false });
// trees + bushes + flowers
tree(park, -4, -5); tree(park, 4, -5); tree(park, 3.5, -1);
bushAt(park, -5, -2, 1.0); bushAt(park, 5, -2.5, 1.1); bushAt(park, -3.5, 1.5, 0.9);
{
  const r = P.rng(56);
  for (let i = 0; i < 8; i++) {
    const x = -6 + r() * 12, z = -1 - r() * 5;
    if (Math.abs(x) < 2.2 && z > -4) continue;
    add(new THREE.SphereGeometry(0.09, 6, 5), i % 2 ? M2.flowerRed : M2.flowerYellow, x, 0.35, z, park, { cast: false });
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 4), M2.hedge, x, 0.17, z, park, { cast: false });
  }
}
// HERO PROP — notebook "3 GOOD THINGS" on a small easel (checks appear one by one).
const notebookEasel = new THREE.Group(); notebookEasel.position.set(0, 0, -1.5); park.add(notebookEasel);
add(tbox(0.9, 1.15, 0.06, 1), M2.woodDark, 0, 1.05, -0.06, notebookEasel, { cast: false });
for (const s of [-1, 1]) { const leg = add(tbox(0.08, 0.7, 0.08, 1), M2.woodDark, s * 0.3, 0.35, 0.1, notebookEasel, { cast: false }); leg.rotation.x = 0.12; }
const notebookTex = [0, 1, 2, 3].map((n) => P.tex(notebookCanvas(n)));
const notebookBoard = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), toon({ map: notebookTex[0] }));
notebookBoard.position.set(0, 1.05, 0.0); notebookBoard.castShadow = true; notebookBoard.receiveShadow = true; notebookEasel.add(notebookBoard);
notebookEasel.visible = false;
// ice cream cone on the bench (summer shots only)
const iceCream = new THREE.Group(); iceCream.position.set(-1.6, 0.62, -1.3); park.add(iceCream);
add(new THREE.ConeGeometry(0.09, 0.22, 10), M2.coneTan, 0, 0, 0, iceCream, { cast: false }).rotation.x = Math.PI;
add(new THREE.SphereGeometry(0.1, 10, 8), M2.icePink, 0, 0.16, 0, iceCream, { cast: false });
add(new THREE.SphereGeometry(0.03, 6, 5), M2.berryRed, 0, 0.26, 0, iceCream, { cast: false });
iceCream.visible = false;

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
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const ramp01 = (f, a, b) => clamp01((f - a) / (b - a));
  // ---- amygdala: gentle pulse always; stronger + bell rings in the alarm shots
  const ringing = ['amygdala-a', 'amygdala-b'].includes(S.id) || (S.id === 'hurts' && f >= 1115) || S.id === 'careful';
  const pulse = 1 + (ringing ? 0.10 : 0.05) * Math.sin(f * 0.25);
  amygdalaGroup.scale.setScalar(pulse);
  bellGroup.rotation.z = ringing ? Math.sin(f * 0.8) * 0.35 : 0;
  almondGlow.material.opacity = ringing ? 0.35 + 0.15 * Math.sin(f * 0.4) : 0.25;
  // ---- cave eyes: glow in the danger shots, brighter in the fear close-up
  caveEyes.visible = ['danger-a', 'danger-b'].includes(S.id);
  if (caveEyes.visible) caveEyes.scale.setScalar(S.id === 'danger-b' ? 1.4 : 1.0);
  // ---- glue: bottle squeezes in 'glue-a', strands appear in 'glue-a'/'glue-b'
  glueStrands.visible = ['glue-a', 'glue-b'].includes(S.id);
  if (S.id === 'glue-a') {
    const sq = Math.sin(ramp01(f, 1380, 1400) * Math.PI);
    glueBottle.scale.set(1 + sq * 0.08, 1 - sq * 0.12, 1 + sq * 0.08);
    glueStrands.scale.y = 0.4 + ramp01(f, 1380, 1425) * 0.6;
  } else glueBottle.scale.set(1, 1, 1);
  // ---- notebook: checks appear one by one as the three good things are named
  notebookEasel.visible = (S.id === 'pause-three');
  if (notebookEasel.visible) {
    const n = f < 2425 ? 0 : f < 2435 ? 1 : f < 2445 ? 2 : 3;
    notebookBoard.material.map = notebookTex[n];
    notebookBoard.material.needsUpdate = true;
  }
  // ---- phone: only the hook shot (the critic shot is about the one voice)
  phoneProp.visible = (S.id === 'hook-ten');
  // ---- ice cream: summer shots only
  iceCream.visible = ['summer-a', 'summer-b'].includes(S.id);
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



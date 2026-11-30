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
// Five sets, one world. RUINS (0,0,0) — dusk: broken walls, rubble, a bent
//   streetlamp, memorial candles, a tally wall, the "promise" paper prop.
// TABLE (90,0,0) — warm day: a long table, the peace-plan document
//   ("PEACE PLAN / 10 OCTOBER 2025"), a step-by-step checklist, a torn document,
//   a balance scale (DISARM vs WITHDRAW), a stopped clock, a "4 / 26" scorecard.
// MAP (-45,0,0) — night-blue: a big wall map of the coastal strip with a shaded
//   70% zone and a dashed ceasefire line, a red south arrow, a tally board
//   ("1,700 KILLED SINCE THE CEASEFIRE — GAZA HEALTH MINISTRY").
// GATE (135,0,0) — golden: a checkpoint gate with a striped barrier, a queue of
//   three AID trucks, crates (FOOD / MEDICINE), a tally board that swaps
//   "600 A DAY" -> "~200 A DAY" -> "ABOUT HALF".
// CAMP (-90,0,0) — cold night: rows of white tents, floodwater, falling rain,
//   a lamp-lit tent, a "70,000 TENTS FLOODED" sign.
// FACTS the pictures must get right: ceasefire 10 Oct 2025 under Trump's plan,
// sealed at Sharm El-Sheikh, endorsed by UNSC Res 2803; Gaza's health ministry
// counts nearly 1,700 killed since it began; 18 died in two days at the end of
// November; Katz (26 Nov): disarm or Operation Gideon's Chariots II + another
// evacuation of a million people south; Hamas says it agreed in July to hand
// weapons over step by step as troops pull back; Israel says disarm first,
// withdraw later; the deal promised ~600 aid trucks a day, Gaza's media office
// says only about a third ever got in, Israel's own figures show about half;
// winter storms flooded 70,000 tents; a nine-month-old baby died of the cold;
// five aid groups scored the plan 4 out of 26.
// NO real living person is ever drawn as a character: the officials are generic
// suited figures (diplomat outfit, no likeness), the minister's words appear only
// as a document/stamp, never as a face.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground: one big dirt plane under every set (each set adds its own floor on top)
const ground = add(new THREE.PlaneGeometry(400, 260), texM(P.dirt(7), 30, 20, '#8a7a5a'), 0, -0.02, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the #18 sets
const M2 = {
  pole: toon({ color: '#6a6a6a' }),
  fieldGreen: texM(P.grass(6), 10, 10, '#7aa64c'),
  dryDirt: texM(P.dirt(7), 6, 6, '#c09a5a'),
  mudDark: texM(P.dirt(7), 6, 6, '#5a4a38'),
  plankFloor: texM(P.planks(1), 2, 2),
  boardCream: texM(P.plaster(8), 1, 1, '#e8dcb8'),
  woodDark: toon({ color: '#7a5434' }),
  woodLight: toon({ color: '#a8763e' }),
  tableWood: texM(P.planks(1), 3, 1, '#8a6a44'),
  bush: texM(P.grass(28), 2, 2),
  stone: texM(P.stone(4, 40, 14, 72), 1, 1, '#d8c9a6'),
  rockGrey: texM(P.stone(4, 30, 8, 40), 1, 1, '#6a5a48'),
  rubbleGrey: texM(P.stone(4, 30, 8, 40), 1, 1, '#8a8078'),
  wallBroken: texM(P.plaster(8), 3, 2, '#b8a888'),
  wallDark: texM(P.plaster(8), 3, 2, '#6a5a48'),
  tentWhite: texM(P.plaster(8), 2, 2, '#e8e8e0'),
  tentBlue: texM(P.plaster(8), 2, 2, '#7a9ab8'),
  lampGlow: toon({ color: '#ffe2a8' }),
  roadDirt: texM(P.dirt(7), 8, 8, '#a8885a'),
  gateStripe: toon({ color: '#e8e8e8' }),
  truckWhite: texM(P.plaster(8), 2, 2, '#f0ede4'),
  truckCab: toon({ color: '#3a6a9a' }),
  crateWood: texM(P.planks(1), 1, 1, '#b89058'),
  paperWhite: texM(P.plaster(8), 1, 1, '#f7f1de'),
  darkBoard: texM(P.plaster(8), 1, 1, '#2b2b33'),
  steelGrey: toon({ color: '#7a7a8a' }),
  lampWarm: new THREE.MeshBasicMaterial({ color: '#ffd9a0' }),
  flameMat: new THREE.MeshBasicMaterial({ color: '#ffcf5a' }),
  floodMat: new THREE.MeshBasicMaterial({ color: '#7a9ab8', transparent: true, opacity: 0.55 }),
  rainMat: new THREE.MeshBasicMaterial({ color: '#dfe8f0', transparent: true, opacity: 0.35 }),
  redMat: toon({ color: '#c0302c' }),
  redBasic: new THREE.MeshBasicMaterial({ color: '#e04030' }),
};

// small text plate (one or two words on a dark band).
function textPlateCanvas(text, bg, fg, w = 512, h = 128) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#241726'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
  g.font = '900 56px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = '#241726';
  g.strokeText(text, w / 2, h / 2 + 2); g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 2);
  return c;
}
// the peace-plan document: cream paper, header, date, scribble lines, signatures, red seal.
function peaceDocCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#8a7a5a'; g.lineWidth = 4; g.strokeRect(10, 10, 492, 364);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 52px Arial Black, Arial'; g.lineWidth = 7; g.strokeStyle = '#2b2b33';
  g.strokeText('PEACE PLAN', 256, 52); g.fillStyle = '#2b2b33'; g.fillText('PEACE PLAN', 256, 52);
  g.font = '900 34px Arial'; g.lineWidth = 6;
  g.strokeText('10 OCTOBER 2025', 256, 104); g.fillStyle = '#5a4a3a'; g.fillText('10 OCTOBER 2025', 256, 104);
  g.strokeStyle = '#8a8a7a'; g.lineWidth = 3;
  for (let i = 0; i < 4; i++) { const y = 150 + i * 26; g.beginPath(); g.moveTo(50, y); g.lineTo(462, y); g.stroke(); }
  g.strokeStyle = '#2b2b33'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(60, 300); g.lineTo(200, 300); g.stroke();
  g.beginPath(); g.moveTo(312, 300); g.lineTo(452, 300); g.stroke();
  g.font = '900 22px Arial'; g.fillStyle = '#5a4a3a';
  g.fillText('SIGNED', 130, 330); g.fillText('SIGNED', 382, 330);
  g.strokeStyle = '#c0302c'; g.lineWidth = 6; g.beginPath(); g.arc(256, 250, 34, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#c0302c'; g.font = '900 26px Arial'; g.fillText('SEAL', 256, 250);
  return c;
}
// the step-by-step checklist: three numbered steps, none ticked yet.
function checklistCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#8a7a5a'; g.lineWidth = 4; g.strokeRect(10, 10, 492, 364);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 40px Arial Black, Arial'; g.lineWidth = 7; g.strokeStyle = '#2b2b33';
  g.strokeText('STEP BY STEP', 256, 48); g.fillStyle = '#2b2b33'; g.fillText('STEP BY STEP', 256, 48);
  const rows = ['1. HAND OVER WEAPONS', '2. TROOPS PULL BACK', '3. AID FLOWS IN'];
  g.font = '900 34px Arial'; g.textAlign = 'left';
  rows.forEach((t, i) => {
    const y = 130 + i * 72;
    g.strokeStyle = '#2b2b33'; g.lineWidth = 4; g.strokeRect(46, y - 24, 48, 48);
    g.lineWidth = 6; g.strokeStyle = '#2b2b33';
    g.strokeText(t, 116, y); g.fillStyle = '#2b2b33'; g.fillText(t, 116, y);
  });
  g.textAlign = 'center'; g.font = '900 26px Arial'; g.fillStyle = '#8a4a3a';
  g.fillText('NOTHING TICKED YET', 256, 350);
  return c;
}
// a torn page: two halves with jagged edges (left half / right half canvases).
function tornHalfCanvas(side) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, 256, 384);
  g.strokeStyle = '#8a7a5a'; g.lineWidth = 4; g.strokeRect(6, 6, 244, 372);
  g.strokeStyle = '#8a8a7a'; g.lineWidth = 3;
  for (let i = 0; i < 5; i++) { const y = 70 + i * 44; g.beginPath(); g.moveTo(30, y); g.lineTo(226, y); g.stroke(); }
  // jagged tear edge
  g.strokeStyle = '#2b2b33'; g.lineWidth = 5; g.beginPath();
  const ex = side === 'left' ? 250 : 6;
  g.moveTo(ex, 0);
  for (let y = 0; y <= 384; y += 32) g.lineTo(ex + (side === 'left' ? -14 : 14) * ((y / 32) % 2 ? 1 : 0.4), y);
  g.stroke();
  return c;
}
// the scorecard: five aid groups scored the plan 4 out of 26.
function scorecardCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#2b2b33'; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = '#f2e8c8'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 620);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 40px Arial Black, Arial'; g.lineWidth = 7; g.strokeStyle = '#14141e';
  g.strokeText('AID GROUPS SCORE', 256, 60); g.fillStyle = '#ffffff'; g.fillText('AID GROUPS SCORE', 256, 60);
  g.strokeText('THE PLAN', 256, 112); g.fillStyle = '#ffffff'; g.fillText('THE PLAN', 256, 112);
  g.font = '900 190px Arial Black, Arial'; g.lineWidth = 14;
  g.strokeText('4 / 26', 256, 320); g.fillStyle = '#f2c230'; g.fillText('4 / 26', 256, 320);
  g.font = '900 36px Arial'; g.lineWidth = 7;
  g.strokeText('OUT OF 26 POINTS', 256, 470); g.fillStyle = '#c8c8d8'; g.fillText('OUT OF 26 POINTS', 256, 470);
  g.font = '900 28px Arial'; g.fillStyle = '#8a8a9a';
  g.fillText('FIVE GROUPS, NOVEMBER 2026', 256, 540);
  return c;
}
// the wall map: a stylised coastal strip, ~70% shaded, dashed ceasefire line.
function mapCanvas() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#e8dcb8'; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = '#7a9ab8'; g.fillRect(0, 0, 300, 640); // the sea, left
  g.fillStyle = '#d8c9a6'; g.fillRect(300, 0, 724, 640); // the land, right
  g.strokeStyle = '#5a4a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(300, 0); g.lineTo(300, 640); g.stroke();
  // the strip: a long thin coastal enclave
  g.fillStyle = '#f7f1de'; g.strokeStyle = '#2b2b33'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(340, 60); g.lineTo(520, 60); g.lineTo(500, 580); g.lineTo(360, 580); g.closePath(); g.fill(); g.stroke();
  // the shaded 70% zone (top part of the strip)
  g.fillStyle = 'rgba(192,48,44,0.55)';
  g.beginPath(); g.moveTo(340, 60); g.lineTo(520, 60); g.lineTo(508, 440); g.lineTo(352, 440); g.closePath(); g.fill();
  // dashed ceasefire line
  g.strokeStyle = '#c0302c'; g.lineWidth = 5; g.setLineDash([16, 12]);
  g.beginPath(); g.moveTo(348, 440); g.lineTo(512, 440); g.stroke(); g.setLineDash([]);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 54px Arial Black, Arial'; g.lineWidth = 8; g.strokeStyle = '#2b2b33';
  g.strokeText('GAZA', 430, 130); g.fillStyle = '#2b2b33'; g.fillText('GAZA', 430, 130);
  g.font = '900 46px Arial Black, Arial';
  g.strokeText('70%', 430, 300); g.fillStyle = '#ffffff'; g.fillText('70%', 430, 300);
  g.font = '900 30px Arial';
  g.strokeText('CONTROLLED', 430, 360); g.fillStyle = '#ffffff'; g.fillText('CONTROLLED', 430, 360);
  g.font = '900 30px Arial'; g.lineWidth = 6;
  g.strokeText('CEASEFIRE LINE', 430, 480); g.fillStyle = '#c0302c'; g.fillText('CEASEFIRE LINE', 430, 480);
  g.font = '900 34px Arial'; g.fillStyle = '#2b4a6a';
  g.save(); g.translate(150, 320); g.rotate(-Math.PI / 2); g.fillText('THE SEA', 0, 0); g.restore();
  g.fillStyle = '#5a4a3a'; g.font = '900 30px Arial';
  g.fillText('EGYPT', 760, 560); g.fillText('ISRAEL', 760, 120);
  return c;
}
// the tally board: "1,700 KILLED SINCE THE CEASEFIRE — GAZA HEALTH MINISTRY".
function tallyCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#2b2b33'; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = '#f2e8c8'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 620);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 44px Arial Black, Arial'; g.lineWidth = 8; g.strokeStyle = '#14141e';
  g.strokeText('KILLED SINCE', 256, 70); g.fillStyle = '#ffffff'; g.fillText('KILLED SINCE', 256, 70);
  g.strokeText('THE CEASEFIRE', 256, 122); g.fillStyle = '#ffffff'; g.fillText('THE CEASEFIRE', 256, 122);
  g.font = '900 170px Arial Black, Arial'; g.lineWidth = 14;
  g.strokeText('1,700', 256, 310); g.fillStyle = '#ff6a5a'; g.fillText('1,700', 256, 310);
  g.font = '900 34px Arial'; g.lineWidth = 7;
  g.strokeText('GAZA HEALTH', 256, 470); g.fillStyle = '#c8c8d8'; g.fillText('GAZA HEALTH', 256, 470);
  g.strokeText('MINISTRY', 256, 512); g.fillStyle = '#c8c8d8'; g.fillText('MINISTRY', 256, 512);
  g.font = '900 26px Arial'; g.fillStyle = '#8a8a9a';
  g.fillText('NEARLY, AS OF NOV 2026', 256, 570);
  return c;
}
// the aid tally board: three states — promised / arrived / Israel's own figures.
function aidTallyCanvas(kind) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#2b2b33'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#f2e8c8'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 492);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const head = kind === 'promised' ? 'THE DEAL PROMISED' : kind === 'arrived' ? 'WHAT ARRIVED' : "ISRAEL'S OWN FIGURES";
  const big = kind === 'promised' ? '600' : kind === 'arrived' ? '~200' : 'ABOUT HALF';
  const sub = kind === 'promised' ? 'TRUCKS A DAY' : kind === 'arrived' ? 'TRUCKS A DAY' : 'OF THE PROMISE';
  g.font = '900 40px Arial Black, Arial'; g.lineWidth = 7; g.strokeStyle = '#14141e';
  g.strokeText(head, 256, 70); g.fillStyle = '#ffffff'; g.fillText(head, 256, 70);
  g.font = '900 120px Arial Black, Arial'; g.lineWidth = 12;
  g.strokeText(big, 256, 240); g.fillStyle = kind === 'promised' ? '#7ae8a0' : kind === 'arrived' ? '#ff6a5a' : '#f2c230'; g.fillText(big, 256, 240);
  g.font = '900 40px Arial'; g.lineWidth = 7;
  g.strokeText(sub, 256, 380); g.fillStyle = '#c8c8d8'; g.fillText(sub, 256, 380);
  g.font = '900 26px Arial'; g.fillStyle = '#8a8a9a';
  g.fillText(kind === 'arrived' ? 'GAZA MEDIA OFFICE' : kind === 'cog' ? 'COGAT DATA, HAARETZ' : 'AID PER THE AGREEMENT', 256, 450);
  return c;
}
// the flood sign: "70,000 TENTS FLOODED".
function floodSignCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#2b4a6a'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#f2e8c8'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 364);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 120px Arial Black, Arial'; g.lineWidth = 12; g.strokeStyle = '#14141e';
  g.strokeText('70,000', 256, 130); g.fillStyle = '#ffffff'; g.fillText('70,000', 256, 130);
  g.font = '900 52px Arial Black, Arial'; g.lineWidth = 8;
  g.strokeText('TENTS FLOODED', 256, 250); g.fillStyle = '#f2c230'; g.fillText('TENTS FLOODED', 256, 250);
  g.font = '900 30px Arial'; g.fillStyle = '#c8d8e8';
  g.fillText('WINTER STORMS', 256, 320);
  return c;
}
// the tally wall: rows of tally marks for the payoff ("still counting the dead").
function tallyWallCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#3a3448'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#8a7a5a'; g.lineWidth = 4; g.strokeRect(8, 8, 496, 368);
  g.strokeStyle = '#f2e8c8'; g.lineWidth = 5; g.lineCap = 'round';
  for (let row = 0; row < 4; row++) {
    for (let grp = 0; grp < 4; grp++) {
      const x0 = 40 + grp * 116, y0 = 60 + row * 80;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x0 + k * 18, y0); g.lineTo(x0 + k * 18, y0 + 44); g.stroke(); }
      g.beginPath(); g.moveTo(x0 - 6, y0 + 44); g.lineTo(x0 + 60, y0); g.stroke();
    }
  }
  return c;
}
// the promise paper: a small sheet the hero holds up at the payoff.
function promiseCanvas() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, 256, 320);
  g.strokeStyle = '#8a7a5a'; g.lineWidth = 4; g.strokeRect(8, 8, 240, 304);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 34px Arial Black, Arial'; g.lineWidth = 6; g.strokeStyle = '#2b2b33';
  g.strokeText('CEASEFIRE', 128, 44); g.fillStyle = '#2b2b33'; g.fillText('CEASEFIRE', 128, 44);
  g.strokeStyle = '#8a8a7a'; g.lineWidth = 3;
  for (let i = 0; i < 5; i++) { const y = 100 + i * 30; g.beginPath(); g.moveTo(34, y); g.lineTo(222, y); g.stroke(); }
  g.strokeStyle = '#c0302c'; g.lineWidth = 5; g.beginPath(); g.arc(128, 260, 26, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#c0302c'; g.font = '900 20px Arial'; g.fillText('SEAL', 128, 260);
  return c;
}
// a crate face: "FOOD" or "MEDICINE" stencil on wood.
function crateCanvas(word) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#b89058'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#5a3a24'; g.lineWidth = 8; g.strokeRect(8, 8, 240, 240);
  g.beginPath(); g.moveTo(8, 8); g.lineTo(248, 248); g.moveTo(248, 8); g.lineTo(8, 248); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 44px Arial Black, Arial'; g.lineWidth = 8; g.strokeStyle = '#241726';
  g.strokeText(word, 128, 128); g.fillStyle = '#f7f1de'; g.fillText(word, 128, 128);
  return c;
}
// a truck side: big "AID" on a white cargo box.
function aidSideCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f0ede4'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#8a8a7a'; g.lineWidth = 5; g.strokeRect(8, 8, 496, 240);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 130px Arial Black, Arial'; g.lineWidth = 14; g.strokeStyle = '#2b2b33';
  g.strokeText('AID', 256, 128); g.fillStyle = '#c0302c'; g.fillText('AID', 256, 128);
  return c;
}
// a striped barrier arm (red/white diagonal).
function barrierCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64;
  const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f0ede4' : '#c0302c'; g.fillRect(i * 64, 0, 64, 64); }
  g.strokeStyle = '#241726'; g.lineWidth = 4; g.strokeRect(2, 2, 508, 60);
  return c;
}
// a clock face, hands stopped at twelve (nothing moves).
function clockCanvas() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2b2b33'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#2b2b33';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.arc(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100, 6, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#2b2b33'; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 58); g.stroke();
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 78); g.stroke();
  return c;
}

const bushAt = (parent, x, z, s = 1, mat = null) => {
  const b = add(new THREE.SphereGeometry(0.7 * s, 10, 8), mat || M2.bush, x, 0.35 * s, z, parent, { cast: false }); b.scale.y = 0.7; return b;
};
const tree = (parent, x, z) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.15, 0.22, 1.6, 6), M2.woodDark, 0, 0.8, 0, g);
  const c1 = add(new THREE.ConeGeometry(1.0, 2.2, 8), M2.bush, 0, 2.4, 0, g); c1.scale.y = 1.2;
  const c2 = add(new THREE.ConeGeometry(0.7, 1.6, 8), M2.bush, 0, 3.6, 0, g); c2.scale.y = 1.2;
  return g;
};
// a tent: a 4-sided pyramid (white canvas) + a dark doorway triangle on the front.
const tentAt = (parent, x, z, s = 1, mat = null) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const py = add(new THREE.ConeGeometry(1.0 * s, 1.5 * s, 4), mat || M2.tentWhite, 0, 0.75 * s, 0, g);
  py.rotation.y = Math.PI / 4; // 4-sided cone: faces then point at +-x / +-z
  // doorway: a dark plane leaning back at the pyramid face slope (25 deg)
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.5 * s, 0.7 * s), toon({ color: '#2b2b33' }));
  door.position.set(0, 0.35 * s, 0.55 * s); door.rotation.x = -0.44; g.add(door);
  return g;
};
const rubbleAt = (parent, x, z, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const r1 = add(new THREE.SphereGeometry(0.55 * s, 8, 6), M2.rubbleGrey, 0, 0.12 * s, 0, g, { cast: false }); r1.scale.y = 0.45;
  const r2 = add(new THREE.SphereGeometry(0.4 * s, 8, 6), M2.rockGrey, 0.5 * s, 0.1 * s, 0.2 * s, g, { cast: false }); r2.scale.y = 0.5;
  add(tbox(0.5 * s, 0.18 * s, 0.35 * s, 1), M2.wallBroken, -0.4 * s, 0.1 * s, -0.2 * s, g, { cast: false }).rotation.y = 0.4;
  add(tbox(0.4 * s, 0.14 * s, 0.3 * s, 1), M2.wallDark, 0.2 * s, 0.08 * s, -0.4 * s, g, { cast: false }).rotation.y = -0.3;
  return g;
};

// ---------- RUINS (0,0,0) — dusk ----------
// local coords: broken wall back (-2.5..2.5, z -3.5), rubble piles, bent streetlamp
// (-2.0,0,-1.0), memorial candles (0.9,0,0.2), tally wall (2.2,0,-2.6),
// promise paper prop (0.55,1.15,0.7), tents in the background (-3.5..3.5, z -6).
const ruins = new THREE.Group(); ruins.position.set(0, 0, 0); world.add(ruins);
const ruinsFloor = add(new THREE.PlaneGeometry(14, 12), M2.dryDirt, 0, 0.01, -2, ruins, { cast: false }); ruinsFloor.rotation.x = -Math.PI / 2;
{
  const w1 = add(tbox(3.2, 2.6, 0.3, 2), M2.wallBroken, -2.2, 1.3, -3.5, ruins); w1.rotation.z = 0.03;
  const w2 = add(tbox(2.4, 1.8, 0.3, 2), M2.wallBroken, 1.6, 0.9, -3.5, ruins); w2.rotation.z = -0.05;
  add(tbox(0.9, 1.1, 0.3, 2), M2.wallDark, 0.1, 0.55, -3.5, ruins).rotation.z = 0.12;
  add(tbox(4.5, 0.5, 0.3, 2), M2.wallDark, -0.5, 2.85, -3.5, ruins, { cast: false });
  // a cracked window frame in the tall wall
  add(tbox(0.9, 1.0, 0.1, 1), M2.woodDark, -2.2, 1.7, -3.32, ruins, { cast: false });
  add(new THREE.PlaneGeometry(0.7, 0.8), toon({ color: '#2b2430' }), -2.2, 1.7, -3.26, ruins, { cast: false });
}
rubbleAt(ruins, -1.2, -1.6, 1.2);
rubbleAt(ruins, 1.8, -1.2, 1.0);
rubbleAt(ruins, 0.4, -2.6, 0.8);
rubbleAt(ruins, -2.6, 0.6, 0.9);
bushAt(ruins, 3.2, 0.8, 0.8);
bushAt(ruins, -3.4, -0.6, 0.7);
// bent streetlamp, leaning over the street
const lampPost = new THREE.Group(); lampPost.position.set(-2.0, 0, -1.0); lampPost.rotation.z = 0.16; ruins.add(lampPost);
add(new THREE.CylinderGeometry(0.06, 0.09, 3.4, 8), M2.pole, 0, 1.7, 0, lampPost);
add(tbox(0.7, 0.08, 0.08, 1), M2.pole, 0.35, 3.35, 0, lampPost, { cast: false });
const lampHead = add(new THREE.SphereGeometry(0.12, 10, 8), M2.lampGlow, 0.68, 3.3, 0, lampPost, { cast: false });
// memorial candles: three small candles with flames beside the rubble
const candles = new THREE.Group(); candles.position.set(0.9, 0, 0.2); ruins.add(candles);
for (const [cx, cz, ch] of [[-0.15, 0, 0.22], [0.1, 0.12, 0.3], [0.3, -0.08, 0.18]]) {
  add(new THREE.CylinderGeometry(0.05, 0.05, ch, 8), M2.paperWhite, cx, ch / 2, cz, candles, { cast: false });
  add(new THREE.SphereGeometry(0.045, 8, 6), M2.flameMat, cx, ch + 0.05, cz, candles, { cast: false });
}
// tally wall: a standing board covered in tally marks (payoff shot)
const tallyWall = new THREE.Group(); tallyWall.position.set(2.2, 0, -2.6); tallyWall.rotation.y = -0.15; ruins.add(tallyWall);
add(tbox(0.12, 2.2, 0.12, 1), M2.woodDark, -0.8, 1.1, 0, tallyWall, { cast: false });
add(tbox(0.12, 2.2, 0.12, 1), M2.woodDark, 0.8, 1.1, 0, tallyWall, { cast: false });
const tallyWallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), toon({ map: P.tex(tallyWallCanvas()) }));
tallyWallMesh.position.set(0, 1.5, 0.06); tallyWallMesh.castShadow = true; tallyWall.add(tallyWallMesh);
// background tents, far behind the street
tentAt(ruins, -3.5, -6.5, 1.3);
tentAt(ruins, -1.2, -7.0, 1.1, M2.tentBlue);
tentAt(ruins, 1.4, -6.8, 1.2);
tentAt(ruins, 3.6, -6.2, 1.0, M2.tentBlue);
// the promise paper: held up by the hero in the payoff (shots 27-28)
const paperProp = new THREE.Group(); paperProp.position.set(0.55, 1.15, 0.7); paperProp.rotation.set(-0.2, 0.15, 0.08); ruins.add(paperProp);
const paperMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), toon({ map: P.tex(promiseCanvas()) }));
paperMesh.castShadow = true; paperProp.add(paperMesh);

// ---------- TABLE (90,0,0) — warm day ----------
// local coords: long table (0,0,-0.6), peace document on it (0,0.82,-0.6),
// checklist doc (0.9,0.82,-0.9), torn doc halves (-0.9,0.82,-0.9),
// balance scale (1.6,0,-1.6), stopped clock (-1.8,2.2,-3.2),
// scorecard easel (2.4,0,-2.2). Officials stand behind the table at z -1.6.
const table = new THREE.Group(); table.position.set(90, 0, 0); world.add(table);
const tableFloor = add(new THREE.PlaneGeometry(12, 10), M2.plankFloor, 0, 0.01, -1, table, { cast: false }); tableFloor.rotation.x = -Math.PI / 2;
add(tbox(12, 3.0, 0.2, 2), M2.boardCream, 0, 1.5, -4.2, table, { cast: false });
add(tbox(12, 0.3, 0.2, 2), M2.woodDark, 0, 3.1, -4.2, table, { cast: false });
// the long table: top + four legs + two chairs
add(tbox(3.4, 0.12, 1.3, 1), M2.tableWood, 0, 0.75, -0.6, table);
for (const [lx, lz] of [[-1.55, -1.15], [1.55, -1.15], [-1.55, -0.05], [1.55, -0.05]])
  add(tbox(0.12, 0.75, 0.12, 1), M2.woodDark, lx, 0.38, lz, table, { cast: false });
for (const s of [-1, 1]) {
  add(tbox(0.55, 0.06, 0.5, 1), M2.woodLight, s * 0.4, 0.45, -1.9, table, { cast: false });
  add(tbox(0.55, 0.7, 0.06, 1), M2.woodLight, s * 0.4, 0.8, -2.2, table, { cast: false });
  add(tbox(0.06, 0.45, 0.06, 1), M2.woodDark, s * 0.4 - 0.22, 0.22, -1.9, table, { cast: false });
  add(tbox(0.06, 0.45, 0.06, 1), M2.woodDark, s * 0.4 + 0.22, 0.22, -1.9, table, { cast: false });
}
// the peace-plan document, lying flat on the table
const peaceDoc = new THREE.Group(); peaceDoc.position.set(0, 0.82, -0.6); table.add(peaceDoc);
const peaceDocMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), toon({ map: P.tex(peaceDocCanvas()) }));
peaceDocMesh.rotation.x = -Math.PI / 2; peaceDocMesh.castShadow = true; peaceDoc.add(peaceDocMesh);
// pens beside the document
add(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), M2.woodDark, 0.65, 0.83, -0.35, table, { cast: false }).rotation.z = Math.PI / 2;
add(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), M2.woodDark, -0.65, 0.83, -0.35, table, { cast: false }).rotation.z = Math.PI / 2;
// the step-by-step checklist (shot 13)
const checklist = new THREE.Group(); checklist.position.set(0.95, 0.82, -0.95); checklist.rotation.y = 0.2; table.add(checklist);
const checklistMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.64), toon({ map: P.tex(checklistCanvas()) }));
checklistMesh.rotation.x = -Math.PI / 2; checklistMesh.castShadow = true; checklist.add(checklistMesh);
// the torn document, two halves apart on the table (shots 25-26)
const tornDoc = new THREE.Group(); tornDoc.position.set(-0.95, 0.82, -0.95); table.add(tornDoc);
const tornL = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.64), toon({ map: P.tex(tornHalfCanvas('left')) }));
tornL.rotation.x = -Math.PI / 2; tornL.rotation.z = 0.12; tornL.position.set(-0.3, 0, 0); tornL.castShadow = true; tornDoc.add(tornL);
const tornR = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.64), toon({ map: P.tex(tornHalfCanvas('right')) }));
tornR.rotation.x = -Math.PI / 2; tornR.rotation.z = -0.1; tornR.position.set(0.3, 0, 0.05); tornR.castShadow = true; tornDoc.add(tornR);
// the balance scale: DISARM vs WITHDRAW (shot 15)
const scaleProp = new THREE.Group(); scaleProp.position.set(1.7, 0, -1.7); table.add(scaleProp);
add(new THREE.CylinderGeometry(0.3, 0.35, 0.08, 12), M2.steelGrey, 0, 0.04, 0, scaleProp, { cast: false });
add(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 8), M2.pole, 0, 0.7, 0, scaleProp);
add(tbox(1.1, 0.06, 0.06, 1), M2.pole, 0, 1.32, 0, scaleProp, { cast: false });
for (const s of [-1, 1]) {
  add(tbox(0.02, 0.35, 0.02, 1), M2.pole, s * 0.5, 1.12, 0, scaleProp, { cast: false });
  add(new THREE.CylinderGeometry(0.22, 0.16, 0.06, 12), M2.steelGrey, s * 0.5, 0.92, 0, scaleProp, { cast: false });
}
const scaleLabelL = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.13), toon({ map: P.tex(textPlateCanvas('DISARM', '#2b2b33', '#ffffff')) }));
scaleLabelL.position.set(-0.5, 1.15, 0.06); scaleProp.add(scaleLabelL); // y 1.15: above the table-top sightline so the table never hides the label
const scaleLabelR = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.13), toon({ map: P.tex(textPlateCanvas('WITHDRAW', '#2b2b33', '#ffffff')) }));
scaleLabelR.position.set(0.5, 1.15, 0.06); scaleProp.add(scaleLabelR);
// the stopped clock on the wall (shot 16)
const clockProp = new THREE.Group(); clockProp.position.set(-1.2, 2.3, -4.05); table.add(clockProp); // x -1.2: centred for the nothing-moves camera
const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), toon({ map: P.tex(clockCanvas()) }));
clockFace.castShadow = true; clockProp.add(clockFace);
add(tbox(0.95, 0.95, 0.06, 1), M2.woodDark, 0, 0, -0.04, clockProp, { cast: false });
// the scorecard easel (shot 24)
const scorecard = new THREE.Group(); scorecard.position.set(2.5, 0, -2.4); scorecard.rotation.y = -0.2; table.add(scorecard);
add(tbox(0.1, 2.0, 0.1, 1), M2.woodDark, -0.55, 1.0, 0, scorecard, { cast: false });
add(tbox(0.1, 2.0, 0.1, 1), M2.woodDark, 0.55, 1.0, 0, scorecard, { cast: false });
const scoreMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.45), toon({ map: P.tex(scorecardCanvas()) }));
scoreMesh.position.set(0, 1.35, 0.08); scoreMesh.castShadow = true; scorecard.add(scoreMesh);

// ---------- MAP (-45,0,0) — night-blue ----------
// local coords: big wall map (0,1.9,-3.0), red south arrow on it,
// tally board easel (2.3,0,-2.2), small side table with papers (-2.2,0,-1.5).
const mapset = new THREE.Group(); mapset.position.set(-45, 0, 0); world.add(mapset);
const mapFloor = add(new THREE.PlaneGeometry(12, 10), texM(P.plaster(8), 3, 3, '#3a3450'), 0, 0.01, -1, mapset, { cast: false }); mapFloor.rotation.x = -Math.PI / 2;
add(tbox(12, 3.4, 0.2, 2), texM(P.plaster(8), 3, 2, '#2e3448'), 0, 1.7, -4.2, mapset, { cast: false });
// the big wall map
const wallMap = new THREE.Group(); wallMap.position.set(0, 1.9, -3.9); mapset.add(wallMap);
add(tbox(3.8, 2.5, 0.1, 1), M2.woodDark, 0, 0, -0.06, wallMap, { cast: false });
const wallMapMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.2), toon({ map: P.tex(mapCanvas()) }));
wallMapMesh.castShadow = true; wallMap.add(wallMapMesh);
// the red south arrow on the map (shot 11)
const mapArrow = new THREE.Group(); mapArrow.position.set(0.3, 1.35, -3.8); mapset.add(mapArrow);
add(tbox(0.12, 0.8, 0.04, 1), M2.redMat, 0, 0.25, 0, mapArrow, { cast: false });
const arrowHead = add(new THREE.ConeGeometry(0.22, 0.45, 4), M2.redMat, 0, -0.35, 0, mapArrow, { cast: false });
arrowHead.rotation.x = Math.PI; arrowHead.rotation.y = Math.PI / 4;
// the tally board: "1,700 KILLED SINCE THE CEASEFIRE" (shot 5)
const tallyBoard = new THREE.Group(); tallyBoard.position.set(2.4, 0, -2.2); tallyBoard.rotation.y = -0.25; mapset.add(tallyBoard);
add(tbox(0.1, 2.0, 0.1, 1), M2.woodDark, -0.55, 1.0, 0, tallyBoard, { cast: false });
add(tbox(0.1, 2.0, 0.1, 1), M2.woodDark, 0.55, 1.0, 0, tallyBoard, { cast: false });
const tallyMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.45), toon({ map: P.tex(tallyCanvas()) }));
tallyMesh.position.set(0, 1.35, 0.08); tallyMesh.castShadow = true; tallyBoard.add(tallyMesh);
// side table with a stack of papers + a pointer stick leaning on the wall
add(tbox(0.9, 0.5, 0.6, 1), M2.woodLight, -2.2, 0.25, -1.5, mapset);
add(tbox(0.5, 0.04, 0.4, 1), M2.paperWhite, -2.2, 0.52, -1.5, mapset, { cast: false }).rotation.y = 0.2;
add(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 6), M2.woodLight, -1.4, 0.8, -3.9, mapset, { cast: false }).rotation.z = 0.35;

// ---------- GATE (135,0,0) — golden ----------
// local coords: dirt road along x, gate posts (0,0,-1.5), barrier arm across the road,
// three AID trucks queued at x -4.5 / -2.2 / 0.2 (facing +x toward the gate at x 3),
// crates (2.6,0,0.8), aid tally board (3.4,0,-2.6).
const gate = new THREE.Group(); gate.position.set(135, 0, 0); world.add(gate);
const gateRoad = add(new THREE.PlaneGeometry(16, 5), M2.roadDirt, 0, 0.01, -0.5, gate, { cast: false }); gateRoad.rotation.x = -Math.PI / 2;
const gateGround = add(new THREE.PlaneGeometry(16, 12), M2.dryDirt, 0, 0.005, -1, gate, { cast: false }); gateGround.rotation.x = -Math.PI / 2;
// fence lines running off to both sides of the gate
for (const s of [-1, 1]) {
  add(tbox(0.12, 1.6, 0.12, 1), M2.woodDark, s * 1.4, 0.8, -1.5, gate, { cast: false });
  add(tbox(3.2, 0.08, 0.08, 1), M2.woodDark, s * 3.0, 1.3, -1.5, gate, { cast: false });
  add(tbox(3.2, 0.08, 0.08, 1), M2.woodDark, s * 3.0, 0.7, -1.5, gate, { cast: false });
}
// the gate posts + striped barrier arm (stays down — nothing gets through)
add(tbox(0.3, 2.4, 0.3, 1), M2.steelGrey, 2.6, 1.2, -1.5, gate);
add(tbox(0.3, 2.4, 0.3, 1), M2.steelGrey, 2.6, 1.2, 0.5, gate);
const barrierArm = new THREE.Group(); barrierArm.position.set(2.6, 1.05, -0.5); gate.add(barrierArm);
const barrierMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.22), toon({ map: P.tex(barrierCanvas()) }));
barrierMesh.rotation.y = Math.PI / 2; barrierMesh.castShadow = true; barrierArm.add(barrierMesh);
// three AID trucks queued on the road (side faces +z, toward the camera)
const aidSideTex = P.tex(aidSideCanvas());
const truckAt = (tx, tz) => {
  const g = new THREE.Group(); g.position.set(tx, 0, tz); gate.add(g);
  add(tbox(1.7, 1.3, 1.0, 1), M2.truckWhite, -0.3, 0.95, 0, g);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), toon({ map: aidSideTex }));
  side.position.set(-0.3, 0.95, 0.51); g.add(side);
  add(tbox(0.8, 0.85, 0.95, 1), M2.truckCab, 0.95, 0.72, 0, g);
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.5), toon({ color: '#2b3a4a' }));
  windshield.position.set(1.36, 0.85, 0); windshield.rotation.y = Math.PI / 2; g.add(windshield);
  for (const [wx, wz] of [[-0.9, 0.52], [-0.9, -0.52], [0.9, 0.52], [0.9, -0.52]]) {
    const wh = add(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 12), toon({ color: '#22222a' }), wx, 0.26, wz, g, { cast: false });
    wh.rotation.x = Math.PI / 2;
  }
  return g;
};
truckAt(-5.2, -0.5);
truckAt(-2.6, -0.5);
truckAt(0.0, -0.5);
// crates stacked beside the gate: FOOD / MEDICINE
const crates = new THREE.Group(); crates.position.set(3.4, 0, 1.2); gate.add(crates);
add(tbox(0.6, 0.6, 0.6, 1), M2.crateWood, 0, 0.3, 0, crates);
const crateFood = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), toon({ map: P.tex(crateCanvas('FOOD')) }));
crateFood.position.set(0, 0.3, 0.31); crates.add(crateFood);
add(tbox(0.6, 0.6, 0.6, 1), M2.crateWood, 0.65, 0.3, 0.1, crates);
const crateMed = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), toon({ map: P.tex(crateCanvas('MEDS')) }));
crateMed.position.set(0.65, 0.3, 0.41); crates.add(crateMed);
add(tbox(0.6, 0.6, 0.6, 1), M2.crateWood, 0.3, 0.9, 0.05, crates);
// the aid tally board (swaps texture by shot: promised / arrived / about-half)
const aidTally = new THREE.Group(); aidTally.position.set(4.4, 0, -1.0); aidTally.rotation.y = -0.3; gate.add(aidTally); // z -1.0: in front of the fence line so the rail never crosses the board
add(tbox(0.1, 2.0, 0.1, 1), M2.woodDark, -0.55, 1.0, 0, aidTally, { cast: false });
add(tbox(0.1, 2.0, 0.1, 1), M2.woodDark, 0.55, 1.0, 0, aidTally, { cast: false });
const aidTallyTex = { promised: P.tex(aidTallyCanvas('promised')), arrived: P.tex(aidTallyCanvas('arrived')), cog: P.tex(aidTallyCanvas('cog')) };
const aidTallyMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), toon({ map: aidTallyTex.promised }));
aidTallyMesh.position.set(0, 1.25, 0.08); aidTallyMesh.castShadow = true; aidTally.add(aidTallyMesh);

// ---------- CAMP (-90,0,0) — cold night ----------
// local coords: five tents in two rows, floodwater over the whole camp floor,
// rain streaks falling, a lamp-lit tent (-1.5,0,-1.5), the flood sign (2.6,0,-2.2).
const camp = new THREE.Group(); camp.position.set(-90, 0, 0); world.add(camp);
const campFloor = add(new THREE.PlaneGeometry(14, 12), M2.mudDark, 0, 0.01, -1, camp, { cast: false }); campFloor.rotation.x = -Math.PI / 2;
// floodwater: a translucent sheet over the camp floor (visible in the storm shots)
const floodWater = new THREE.Mesh(new THREE.PlaneGeometry(13, 11), M2.floodMat);
floodWater.rotation.x = -Math.PI / 2; floodWater.position.set(0, 0.05, -1); floodWater.receiveShadow = true; camp.add(floodWater);
// tent rows
tentAt(camp, -3.2, -2.5, 1.25);
tentAt(camp, -0.6, -3.0, 1.15, M2.tentBlue);
tentAt(camp, 2.0, -2.6, 1.25);
tentAt(camp, -2.0, -4.8, 1.1, M2.tentBlue);
tentAt(camp, 0.8, -5.0, 1.2);
// the lamp-lit tent: warm glow at its doorway
const campLamp = new THREE.Group(); campLamp.position.set(-1.5, 0, -1.2); camp.add(campLamp);
tentAt(campLamp, 0, 0, 1.2);
const lampGlowMesh = add(new THREE.SphereGeometry(0.16, 10, 8), M2.lampWarm, 0, 0.45, 0.85, campLamp, { cast: false });
add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), M2.pole, 0.35, 0.25, 0.9, campLamp, { cast: false });
// the flood sign: "70,000 TENTS FLOODED"
const floodSign = new THREE.Group(); floodSign.position.set(2.8, 0, -1.8); floodSign.rotation.y = -0.2; camp.add(floodSign);
add(tbox(0.12, 1.8, 0.12, 1), M2.woodDark, 0, 0.9, 0, floodSign, { cast: false });
const floodSignMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.82), toon({ map: P.tex(floodSignCanvas()) }));
floodSignMesh.position.set(0, 1.5, 0.08); floodSignMesh.castShadow = true; floodSign.add(floodSignMesh);
// rain: thin streaks falling over the camp (animated in worldState)
const rainGroup = new THREE.Group(); camp.add(rainGroup);
{
  const r = P.rng(42);
  for (let i = 0; i < 36; i++) {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.8), M2.rainMat);
    st.position.set(-5 + r() * 10, 0.5 + r() * 3, -5.5 + r() * 6);
    st.userData.ndSkip = true; st.userData.phase = r() * 3; rainGroup.add(st);
  }
}
// a few puddles (small translucent discs) between the tents
for (const [px, pz, pr] of [[-1.0, -0.5, 0.9], [1.6, 0.2, 0.7], [0.2, -1.8, 0.8]]) {
  const pd = new THREE.Mesh(new THREE.CircleGeometry(pr, 16), M2.floodMat);
  pd.rotation.x = -Math.PI / 2; pd.position.set(px, 0.04, pz); pd.receiveShadow = true; camp.add(pd);
}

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
  // ---- the promise paper: held up in the payoff (shots 27-28)
  paperProp.visible = (S.id === 'promise');
  // ---- the checklist: the step-by-step deal (shot 13)
  checklist.visible = ['july-deal', 'checklist'].includes(S.id);
  // ---- the torn document: the deal split in two (shots 25-26)
  tornDoc.visible = (S.id === 'both-sides-call');
  // ---- the balance scale: DISARM vs WITHDRAW (shot 15)
  scaleProp.visible = ['disarm-first', 'withdraw-later'].includes(S.id);
  // ---- the stopped clock: nothing moves (shot 16)
  clockProp.visible = (S.id === 'nothing-moves');
  // ---- the scorecard: 4 out of 26 (shot 24)
  scorecard.visible = (S.id === 'four-of-26');
  // ---- the tally board: 1,700 killed since the ceasefire (shot 5)
  tallyBoard.visible = ['seventeen-hundred', 'tally-board'].includes(S.id);
  // ---- the red south arrow on the map (shot 11)
  mapArrow.visible = (S.id === 'chariots-two');
  // ---- the aid tally board: swaps by shot (600 promised / ~200 arrived / about half)
  const aidShot = { 'six-hundred': 'promised', 'one-third': 'arrived', 'about-half': 'cog' }[S.id];
  aidTally.visible = !!aidShot;
  if (aidTally.visible && aidTallyMesh.material.map !== aidTallyTex[aidShot]) {
    aidTallyMesh.material.map = aidTallyTex[aidShot]; aidTallyMesh.material.needsUpdate = true;
  }
  // ---- the camp storm: floodwater + rain + sign (shots 21-23)
  const stormShots = ['storms-came', 'seventy-thousand', 'baby-cold'];
  const storm = stormShots.includes(S.id);
  floodWater.visible = storm;
  rainGroup.visible = storm;
  floodSign.visible = (S.id === 'seventy-thousand');
  if (rainGroup.visible) {
    rainGroup.children.forEach((st) => {
      st.position.y = 3.2 - ((f * 0.18 + st.userData.phase) % 3.2);
    });
  }
  // ---- the lamp-lit tent glows in the camp shots; the memorial candles in shot 6
  campLamp.visible = storm;
  candles.visible = (S.id === 'eighteen-dead');
  // ---- the tally wall: the count, in shot 2 and the payoff
  tallyWall.visible = ['killing-never-stopped', 'counting-dead'].includes(S.id);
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





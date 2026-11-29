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
// Four sets, one world. LIVING (0,0,0) — night: sofa, coffee table, lamp, moon window,
//   rug, phone prop (swappable screens: 100% / 60% / notifications / settings),
//   phone resting on a tiny pillow on the coffee table (charger cable), living battery
//   bar + brightness bar + three app icons for the turn-off shot.
// PHONE (90,0,0) — night-blue: a GIANT glowing phone, three app-icon cards with open
//   eyes (SOCIAL / MAIL / MAPS), a brightness bar, a big battery tank with a gauge
//   ("500 CHARGES" -> "80%"), a small tank beside it, a pocket phone with little gears.
// TOWER (-45,0,0) — golden: a hill with a tall cell tower mast + dish + blinking light,
//   dirt path, grass tufts, distant hills, a draining battery bar.
// PARK (135,0,0) — golden: bench, path, trees, bushes, flowers, a big low sun disc,
//   heat-wave cards, a steaming park phone.
// FACTS the pictures must get right: the screen is the biggest power thief and full
// brightness drinks the most; background apps drain even when the phone is idle; a weak
// signal makes the phone shout louder; heat drains faster and ages the battery; after
// ~500 full charges a lithium battery holds only ~80%; notifications wake the screen;
// the payoff is that the phone is not broken — its tank got smaller, it is tired.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground: one big grass plane under every set (each set adds its own floor on top)
const ground = add(new THREE.PlaneGeometry(400, 260), texM(P.plaster(8), 30, 20, '#7a9a5a'), 0, -0.02, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the #17 sets
const M2 = {
  pole: toon({ color: '#6a6a6a' }),
  fieldGreen: texM(P.grass(6), 10, 10, '#7aa64c'),
  towerGrass: texM(P.grass(6), 10, 10, '#b8a44a'),
  dryDirt: texM(P.dirt(7), 6, 6, '#c09a5a'),
  plankFloor: texM(P.planks(1), 2, 2),
  boardCream: texM(P.plaster(8), 1, 1, '#e8dcb8'),
  woodDark: toon({ color: '#7a5434' }),
  woodLight: toon({ color: '#a8763e' }),
  bush: texM(P.grass(28), 2, 2),
  palmTrunk: texM(P.texFlat('#6a4a32', 29), 1, 1),
  stone: texM(P.stone(4, 40, 14, 72), 1, 1, '#d8c9a6'),
  rockGrey: texM(P.stone(4, 30, 8, 40), 1, 1, '#6a5a48'),
  lampGlow: toon({ color: '#ffe2a8' }),
  flowerRed: toon({ color: '#c0302c' }),
  flowerYellow: toon({ color: '#f2c230' }),
  hedge: texM(P.grass(6), 4, 4, '#4a7a3a'),
  dirt: texM(P.dirt(7), 6, 6),
  wallDark: texM(P.plaster(8), 3, 2, '#3a3450'),
  brainWall: texM(P.plaster(8), 3, 2, '#2e2448'),
  sofaRed: texM(P.plaster(8), 2, 2, '#a85a4a'),
  sofaCushion: texM(P.plaster(8), 2, 2, '#c0785a'),
  phoneFloor: texM(P.cobble(12), 4, 4, '#3a3450'),
  moonGlow: texM(P.mottle(P.texFlat('#a8d0e8'), 31, 1.2), 1, 1),
  rugBlue: texM(P.mottle(P.texFlat('#4a6a8a'), 33, 1.3), 2, 2),
  pillow: texM(P.plaster(8), 1, 1, '#f7f1de'),
  phoneDark: toon({ color: '#1e1e28' }),
  berryLeaf: texM(P.grass(28), 2, 2, '#3a6a2a'),
  berryRed: toon({ color: '#c0302c' }),
  tankGlass: texM(P.mottle(P.texFlat('#6a9ab8'), 44, 1.3), 1, 1),
  tankMetal: toon({ color: '#8a8a9a' }),
  towerSteel: toon({ color: '#7a7a8a' }),
  dishGrey: toon({ color: '#b8b8c8' }),
  hillGold: texM(P.texFlat('#b8a44a', 23), 2, 2),
  hillFar: texM(P.texFlat('#a88a4a', 24), 2, 2),
  gearGrey: toon({ color: '#6a6a7a' }),
  cableBlack: toon({ color: '#22222a' }),
  barFrame: toon({ color: '#2b2b33' }),
  brightFill: new THREE.MeshBasicMaterial({ color: '#f2c230' }),
  battFill: new THREE.MeshBasicMaterial({ color: '#4a9a3a' }),
  sunMat: new THREE.MeshBasicMaterial({ color: '#fff0c8', fog: false }),
  towerLightMat: new THREE.MeshBasicMaterial({ color: '#ff5040' }),
  screenGlow: new THREE.MeshBasicMaterial({ color: '#bfe8ff' }),
};

// phone screen: one canvas per state — "100%", "60%", sleepy "Zzz", notifications, settings.
function phoneScreenCanvas(kind) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = kind === 'zzz' ? '#1a2440' : '#14141e'; g.fillRect(0, 0, 512, 640);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (kind === '100' || kind === '60') {
    const pct = kind === '100' ? '100%' : '60%';
    const col = kind === '100' ? '#7ae8a0' : '#f2c230';
    g.fillStyle = '#0a0a12'; g.fillRect(106, 120, 300, 150);
    g.fillStyle = col; g.fillRect(116, 130, 280 * (kind === '100' ? 1 : 0.6), 130);
    g.strokeStyle = '#f2e8c8'; g.lineWidth = 6; g.strokeRect(106, 120, 300, 150);
    g.fillStyle = col; g.fillRect(406, 165, 16, 60);
    g.font = '900 130px Arial Black, Arial'; g.lineWidth = 12; g.strokeStyle = '#14141e';
    g.strokeText(pct, 256, 400); g.fillStyle = col; g.fillText(pct, 256, 400);
    g.font = '900 34px Arial'; g.lineWidth = 7;
    g.strokeText('BATTERY', 256, 520); g.fillStyle = '#c8c8d8'; g.fillText('BATTERY', 256, 520);
  } else if (kind === 'zzz') {
    // crescent moon + sleepy face (closed eyes, small smile) + "Zzz"
    g.fillStyle = '#f4f6fa'; g.beginPath(); g.arc(380, 110, 46, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1a2440'; g.beginPath(); g.arc(400, 95, 40, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fcd116'; g.beginPath(); g.arc(256, 300, 120, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2b2b33'; g.lineWidth = 8; g.beginPath(); g.arc(256, 300, 120, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#2b2b33'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.arc(210, 280, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.beginPath(); g.arc(302, 280, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.beginPath(); g.arc(256, 340, 26, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.font = '900 72px Arial Black, Arial'; g.lineWidth = 10; g.strokeStyle = '#14141e';
    g.strokeText('Zzz', 256, 520); g.fillStyle = '#ffffff'; g.fillText('Zzz', 256, 520);
  } else if (kind === 'notif') {
    g.font = '900 72px Arial Black, Arial'; g.lineWidth = 10; g.strokeStyle = '#14141e';
    g.strokeText('BUZZ!', 256, 90); g.fillStyle = '#ff5040'; g.fillText('BUZZ!', 256, 90);
    const rows = ['NEW MESSAGE', 'NEW LIKE', 'NEW EMAIL'];
    rows.forEach((t, i) => {
      const y = 200 + i * 130;
      g.fillStyle = '#2b2b3a'; g.fillRect(40, y, 432, 100);
      g.fillStyle = '#ff5040'; g.beginPath(); g.arc(80, y + 50, 16, 0, Math.PI * 2); g.fill();
      g.font = '900 36px Arial'; g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.fillText(t, 115, y + 52); g.textAlign = 'center';
    });
  } else if (kind === 'settings') {
    g.font = '900 52px Arial Black, Arial'; g.lineWidth = 8; g.strokeStyle = '#14141e';
    g.strokeText('BATTERY USE', 256, 80); g.fillStyle = '#ffffff'; g.fillText('BATTERY USE', 256, 80);
    const rows = [['SOCIAL', '42%', true], ['MAIL', '18%', false], ['MAPS', '12%', false]];
    rows.forEach(([n, p, hi], i) => {
      const y = 170 + i * 130;
      g.fillStyle = hi ? '#f2a230' : '#2b2b3a'; g.fillRect(40, y, 432, 100);
      g.font = '900 44px Arial'; g.textAlign = 'left'; g.fillStyle = hi ? '#2b2b33' : '#ffffff'; g.fillText(n, 70, y + 52);
      g.textAlign = 'right'; g.fillText(p, 442, y + 52); g.textAlign = 'center';
    });
    g.font = '900 30px Arial'; g.fillStyle = '#8a8a9a'; g.fillText('LAST 24 HOURS', 256, 580);
  }
  return c;
}
// the GIANT phone's bright screen: pale gradient, sun rays, full battery, "100%".
function giantScreenCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#dff4ff'); grad.addColorStop(0.5, '#9fd4ff'); grad.addColorStop(1, '#5a9ad8');
  g.fillStyle = grad; g.fillRect(0, 0, 512, 1024);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 10;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.35;
    g.beginPath(); g.moveTo(256, 420); g.lineTo(256 + Math.cos(a) * 420, 420 + Math.sin(a) * 420); g.stroke();
  }
  g.fillStyle = '#0a2a3a'; g.fillRect(106, 300, 300, 140);
  g.fillStyle = '#7ae8a0'; g.fillRect(116, 310, 280, 120);
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(106, 300, 300, 140);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 150px Arial Black, Arial'; g.lineWidth = 14; g.strokeStyle = '#0a2a3a';
  g.strokeText('100%', 256, 600); g.fillStyle = '#ffffff'; g.fillText('100%', 256, 600);
  g.font = '900 44px Arial'; g.lineWidth = 8;
  g.strokeText('FULL BRIGHTNESS', 256, 730); g.fillStyle = '#0a2a3a'; g.fillText('FULL BRIGHTNESS', 256, 730);
  return c;
}
// battery tank gauge: "500 CHARGES" + a fill bar + "100%" (full) or "80%" (worn).
function tankGaugeCanvas(state) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#1e2a3a'; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = '#f2e8c8'; g.lineWidth = 6; g.strokeRect(10, 10, 492, 620);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 44px Arial Black, Arial'; g.lineWidth = 8; g.strokeStyle = '#14141e';
  g.strokeText('500 CHARGES', 256, 70); g.fillStyle = '#ffffff'; g.fillText('500 CHARGES', 256, 70);
  g.fillStyle = '#0a0a12'; g.fillRect(56, 140, 400, 120);
  const frac = state === 'worn' || state === 'small' ? 0.8 : 1.0;
  g.fillStyle = state === 'full' ? '#7ae8a0' : '#f2a230';
  g.fillRect(62, 146, 388 * frac, 108);
  g.strokeStyle = '#f2e8c8'; g.lineWidth = 5; g.strokeRect(56, 140, 400, 120);
  g.font = '900 150px Arial Black, Arial'; g.lineWidth = 12;
  const pct = state === 'full' ? '100%' : '80%';
  g.strokeText(pct, 256, 420); g.fillStyle = state === 'full' ? '#7ae8a0' : '#f2a230'; g.fillText(pct, 256, 420);
  g.font = '900 36px Arial'; g.lineWidth = 7;
  const sub = state === 'full' ? 'FULL TANK' : state === 'small' ? 'SMALL TANK' : 'OF WHAT IT ONCE HELD';
  g.strokeText(sub, 256, 540); g.fillStyle = '#c8c8d8'; g.fillText(sub, 256, 540);
  return c;
}
// app icon face: coloured square, a symbol, two open eyes, the name at the bottom.
function appIconCanvas(name, bg, kind) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#241726'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 244);
  if (kind === 'social') {
    g.fillStyle = '#ffffff'; g.fillRect(58, 60, 140, 90);
    g.beginPath(); g.moveTo(90, 150); g.lineTo(110, 180); g.lineTo(130, 150); g.closePath(); g.fill();
    g.fillStyle = bg; g.beginPath(); g.arc(100, 105, 10, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(156, 105, 10, 0, Math.PI * 2); g.fill();
  } else if (kind === 'mail') {
    g.fillStyle = '#ffffff'; g.fillRect(53, 70, 150, 100);
    g.strokeStyle = '#241726'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(53, 70); g.lineTo(128, 135); g.lineTo(203, 70); g.stroke();
  } else if (kind === 'maps') {
    g.fillStyle = '#ff5040'; g.beginPath(); g.arc(128, 105, 42, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(96, 130); g.lineTo(128, 190); g.lineTo(160, 130); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 100, 16, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.setLineDash([8, 8]);
    g.beginPath(); g.moveTo(40, 200); g.lineTo(216, 200); g.stroke(); g.setLineDash([]);
  }
  for (const ex of [88, 168]) {
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex, 40, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#241726'; g.beginPath(); g.arc(ex, 40, 6, 0, Math.PI * 2); g.fill();
  }
  g.font = '900 34px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#241726';
  g.strokeText(name, 128, 222); g.fillStyle = '#ffffff'; g.fillText(name, 128, 222);
  return c;
}
// small text plate (one word on a dark band).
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
// heat waves: three wavy vertical lines on a transparent canvas.
function heatWaveCanvas() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 512);
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 10; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const x0 = 50 + k * 78; g.beginPath();
    for (let y = 0; y <= 512; y += 16) { const x = x0 + 18 * Math.sin(y / 60 + k * 2); y === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();
  }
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

// ---------- LIVING (0,0,0) — night ----------
// local coords: sofa (0,0,-1.2), coffee table (1.2,0,-0.2), side table + lamp (-2.2,0,-1.5),
// moon window (-2.8,2.3,-4.4), rug (0,0,0.8), phone prop (0.55,0.95,0.7),
// phone resting on a pillow on the coffee table (1.2,0.55,-0.2),
// living battery bar (1.0,1.2,0.3), living brightness bar (0.95,1.35,0.2),
// living app icons (-0.7/0/0.7, 1.8-2.0, -0.3).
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
// HERO PROP — the phone: dark slab + a swappable glowing screen ("100%" / "60%" /
// notifications / "BATTERY USE" settings). Faces +z; hero stands beside it at z 0.7
// in the CU shots so he is not hidden behind it.
const phoneScreenTex = {
  '100': P.tex(phoneScreenCanvas('100')),
  '60': P.tex(phoneScreenCanvas('60')),
  'notif': P.tex(phoneScreenCanvas('notif')),
  'settings': P.tex(phoneScreenCanvas('settings')),
};
const zzzTex = P.tex(phoneScreenCanvas('zzz'));
const phoneProp = new THREE.Group(); phoneProp.position.set(0.55, 0.95, 0.7); phoneProp.rotation.x = -0.15; living.add(phoneProp);
add(tbox(0.36, 0.66, 0.05, 1), M2.phoneDark, 0, 0, 0, phoneProp);
const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), new THREE.MeshBasicMaterial({ map: phoneScreenTex['100'] }));
phoneScreen.position.set(0, 0.05, 0.03); phoneProp.add(phoneScreen);
add(new THREE.CircleGeometry(0.018, 10), M2.phoneDark, 0, -0.29, 0.03, phoneProp, { cast: false });
// PHONE AT REST — the phone lying on a tiny pillow on the coffee table, charger cable
// running off the table edge (payoff shots only). The phone itself props up for the
// sleepy-screen CU (worldState tilts restPhone).
const phoneRest = new THREE.Group(); phoneRest.position.set(1.2, 0.53, -0.2); living.add(phoneRest);
add(tbox(0.42, 0.05, 0.28, 1), M2.pillow, 0, 0, 0, phoneRest, { cast: false });
const restPhone = new THREE.Group(); restPhone.position.set(0, 0.05, 0); restPhone.rotation.x = -Math.PI / 2; phoneRest.add(restPhone);
add(tbox(0.36, 0.66, 0.05, 1), M2.phoneDark, 0, 0, 0, restPhone);
const phoneRestScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), new THREE.MeshBasicMaterial({ map: phoneScreenTex['60'] }));
phoneRestScreen.position.set(0, 0.05, 0.03); restPhone.add(phoneRestScreen);
add(new THREE.CircleGeometry(0.018, 10), M2.phoneDark, 0, -0.29, 0.03, restPhone, { cast: false });
add(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), M2.cableBlack, 1.48, 0.25, -0.2, living, { cast: false });
add(tbox(0.05, 0.02, 0.3, 1), M2.cableBlack, 1.48, 0.02, 0.05, living, { cast: false });
add(tbox(0.06, 0.04, 0.08, 1), M2.cableBlack, 1.42, 0.5, -0.2, living, { cast: false });
// LIVING BATTERY BAR — a vertical bar beside the hero that drops a notch per buzz
// (wake-up-costs). Fill geometry is translated so scale.y drains it from the top.
const livingBar = new THREE.Group(); livingBar.position.set(1.0, 1.2, 0.3); living.add(livingBar);
add(tbox(0.28, 0.95, 0.08, 1), M2.barFrame, 0, 0, 0, livingBar);
const livingBarFillGeo = new THREE.BoxGeometry(0.2, 0.85, 0.05); livingBarFillGeo.translate(0, -0.425, 0);
const livingBarFill = new THREE.Mesh(livingBarFillGeo, M2.battFill);
livingBarFill.position.set(0, 0.425, 0.03); livingBar.add(livingBarFill);
// LIVING BRIGHTNESS BAR — a horizontal bar the hero slides down (lower-bright).
// Fill geometry is translated so scale.x drains it from the left.
const livingBright = new THREE.Group(); livingBright.position.set(0.95, 1.35, 0.2); living.add(livingBright);
add(tbox(0.9, 0.16, 0.06, 1), M2.barFrame, 0, 0, 0, livingBright);
const livingBrightFillGeo = new THREE.BoxGeometry(0.8, 0.1, 0.04); livingBrightFillGeo.translate(-0.4, 0, 0);
const livingBrightFill = new THREE.Mesh(livingBrightFillGeo, M2.brightFill);
livingBrightFill.position.set(0.4, 0, 0.02); livingBright.add(livingBrightFill);
const livingBrightLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), toon({ map: P.tex(textPlateCanvas('BRIGHTNESS', '#2b2b33', '#ffffff')) }));
livingBrightLabel.position.set(0, 0.2, 0.04); livingBright.add(livingBrightLabel);
// LIVING APP ICONS — three small icon boxes floating behind the hero (turn-off only);
// the "Zzz" FX cards appear over them one by one.
const livingApps = new THREE.Group(); living.add(livingApps);
const livingAppDefs = [['SOCIAL', '#4f7fb8', 'social', -0.7, 1.8], ['MAIL', '#c25a7a', 'mail', 0, 2.0], ['MAPS', '#5d8a3a', 'maps', 0.7, 1.8]];
for (const [nm, bg, kind, ax, ay] of livingAppDefs) {
  const g = new THREE.Group(); g.position.set(ax, ay, -0.3); livingApps.add(g);
  add(tbox(0.34, 0.34, 0.08, 1), toon({ color: bg }), 0, 0, 0, g, { cast: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), toon({ map: P.tex(appIconCanvas(nm, bg, kind)) }));
  face.position.set(0, 0, 0.05); g.add(face);
}

// ---------- PHONE (90,0,0) — night-blue ----------
// local coords: GIANT phone (0,0,-3.0, screen face z -2.9), app icons SOCIAL (-0.8,1.6,-2.85),
// MAIL (0,1.9,-2.85), MAPS (0.8,1.6,-2.85), brightness bar (1.3,1.4,-2.6),
// battery tank big (1.0,0,-2.9), small tank (0.35,0,-2.9), pocket phone + gears (0.35,0.9,-2.1).
const phone = new THREE.Group(); phone.position.set(90, 0, 0); world.add(phone);
const phoneFloor = add(new THREE.PlaneGeometry(14, 12), M2.phoneFloor, 0, 0.01, -2, phone, { cast: false }); phoneFloor.rotation.x = -Math.PI / 2;
add(tbox(14, 7.0, 0.2, 2), M2.brainWall, 0, 3.5, -4.5, phone, { cast: false });
// GIANT PHONE — a tall glowing rectangle standing in the dark room.
const giantPhone = new THREE.Group(); giantPhone.position.set(0, 0, -3.0); phone.add(giantPhone);
add(tbox(2.2, 4.4, 0.15, 1), M2.phoneDark, 0, 2.2, 0, giantPhone);
const giantScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 4.0), new THREE.MeshBasicMaterial({ map: P.tex(giantScreenCanvas()) }));
giantScreen.position.set(0, 2.2, 0.09); giantPhone.add(giantScreen);
add(new THREE.CircleGeometry(0.05, 12), M2.phoneDark, 0, 0.25, 0.09, giantPhone, { cast: false });
// a pool of blue screen-light on the floor in front of the giant phone
const phoneGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('120,180,255', 0.5)), transparent: true, opacity: 0.55, depthWrite: false }));
phoneGlow.rotation.x = -Math.PI / 2; phoneGlow.position.set(0, 0.03, -1.6); phone.add(phoneGlow);
// APP ICONS — three floating icon boxes with open eyes (behind the hero at z -2.85).
const appIcons = new THREE.Group(); phone.add(appIcons);
const appIconGroups = {};
for (const [nm, bg, kind, ax, ay] of [['SOCIAL', '#4f7fb8', 'social', -0.8, 1.6], ['MAIL', '#c25a7a', 'mail', 0, 2.05], ['MAPS', '#5d8a3a', 'maps', 0.8, 1.6]]) {
  const g = new THREE.Group(); g.position.set(ax, ay, -2.85); appIcons.add(g);
  add(tbox(0.55, 0.55, 0.1, 1), toon({ color: bg }), 0, 0, 0, g, { cast: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), toon({ map: P.tex(appIconCanvas(nm, bg, kind)) }));
  face.position.set(0, 0, 0.06); g.add(face);
  appIconGroups[nm.toLowerCase()] = g;
}
// MAIL flap: a small white envelope flap that flaps in the email shot.
const mailFlap = add(tbox(0.4, 0.12, 0.02, 1), toon({ color: '#ffffff' }), 0, 0.18, 0.07, appIconGroups.mail, { cast: false });
// PHONE BRIGHTNESS BAR — horizontal bar, full, beside the hero (full-bright only).
const phoneBright = new THREE.Group(); phoneBright.position.set(1.3, 1.4, -2.6); phone.add(phoneBright);
add(tbox(0.9, 0.16, 0.06, 1), M2.barFrame, 0, 0, 0, phoneBright);
add(tbox(0.8, 0.1, 0.04, 1), M2.brightFill, 0, 0, 0.02, phoneBright, { cast: false });
const phoneBrightLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), toon({ map: P.tex(textPlateCanvas('BRIGHTNESS', '#2b2b33', '#ffffff')) }));
phoneBrightLabel.position.set(0, 0.2, 0.04); phoneBright.add(phoneBrightLabel);
// BATTERY TANK — a big vertical tank with a gauge ("500 CHARGES" -> "80%").
const tankGroup = new THREE.Group(); tankGroup.position.set(1.0, 0, -2.9); phone.add(tankGroup);
add(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 16), M2.tankMetal, 0, 0.05, 0, tankGroup, { cast: false });
add(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 16), M2.tankGlass, 0, 0.75, 0, tankGroup);
add(new THREE.CylinderGeometry(0.48, 0.48, 0.08, 16), M2.tankMetal, 0, 1.48, 0, tankGroup, { cast: false });
const gaugeTex = { full: P.tex(tankGaugeCanvas('full')), worn: P.tex(tankGaugeCanvas('worn')) };
const gaugeMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), toon({ map: gaugeTex.full }));
gaugeMesh.position.set(0, 0.85, 0.46); tankGroup.add(gaugeMesh);
// SMALL TANK — beside the big tank, side by side (tank-smaller only).
const tankSmall = new THREE.Group(); tankSmall.position.set(0.35, 0, -2.9); phone.add(tankSmall);
add(new THREE.CylinderGeometry(0.27, 0.27, 0.08, 14), M2.tankMetal, 0, 0.04, 0, tankSmall, { cast: false });
add(new THREE.CylinderGeometry(0.25, 0.25, 0.7, 14), M2.tankGlass, 0, 0.39, 0, tankSmall);
add(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 14), M2.tankMetal, 0, 0.77, 0, tankSmall, { cast: false });
const smallGauge = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), toon({ map: P.tex(tankGaugeCanvas('small')) }));
smallGauge.position.set(0, 0.39, 0.26); tankSmall.add(smallGauge);
// POCKET PHONE + GEARS — a small glowing phone with two little turning gears (pocket only).
const pocketGroup = new THREE.Group(); pocketGroup.position.set(0.35, 0.9, -2.1); pocketGroup.rotation.z = 0.15; phone.add(pocketGroup);
add(tbox(0.3, 0.55, 0.05, 1), M2.phoneDark, 0, 0, 0, pocketGroup);
const pocketScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.42), M2.screenGlow);
pocketScreen.position.set(0, 0.02, 0.03); pocketGroup.add(pocketScreen);
const gear1 = add(new THREE.TorusGeometry(0.09, 0.025, 6, 12), M2.gearGrey, 0.28, 0.15, 0, pocketGroup, { cast: false });
const gear2 = add(new THREE.TorusGeometry(0.07, 0.022, 6, 12), M2.gearGrey, 0.45, -0.08, 0, pocketGroup, { cast: false });
add(tbox(0.16, 0.02, 0.02, 1), M2.gearGrey, 0.28, 0.15, 0, pocketGroup, { cast: false });
add(tbox(0.02, 0.12, 0.02, 1), M2.gearGrey, 0.45, -0.08, 0, pocketGroup, { cast: false });

// ---------- TOWER (-45,0,0) — golden ----------
// local coords: hill + cell tower mast + dish + blinking light (0,0,-4.5), dirt path,
// grass tufts, distant hills, battery bar prop (0.5,1.2,-2.0).
const tower = new THREE.Group(); tower.position.set(-45, 0, 0); world.add(tower);
const towerGround = add(new THREE.PlaneGeometry(20, 14), M2.towerGrass, 0, 0.01, -2, tower, { cast: false }); towerGround.rotation.x = -Math.PI / 2;
const towerPath = add(new THREE.PlaneGeometry(1.6, 6), M2.dirt, 0, 0.02, -1.5, tower, { cast: false }); towerPath.rotation.x = -Math.PI / 2;
// hills: the tower hill in front, two distant hills behind
const towerHill = add(new THREE.ConeGeometry(3.2, 1.4, 12), M2.hillGold, 0, 0.7, -4.5, tower, { cast: false });
towerHill.scale.y = 1.0;
add(new THREE.ConeGeometry(2.5, 1.0, 10), M2.hillFar, 5, 0.5, -7, tower, { cast: false });
add(new THREE.ConeGeometry(2.2, 0.9, 10), M2.hillFar, -5.5, 0.45, -8, tower, { cast: false });
// CELL TOWER — tall steel mast on the hill top, cross arms, a dish, a blinking red light.
const mast = new THREE.Group(); mast.position.set(0, 0, -4.5); tower.add(mast);
add(new THREE.CylinderGeometry(0.09, 0.14, 5.0, 8), M2.towerSteel, 0, 3.7, 0, mast);
add(tbox(1.2, 0.08, 0.08, 1), M2.towerSteel, 0, 5.4, 0, mast, { cast: false });
add(tbox(0.9, 0.08, 0.08, 1), M2.towerSteel, 0, 5.9, 0, mast, { cast: false });
add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6), M2.towerSteel, 0, 6.4, 0, mast, { cast: false });
const dish = add(new THREE.CircleGeometry(0.35, 16), M2.dishGrey, 0.55, 5.5, 0.2, mast, { cast: false });
dish.rotation.set(-0.3, 0.5, 0);
add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), M2.towerSteel, 0.3, 5.5, 0.1, mast, { cast: false }).rotation.z = Math.PI / 2;
const towerLight = add(new THREE.SphereGeometry(0.09, 10, 8), M2.towerLightMat, 0, 6.7, 0, mast, { cast: false });
// grass tufts
{
  const r = P.rng(61);
  for (let i = 0; i < 10; i++) {
    const x = -6 + r() * 12, z = -1 - r() * 5;
    if (Math.abs(x) < 2.2 && z > -4) continue;
    add(new THREE.ConeGeometry(0.09, 0.4, 5), M2.hedge, x, 0.2, z, tower, { cast: false });
  }
}
// TOWER BATTERY BAR — a vertical bar beside the hero that drains as he shouts.
const towerBar = new THREE.Group(); towerBar.position.set(0.5, 1.2, -2.0); tower.add(towerBar);
add(tbox(0.28, 0.95, 0.08, 1), M2.barFrame, 0, 0, 0, towerBar);
const towerBarFillGeo = new THREE.BoxGeometry(0.2, 0.85, 0.05); towerBarFillGeo.translate(0, -0.425, 0);
const towerBarFill = new THREE.Mesh(towerBarFillGeo, M2.battFill);
towerBarFill.position.set(0, 0.425, 0.03); towerBar.add(towerBarFill);

// ---------- PARK (135,0,0) — golden ----------
// local coords: bench (-2,0,-1.5), path (0,0,-2), trees (+-4,0,-5),
// big low sun disc (6,5,-14), heat-wave cards, park phone prop (0.55,0.95,0.35).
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
// BIG LOW SUN — a huge pale disc hanging low over the park (the heat shots).
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), M2.sunMat);
sunDisc.position.set(6, 5, -14); park.add(sunDisc);
// HEAT WAVES — three wavy translucent cards shimmering in the air (heat shots only).
const heatWaves = new THREE.Group(); park.add(heatWaves);
const heatWaveTex = P.tex(heatWaveCanvas());
for (const [hx, hy, hz, hs] of [[-1.5, 1.2, -1.5, 1.0], [1.0, 1.4, -2.0, 1.2], [0.2, 1.0, -3.0, 0.9]]) {
  const hw = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.2), new THREE.MeshBasicMaterial({ map: heatWaveTex, transparent: true, opacity: 0.25, depthWrite: false }));
  hw.position.set(hx, hy, hz); hw.scale.setScalar(hs); hw.userData.ndSkip = true; heatWaves.add(hw);
}
// PARK PHONE — the hero's phone, steaming in the heat (heat shots only).
const parkPhone = new THREE.Group(); parkPhone.position.set(0.55, 0.95, 0.35); parkPhone.rotation.x = -0.15; park.add(parkPhone);
add(tbox(0.36, 0.66, 0.05, 1), M2.phoneDark, 0, 0, 0, parkPhone);
const parkPhoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), new THREE.MeshBasicMaterial({ map: phoneScreenTex['60'] }));
parkPhoneScreen.position.set(0, 0.05, 0.03); parkPhone.add(parkPhoneScreen);
// steam wisps rising off the park phone
const parkSteam = new THREE.Group(); parkSteam.position.set(0.55, 1.45, 0.35); park.add(parkSteam);
for (const [sx, sy] of [[-0.12, 0], [0.05, 0.15], [0.18, 0.05]]) {
  const st = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.45), new THREE.MeshBasicMaterial({ map: heatWaveTex, transparent: true, opacity: 0.3, depthWrite: false }));
  st.position.set(sx, sy, 0); st.userData.ndSkip = true; parkSteam.add(st);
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
  // ---- hero phone: which shots show it, and which screen
  const phoneShots = { 'hook-100': '100', 'now-sixty': '60', 'notifications': 'notif', 'every-buzz': 'notif', 'check-settings': 'settings', 'eating-most': 'settings' };
  phoneProp.visible = S.id in phoneShots;
  if (phoneProp.visible) {
    const scr = phoneShots[S.id];
    if (phoneScreen.material.map !== phoneScreenTex[scr]) { phoneScreen.material.map = phoneScreenTex[scr]; phoneScreen.material.needsUpdate = true; }
    // the screen lights up again and again in every-buzz
    phoneScreen.material.color.setScalar(S.id === 'every-buzz' ? 0.6 + 0.4 * Math.sin(f * 0.6) : 1);
  }
  // ---- phone at rest on the pillow: calm 60% in never-lying, sleepy Zzz after
  phoneRest.visible = ['never-lying', 'trying-tell', 'tired'].includes(S.id);
  if (phoneRest.visible) {
    const restTex = S.id === 'never-lying' ? phoneScreenTex['60'] : zzzTex;
    if (phoneRestScreen.material.map !== restTex) { phoneRestScreen.material.map = restTex; phoneRestScreen.material.needsUpdate = true; }
    // prop the phone up for the sleepy-screen CU, lie flat otherwise
    if (S.id === 'trying-tell') { restPhone.rotation.x = -0.5; restPhone.position.set(0, 0.25, 0.05); }
    else { restPhone.rotation.x = -Math.PI / 2; restPhone.position.set(0, 0.05, 0); }
  }
  // ---- living battery bar: drops a notch with each buzz (wake-up-costs)
  livingBar.visible = (S.id === 'wake-up-costs');
  if (livingBar.visible) livingBarFill.scale.y = 1 - 0.25 * Math.min(3, Math.floor((f - 1719) / 21));
  // ---- living brightness bar: slides down (lower-bright)
  livingBright.visible = (S.id === 'lower-bright');
  if (livingBright.visible) livingBrightFill.scale.x = 1 - 0.7 * ramp01(f, 2299, 2340);
  // ---- living app icons: asleep one by one (turn-off)
  livingApps.visible = (S.id === 'turn-off');
  // ---- giant phone app icons: appear behind the hero, float gently; SOCIAL spins on refresh
  const appShots = ['not-alone', 'apps-awake', 'feeds-refresh', 'email', 'maps', 'pocket'];
  appIcons.visible = appShots.includes(S.id);
  if (appIcons.visible) {
    appIconGroups.social.position.y = 1.6 + 0.05 * Math.sin(f * 0.1);
    appIconGroups.mail.position.y = 2.05 + 0.05 * Math.sin(f * 0.1 + 2);
    appIconGroups.maps.position.y = 1.6 + 0.05 * Math.sin(f * 0.1 + 4);
    // SOCIAL refresh spin: one full turn in the first 25 frames, then front-facing
    // (mid-shot f770 must show the face — a steady 0.12 rad/f spin lands on the blank back)
    const spin = S.id === 'feeds-refresh' ? Math.min((f - 740) / 25, 1) : 0;
    appIconGroups.social.rotation.y = spin < 1 ? spin * Math.PI * 2 : 0;
    mailFlap.rotation.x = S.id === 'email' ? 0.4 * Math.sin(f * 0.4) : 0;
  }
  // ---- phone brightness bar: full, in the full-bright shot only
  phoneBright.visible = (S.id === 'full-bright');
  // ---- giant phone screen: dim it in the tank shots so the huge "100%" does not
  // ---- fight the tank gauge behind it (the tank is the story there)
  const tankShot = ['batteries-wear', 'five-hundred', 'not-broken', 'tank-smaller'].includes(S.id);
  giantScreen.material.color.setScalar(tankShot ? 0.3 : 1);
  // ---- battery tank: gauge reads 100% until the 80% line is spoken (f1961), then 80%
  tankGroup.visible = ['batteries-wear', 'five-hundred', 'not-broken', 'tank-smaller'].includes(S.id);
  if (tankGroup.visible) {
    const gt = f < 1961 ? gaugeTex.full : gaugeTex.worn;
    if (gaugeMesh.material.map !== gt) { gaugeMesh.material.map = gt; gaugeMesh.material.needsUpdate = true; }
  }
  tankSmall.visible = (S.id === 'tank-smaller');
  // ---- pocket phone + gears: the phone still works in the pocket
  pocketGroup.visible = (S.id === 'pocket');
  if (pocketGroup.visible) { gear1.rotation.z = f * 0.1; gear2.rotation.z = -f * 0.12; }
  // ---- tower: the red light blinks; the battery bar drains as the hero shouts
  towerLight.visible = (f % 30) < 15;
  towerBar.visible = (S.id === 'shouting-burns');
  if (towerBar.visible) towerBarFill.scale.y = 1 - 0.5 * ramp01(f, 1253, 1327);
  // ---- park heat: heat waves + steaming phone in the heat shots
  const heatShots = ['heat', 'hot-phone', 'hot-battery-ages'];
  heatWaves.visible = heatShots.includes(S.id);
  parkPhone.visible = heatShots.includes(S.id);
  parkSteam.visible = heatShots.includes(S.id);
  if (heatWaves.visible) heatWaves.children.forEach((hw, i) => {
    if (hw.userData.baseY === undefined) hw.userData.baseY = hw.position.y;
    hw.position.y = hw.userData.baseY + 0.05 * Math.sin(f * 0.15 + i * 2);
  });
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





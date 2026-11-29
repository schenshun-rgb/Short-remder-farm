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
// Four sets, one world. BEDROOM (0,0,0) — night: bed, nightstand + lamp, moon window,
//   wall clock (fades out in 'ignorevanish'), rug, phone prop with a glowing feed screen.
// STUDY (45,0,0) — day: desk, chair, wall clock with a ticking second hand, day window,
//   bookshelf, open book with a "PAGE 1" page, kitchen timer ('bursts' only), rug.
// CLOCKWORK (-45,0,0) — night: the inside of the head — a giant clock face, three brass
//   gears that spin, a swinging pendulum, brass floor, drifting feed cards ('nothingstuck').
// PARK (90,0,0) — golden -> sunset: bench, path, trees, bushes, flowers, landmark map
//   on an easel (blank in 'landmark', landmarks appear in 'fix').
// FACTS the pictures must get right: the brain has no time organ; the internal clock ticks
// only while attention watches it; in the lab a 60 s scrolling block felt like ~28 s,
// passive watching ~31 s, a static image ~39 s; studying leaves attention free to watch
// the clock; in retrospect scrolling leaves no memory landmarks, so the hour collapses
// twice — in the moment and in memory.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground: one big grass plane under every set (each set adds its own floor on top)
const ground = add(new THREE.PlaneGeometry(400, 260), texM(P.plaster(8), 30, 20, '#7a9a5a'), 0, -0.02, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the #15 sets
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
  wallDark: texM(P.plaster(8), 3, 2, '#3a3450'),
  sofaRed: texM(P.plaster(8), 2, 2, '#a85a4a'),
  sofaCushion: texM(P.plaster(8), 2, 2, '#c0785a'),
  labWhite: texM(P.plaster(8), 1, 1, '#e8e8ea'),
  labFloor: texM(P.cobble(12), 4, 4, '#8a8a9a'),
  brainPink: texM(P.mottle(P.texFlat('#e88a9a'), 41, 1.4), 1, 1),
  windowGlow: texM(P.mottle(P.texFlat('#a8d0e8'), 31, 1.2), 1, 1),
  moonGlow: texM(P.mottle(P.texFlat('#d8d8f0'), 31, 1.2), 1, 1),
  rugRed: texM(P.mottle(P.texFlat('#a85a4a'), 32, 1.3), 2, 2),
  rugBlue: texM(P.mottle(P.texFlat('#4a6a8a'), 33, 1.3), 2, 2),
  bedBlue: texM(P.plaster(8), 2, 2, '#4a5a8a'),
  blanket: texM(P.plaster(8), 2, 2, '#c25a7a'),
  pillow: texM(P.plaster(8), 1, 1, '#f7f1de'),
  phoneDark: toon({ color: '#1e1e28' }),
  screenGlow: toon({ color: '#bfe8ff' }),
  brass: toon({ color: '#b08a4a' }),
  gearIron: toon({ color: '#5c5a57' }),
  clockCream: texM(P.plaster(8), 1, 1, '#f7f1de'),
  mapCream: texM(P.plaster(8), 1, 1, '#f2e8c8'),
  timerRed: toon({ color: '#c0302c' }),
};

// clock face: white dial, ticks, 12/3/6/9. hands=false leaves a bare dial (study clock gets
// separate 3D hands); hands=true draws hour+minute near 12 and a red second hand at 10 s.
function clockFaceCanvas(withHands = true) {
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
  if (withHands) {
    const hand = (a, len, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(a) * len, 256 - Math.cos(a) * len); g.stroke(); };
    hand(0, 120, 16, '#2b2b33');
    hand(0.1, 180, 10, '#2b2b33');
    hand(Math.PI / 3, 200, 6, '#c0302c');
  }
  g.fillStyle = '#c0302c'; g.beginPath(); g.arc(256, 256, 14, 0, Math.PI * 2); g.fill();
  return c;
}
// phone feed screen: dark card, a big readable label, and a simple doodle per feed type.
function feedCanvas(label, kind) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#14141e'; g.fillRect(0, 0, 512, 640);
  g.fillStyle = '#2b2b3a'; g.fillRect(24, 24, 464, 420);
  g.strokeStyle = '#f7f1de'; g.lineWidth = 6; g.beginPath(); g.arc(256, 230, 110, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#f7f1de';
  if (kind === 'joke') { // laughing face: closed happy eyes + big open mouth
    g.beginPath(); g.arc(216, 200, 14, Math.PI, 0); g.fill();
    g.beginPath(); g.arc(296, 200, 14, Math.PI, 0); g.fill();
    g.beginPath(); g.arc(256, 260, 55, 0, Math.PI); g.fill();
  } else if (kind === 'dance') { // dancing figure: head + arms up + legs apart
    g.beginPath(); g.arc(256, 150, 34, 0, Math.PI * 2); g.fill();
    g.fillRect(238, 190, 36, 90);
    g.save(); g.translate(256, 200); g.rotate(0.7); g.fillRect(-14, -70, 28, 70); g.restore();
    g.save(); g.translate(256, 200); g.rotate(-0.7); g.fillRect(-14, -70, 28, 70); g.restore();
    g.save(); g.translate(246, 280); g.rotate(0.5); g.fillRect(-13, 0, 26, 80); g.restore();
    g.save(); g.translate(266, 280); g.rotate(-0.5); g.fillRect(-13, 0, 26, 80); g.restore();
  } else if (kind === 'cat') { // cat face: ears + eyes + whiskers
    g.beginPath(); g.moveTo(160, 190); g.lineTo(190, 110); g.lineTo(230, 170); g.fill();
    g.beginPath(); g.moveTo(352, 190); g.lineTo(322, 110); g.lineTo(282, 170); g.fill();
    g.beginPath(); g.arc(226, 220, 12, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(286, 220, 12, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f7f1de'; g.lineWidth = 5;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(150, 250 + s * 8); g.lineTo(230, 250); g.stroke(); g.beginPath(); g.moveTo(362, 250 + s * 8); g.lineTo(282, 250); g.stroke(); }
  } else { // ad: red "AD" badge + product box
    g.fillStyle = '#c0302c'; g.fillRect(180, 120, 152, 90);
    g.fillStyle = '#ffffff'; g.font = '900 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('AD', 256, 168);
    g.fillStyle = '#d9a441'; g.fillRect(196, 260, 120, 110);
    g.fillStyle = '#2b2b33'; g.fillRect(216, 240, 80, 20);
  }
  g.font = '900 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = '#14141e';
  g.strokeText(label, 256, 520); g.fillStyle = '#ffffff'; g.fillText(label, 256, 520);
  g.font = '900 28px Arial'; g.fillStyle = '#8a8a9a';
  g.fillText('♥ 12.4K   💬 318', 256, 590);
  return c;
}
// hand-drawn landmark map: winding path, trees, labelled spots. landmarks=true adds red X marks.
function mapCanvas(withLandmarks) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  g.fillStyle = '#f2e8c8'; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = '#8a8078'; g.lineWidth = 3; g.strokeRect(14, 14, 484, 612);
  // winding path
  g.strokeStyle = '#b08a4a'; g.lineWidth = 26; g.lineCap = 'round';
  g.beginPath(); g.moveTo(60, 580); g.bezierCurveTo(180, 480, 120, 380, 260, 320);
  g.bezierCurveTo(380, 270, 300, 160, 430, 90); g.stroke();
  // trees
  g.fillStyle = '#5d8a3a';
  for (const [tx, ty] of [[90, 140], [400, 420], [430, 200], [150, 480]]) {
    g.beginPath(); g.arc(tx, ty, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#6a4a32'; g.fillRect(tx - 6, ty + 28, 12, 26); g.fillStyle = '#5d8a3a';
  }
  g.font = '900 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b2b33';
  g.lineWidth = 7; g.strokeStyle = '#f2e8c8';
  const label = (t, x, y) => { g.strokeText(t, x, y); g.fillText(t, x, y); };
  label('HOME', 110, 540); label('PARK', 330, 330); label('CAFE', 420, 60);
  if (withLandmarks) {
    g.strokeStyle = '#c0302c'; g.lineWidth = 10; g.lineCap = 'round';
    for (const [mx, my] of [[110, 500], [330, 290], [420, 100]]) {
      g.beginPath(); g.moveTo(mx - 22, my - 22); g.lineTo(mx + 22, my + 22); g.stroke();
      g.beginPath(); g.moveTo(mx + 22, my - 22); g.lineTo(mx - 22, my + 22); g.stroke();
    }
    g.font = '900 34px Arial'; g.fillStyle = '#c0302c';
    g.fillText('YOU WERE HERE', 256, 610);
  } else {
    g.font = '900 34px Arial'; g.fillStyle = '#8a8078';
    g.fillText('NOTHING HERE', 256, 610);
  }
  return c;
}
// open-book page: "PAGE 1" in big type with ruled lines.
function bookPageCanvas() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#b8b0a0'; g.lineWidth = 2;
  for (let y = 60; y < 384; y += 48) { g.beginPath(); g.moveTo(30, y); g.lineTo(482, y); g.stroke(); }
  g.font = '900 84px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#2b2b33'; g.fillText('PAGE 1', 256, 190);
  g.strokeStyle = '#c0302c'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(110, 250); g.lineTo(400, 242); g.stroke();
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
// desk chair: seat + back + 4 legs, facing +z (ry to turn).
const chair = (parent, x, z, ry = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  add(tbox(0.55, 0.08, 0.55, 1), M2.woodDark, 0, 0.45, 0, g);
  add(tbox(0.55, 0.65, 0.08, 1), M2.woodDark, 0, 0.8, -0.26, g);
  for (const [lx, lz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]])
    add(tbox(0.07, 0.45, 0.07, 1), M2.woodDark, lx, 0.22, lz, g, { cast: false });
  return g;
};
// tall bookshelf: side boards + 4 shelves of coloured book boxes.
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
// brass gear: toothed wheel in the XY plane (rotation.z spins it).
const gear = (parent, x, y, z, r) => {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  add(new THREE.CylinderGeometry(r, r, 0.12, 24), M2.brass, 0, 0, 0, g).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const tooth = add(tbox(0.14, 0.16, 0.12, 1), M2.brass, Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05), 0, g, { cast: false });
    tooth.rotation.z = a;
  }
  add(new THREE.CylinderGeometry(r * 0.25, r * 0.25, 0.2, 12), M2.gearIron, 0, 0, 0, g, { cast: false }).rotation.x = Math.PI / 2;
  return g;
};

// ---------- BEDROOM (0,0,0) — night ----------
// local coords: bed (0,0,-1.2), nightstand (-2.2,0,-1.5) + lamp, moon window (-2.8,2.3,-4.4),
// wall clock (2.2,2.0,-4.4, fades in 'ignorevanish'), rug (0,0,0.8), phone prop (0.15,1.15,0.2).
const bedroom = new THREE.Group(); bedroom.position.set(0, 0, 0); world.add(bedroom);
const bedFloor = add(new THREE.PlaneGeometry(14, 12), M2.plankFloor, 0, 0.01, -2, bedroom, { cast: false }); bedFloor.rotation.x = -Math.PI / 2;
add(tbox(14, 7.0, 0.2, 2), M2.wallDark, 0, 3.5, -4.5, bedroom, { cast: false });
// moon window (pale blue glass, wood frame + cross bars, crescent moon)
add(new THREE.PlaneGeometry(1.6, 1.4), M2.moonGlow, -2.8, 2.3, -4.36, bedroom, { cast: false });
for (const [wx, wy, ww, wh] of [[-2.8, 3.05, 1.8, 0.1], [-2.8, 1.55, 1.8, 0.1], [-3.65, 2.3, 0.1, 1.6], [-1.95, 2.3, 0.1, 1.6]])
  add(tbox(ww, wh, 0.06, 1), M2.woodDark, wx, wy, -4.34, bedroom, { cast: false });
add(tbox(0.06, 1.4, 0.05, 1), M2.woodDark, -2.8, 2.3, -4.33, bedroom, { cast: false });
add(tbox(1.6, 0.06, 0.05, 1), M2.woodDark, -2.8, 2.3, -4.33, bedroom, { cast: false });
const moon = add(new THREE.CircleGeometry(0.22, 20), toon({ color: '#f4f6fa' }), -2.5, 2.6, -4.34, bedroom, { cast: false });
moon.rotation.y = 0;
// bed: frame + mattress + pillow + blanket
add(tbox(1.6, 0.35, 2.2, 1), M2.woodDark, 0, 0.18, -1.2, bedroom);
add(tbox(1.5, 0.18, 2.1, 1), M2.bedBlue, 0, 0.44, -1.2, bedroom);
add(tbox(1.5, 0.12, 1.1, 1), M2.blanket, 0, 0.55, -0.75, bedroom, { cast: false });
add(tbox(0.7, 0.14, 0.45, 1), M2.pillow, -0.35, 0.58, -2.0, bedroom, { cast: false });
add(tbox(0.7, 0.14, 0.45, 1), M2.pillow, 0.35, 0.58, -2.0, bedroom, { cast: false });
// nightstand + lamp + book stack + mug
add(tbox(0.7, 0.55, 0.5, 1), M2.woodLight, -2.2, 0.28, -1.5, bedroom);
add(new THREE.CylinderGeometry(0.05, 0.07, 0.5, 8), M2.pole, -2.2, 0.8, -1.5, bedroom, { cast: false });
add(new THREE.ConeGeometry(0.22, 0.28, 10, 1, true), M2.lampGlow, -2.2, 1.15, -1.5, bedroom, { cast: false });
add(new THREE.SphereGeometry(0.08, 8, 6), M2.lampGlow, -2.2, 1.02, -1.5, bedroom, { cast: false });
add(tbox(0.4, 0.07, 0.3, 1), bookMats[1], -2.2, 0.59, -1.35, bedroom, { cast: false });
add(tbox(0.35, 0.06, 0.28, 1), bookMats[3], -2.18, 0.65, -1.36, bedroom, { cast: false });
add(new THREE.CylinderGeometry(0.08, 0.07, 0.14, 10), M2.sofaCushion, -1.95, 0.62, -1.6, bedroom, { cast: false });
// bedroom wall clock (small, fades out in 'ignorevanish' — the clock goes quiet)
const bedroomClock = new THREE.Group(); bedroomClock.position.set(2.2, 2.0, -4.4); bedroom.add(bedroomClock);
add(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 24), M2.woodDark, 0, 0, 0, bedroomClock, { cast: false }).rotation.x = Math.PI / 2;
const bedroomClockFace = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), toon({ map: P.tex(clockFaceCanvas(true)) }));
bedroomClockFace.position.set(0, 0, 0.04); bedroomClockFace.castShadow = true; bedroomClock.add(bedroomClockFace);
// rug + slippers
const bedRug = add(new THREE.PlaneGeometry(3.2, 2.2), M2.rugBlue, 0, 0.02, 0.8, bedroom, { cast: false }); bedRug.rotation.x = -Math.PI / 2;
add(tbox(0.28, 0.08, 0.12, 1), M2.sofaRed, -0.9, 0.05, 0.2, bedroom, { cast: false });
add(tbox(0.28, 0.08, 0.12, 1), M2.sofaRed, -0.55, 0.05, 0.25, bedroom, { cast: false });
// HERO PROP — the phone: dark rounded slab + glowing feed screen (texture swapped per shot).
// The screen faces +z (toward the camera); the hero sits behind it at z 0.5.
const phoneProp = new THREE.Group(); phoneProp.position.set(0.35, 1.05, 0.85); phoneProp.rotation.x = -0.15; bedroom.add(phoneProp);
add(tbox(0.42, 0.78, 0.05, 1), M2.phoneDark, 0, 0, 0, phoneProp);
const feedTex = {
  joke: P.tex(feedCanvas('A JOKE', 'joke')),
  dance: P.tex(feedCanvas('A DANCE', 'dance')),
  cat: P.tex(feedCanvas('A CAT', 'cat')),
  ad: P.tex(feedCanvas('AN AD', 'ad')),
};
const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.48), new THREE.MeshBasicMaterial({ map: feedTex.joke }));
phoneScreen.position.set(0, 0.06, 0.03); phoneProp.add(phoneScreen);
add(new THREE.CircleGeometry(0.02, 10), M2.phoneDark, 0, -0.34, 0.03, phoneProp, { cast: false });

// ---------- STUDY (45,0,0) — day ----------
// local coords: desk (0,0.78,-0.8), chair (0,0,-0.1), wall clock (0,2.0,-4.4) + second hand,
// day window (-2.8,2.3,-4.4), bookshelf (2.6,0,-3.6), open book "PAGE 1" (0,1.03,-1.5),
// kitchen timer (0.6,0.9,-0.7, 'bursts' only), rug (0,0,0.8).
const study = new THREE.Group(); study.position.set(45, 0, 0); world.add(study);
const studyFloor = add(new THREE.PlaneGeometry(14, 12), M2.plankFloor, 0, 0.01, -2, study, { cast: false }); studyFloor.rotation.x = -Math.PI / 2;
add(tbox(14, 7.0, 0.2, 2), M2.wallCream, 0, 3.5, -4.5, study, { cast: false });
add(new THREE.PlaneGeometry(1.6, 1.4), M2.windowGlow, -2.8, 2.3, -4.36, study, { cast: false });
for (const [wx, wy, ww, wh] of [[-2.8, 3.05, 1.8, 0.1], [-2.8, 1.55, 1.8, 0.1], [-3.65, 2.3, 0.1, 1.6], [-1.95, 2.3, 0.1, 1.6]])
  add(tbox(ww, wh, 0.06, 1), M2.woodDark, wx, wy, -4.34, study, { cast: false });
add(tbox(0.06, 1.4, 0.05, 1), M2.woodDark, -2.8, 2.3, -4.33, study, { cast: false });
add(tbox(1.6, 0.06, 0.05, 1), M2.woodDark, -2.8, 2.3, -4.33, study, { cast: false });
// study wall clock: bare dial + separate 3D hands (second hand ticks once a second)
const studyClock = new THREE.Group(); studyClock.position.set(0, 2.0, -4.4); study.add(studyClock);
add(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 28), M2.woodDark, 0, 0, 0, studyClock, { cast: false }).rotation.x = Math.PI / 2;
const studyClockFace = new THREE.Mesh(new THREE.CircleGeometry(0.54, 28), toon({ map: P.tex(clockFaceCanvas(false)) }));
studyClockFace.position.set(0, 0, 0.05); studyClockFace.castShadow = true; studyClock.add(studyClockFace);
const studyHourHand = add(tbox(0.05, 0.28, 0.02, 1), M2.phoneDark, 0, 0.14, 0.06, studyClock, { cast: false });
const studyMinHand = add(tbox(0.04, 0.42, 0.02, 1), M2.phoneDark, 0.02, 0.2, 0.06, studyClock, { cast: false });
const studySecHand = new THREE.Group(); studySecHand.position.set(0, 0, 0.07); studyClock.add(studySecHand);
add(tbox(0.025, 0.48, 0.015, 1), M2.timerRed, 0, 0.2, 0, studySecHand, { cast: false });
add(new THREE.SphereGeometry(0.04, 8, 6), M2.timerRed, 0, 0, 0.01, studyClock, { cast: false });
// desk + papers + chair + pencil cup + mug
add(tbox(2.2, 0.12, 1.0, 1), M2.woodLight, 0, 0.78, -0.8, study);
for (const [lx, lz] of [[-1.0, -1.2], [1.0, -1.2], [-1.0, -0.4], [1.0, -0.4]])
  add(tbox(0.1, 0.78, 0.1, 1), M2.woodDark, lx, 0.39, lz, study, { cast: false });
add(tbox(0.5, 0.02, 0.35, 1), M2.boardCream, -0.5, 0.85, -0.8, study, { cast: false });
add(tbox(0.4, 0.02, 0.3, 1), M2.boardCream, 0.45, 0.85, -0.7, study, { cast: false });
chair(study, -1.2, -0.1, 0.15);
add(new THREE.CylinderGeometry(0.09, 0.08, 0.16, 10), M2.timerRed, 0.85, 0.92, -1.05, study, { cast: false });
add(new THREE.CylinderGeometry(0.08, 0.07, 0.14, 10), M2.sofaCushion, -0.9, 0.91, -1.0, study, { cast: false });
// bookshelf with coloured books
shelfUnit(study, 2.6, -3.6);
// big open book with the "PAGE 1" page (desk, tilted up toward the camera)
const studyBook = new THREE.Group(); studyBook.position.set(0, 1.03, -1.5); studyBook.rotation.x = 0.45; study.add(studyBook);
add(tbox(1.5, 0.06, 0.62, 1), M2.woodDark, 0, -0.03, 0, studyBook, { cast: false });
const pageL = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.55), M2.boardCream);
pageL.rotation.x = -Math.PI / 2; pageL.rotation.z = 0.06; pageL.position.set(-0.37, 0.02, 0); pageL.receiveShadow = true; studyBook.add(pageL);
const pageR = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.55), toon({ map: P.tex(bookPageCanvas()) }));
pageR.rotation.x = -Math.PI / 2; pageR.rotation.z = -0.06; pageR.position.set(0.37, 0.02, 0); pageR.receiveShadow = true; studyBook.add(pageR);
// kitchen timer ('bursts' only): red cylinder + white dial + bell
const timerProp = new THREE.Group(); timerProp.position.set(0.6, 0.9, -0.7); study.add(timerProp);
add(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 20), M2.timerRed, 0, 0, 0, timerProp, { cast: false }).rotation.x = Math.PI / 2;
const timerFace = new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), toon({ map: P.tex(clockFaceCanvas(false)) }));
timerFace.position.set(0, 0, 0.06); timerProp.add(timerFace);
add(new THREE.SphereGeometry(0.05, 8, 6), M2.brass, 0, 0.2, 0, timerProp, { cast: false });
const studyRug = add(new THREE.PlaneGeometry(3.2, 2.2), M2.rugRed, 0, 0.02, 0.8, study, { cast: false }); studyRug.rotation.x = -Math.PI / 2;

// ---------- CLOCKWORK (-45,0,0) — night ----------
// local coords: giant clock face (0,2.2,-3.5) r1.3, gears (-0.9,1.6,-3.2) / (0.9,1.5,-3.2) /
// (0,0.9,-3.0), pendulum (0,0,-2.6) swings, brass floor, drifting feed cards ('nothingstuck').
const clockwork = new THREE.Group(); clockwork.position.set(-45, 0, 0); world.add(clockwork);
const cwFloor = add(new THREE.PlaneGeometry(14, 12), M2.labFloor, 0, 0.01, -2, clockwork, { cast: false }); cwFloor.rotation.x = -Math.PI / 2;
add(tbox(14, 7.0, 0.2, 2), M2.wallDark, 0, 3.5, -4.5, clockwork, { cast: false });
// brass pipes along the back wall + rivet dots
for (const px of [-2.5, 2.5]) add(new THREE.CylinderGeometry(0.09, 0.09, 6.5, 8), M2.brass, px, 3.25, -4.35, clockwork, { cast: false });
add(tbox(6.0, 0.18, 0.18, 1), M2.brass, 0, 4.6, -4.35, clockwork, { cast: false });
// GIANT CLOCK — the clock inside the head (shrinks in 'collapses')
const clockGroup = new THREE.Group(); clockGroup.position.set(0, 2.2, -3.5); clockwork.add(clockGroup);
add(new THREE.CylinderGeometry(1.35, 1.35, 0.14, 36), M2.brass, 0, 0, 0, clockGroup, { cast: false }).rotation.x = Math.PI / 2;
const giantFace = new THREE.Mesh(new THREE.CircleGeometry(1.3, 36), toon({ map: P.tex(clockFaceCanvas(true)) }));
giantFace.position.set(0, 0, 0.08); giantFace.castShadow = true; clockGroup.add(giantFace);
add(new THREE.TorusGeometry(1.32, 0.07, 8, 36), M2.woodDark, 0, 0, 0.08, clockGroup, { cast: false });
// three brass gears in front of the giant clock
const gearA = gear(clockwork, -1.3, 1.6, -3.2, 0.5);
const gearB = gear(clockwork, 0.9, 1.5, -3.2, 0.4);
const gearC = gear(clockwork, 0, 0.9, -3.0, 0.35);
// pendulum: rod + bob, pivoting at the top (y 2.6), swings in front of the clock
const pendulum = new THREE.Group(); pendulum.position.set(0, 2.6, -2.6); clockwork.add(pendulum);
add(tbox(0.06, 1.9, 0.06, 1), M2.brass, 0, -0.95, 0, pendulum, { cast: false });
add(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20), M2.brass, 0, -1.9, 0, pendulum, { cast: false }).rotation.x = Math.PI / 2;
add(new THREE.SphereGeometry(0.08, 8, 6), M2.brass, 0, 0, 0, pendulum, { cast: false });
// small gears + chains on the floor (detail props)
gear(clockwork, -2.2, 0.15, -1.0, 0.22); gear(clockwork, 2.3, 0.15, -0.8, 0.18);
add(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), M2.gearIron, -2.8, 1.1, -4.3, clockwork, { cast: false });
add(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), M2.gearIron, 2.8, 1.1, -4.3, clockwork, { cast: false });
// drifting feed cards ('nothingstuck' only): they fade and drift away
const feedDrift = new THREE.Group(); feedDrift.position.set(0, 0, 0); clockwork.add(feedDrift);
const driftCards = [];
for (let i = 0; i < 3; i++) {
  const tex = [feedTex.joke, feedTex.dance, feedTex.cat][i];
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9 }));
  m.position.set(-0.9 + i * 0.9, 1.6 + (i % 2) * 0.4, -1.2 - i * 0.3);
  m.rotation.z = (i - 1) * 0.15; feedDrift.add(m); driftCards.push(m);
}

// ---------- PARK (90,0,0) — golden -> sunset ----------
// local coords: bench (-2,0,-1.5), path (0,0,-2), trees (+-4,0,-5), landmark map easel (0,0,-2.2).
const park = new THREE.Group(); park.position.set(90, 0, 0); world.add(park);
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
// HERO PROP — landmark map on an easel (blank in 'landmark', landmarks appear in 'fix')
const mapEasel = easel(park, 0, -2.2, 1.6, 2.0, 1.7);
const mapTexBlank = P.tex(mapCanvas(false));
const mapTexMarks = P.tex(mapCanvas(true));
const mapBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), toon({ map: mapTexBlank }));
mapBoard.position.set(0, 1.7, 0.07); mapBoard.castShadow = true; mapBoard.receiveShadow = true; mapEasel.add(mapBoard);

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
  // ---- gears: spin slowly normally, FAST in 'brainbusy', slow in 'nothingleft',
  // frozen from 'clockquiet' on (the clock goes quiet)
  let gearAngle;
  if (S.id === 'brainbusy') gearAngle = f * 0.12;
  else if (S.id === 'nothingleft') gearAngle = 1193 * 0.03 + (f - 1193) * 0.008;
  else if (['clockquiet', 'collapses', 'nevercounted', 'nothingstuck'].includes(S.id)) gearAngle = 1270 * 0.03;
  else gearAngle = f * 0.03;
  gearA.rotation.z = gearAngle; gearB.rotation.z = -gearAngle * 1.25; gearC.rotation.z = gearAngle * 1.6;
  // ---- pendulum: swings until 'clockquiet', then eases to still over f1270-1300
  const swingAmp = ['clockquiet', 'collapses', 'nevercounted', 'nothingstuck'].includes(S.id)
    ? Math.max(0, 1 - (f - 1270) / 30) * 0.35 : 0.35;
  pendulum.rotation.z = Math.sin(f * 0.12) * swingAmp;
  // ---- giant clock shrinks in 'collapses' (1 -> 0.45) and stays small after
  const shrink = S.id === 'collapses' ? 1 - 0.55 * smooth01(ramp01(f, 1324, 1386))
    : (['nevercounted', 'nothingstuck'].includes(S.id) ? 0.45 : 1);
  clockGroup.scale.setScalar(shrink);
  // ---- bedroom wall clock fades out in 'ignorevanish' once the hours vanish (f >= 730)
  bedroomClock.visible = !(S.id === 'ignorevanish' && f >= 730);
  // ---- phone feed screen: JOKE / DANCE / CAT / AD by frame; fast cycle while swiping
  let feed = 'joke';
  if (S.id === 'jokedance') feed = f < 843 ? 'joke' : 'dance';
  else if (S.id === 'catad') feed = f < 907 ? 'cat' : 'ad';
  else if (['grabs', 'choosingswipe', 'dozens'].includes(S.id)) feed = ['joke', 'dance', 'cat', 'ad'][Math.floor(f / 12) % 4];
  phoneScreen.material.map = feedTex[feed]; phoneScreen.material.needsUpdate = true;
  phoneProp.visible = ['hook', 'ignorevanish', 'openphone', 'jokedance', 'catad', 'grabs', 'choosingswipe', 'dozens'].includes(S.id);
  // ---- study second hand: one tick per second (discrete steps)
  studySecHand.rotation.z = -Math.floor(f / 30) * (Math.PI * 2 / 60);
  // ---- kitchen timer: 'bursts' only
  timerProp.visible = (S.id === 'bursts');
  // ---- landmark map: blank until the fix lands (f >= 2250), then red X marks appear
  mapBoard.material.map = f >= 2250 ? mapTexMarks : mapTexBlank;
  mapBoard.material.needsUpdate = true;
  // ---- drifting feed cards: 'nothingstuck' only, fading and drifting away
  feedDrift.visible = (S.id === 'nothingstuck');
  if (feedDrift.visible) {
    const u = ramp01(f, 2022, 2075);
    driftCards.forEach((m, i) => { m.position.y = 1.6 + (i % 2) * 0.4 + u * 0.5; m.material.opacity = 0.9 * (1 - u * 0.8); m.rotation.z = (i - 1) * 0.15 + u * 0.4; });
  }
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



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
// Seven sets, one world. ISLAND (0,0,0) — rainy island, overcast: green cliff mound,
//   grey sea, cottage, hero with the question.
// GLOBE (-45,0,0) — giant spinning globe plaza, day: globe r 1.6 on a bronze stand,
//   chart easel ('three_b' only), minis around it.
// MAPWALL (45,0,0) — world-map wall, day: big painted map board (red empire patches),
//   Union Jack pole, small globe on a table.
// HARBOUR (-90,0,0) — tall ship at a pier, golden hour: wooden pier, ship with sails + Jack.
// FACTORY (90,0,0) — Industrial Revolution, evening: brick building, chimneys + smoke,
//   big spinning bronze gear, crates.
// CINEMA (-135,0,0) — Hollywood, night: facade + marquee FX, film reel, torch monument, palms.
// SUNSET (135,0,0) — hilltop globe at sunset: globe r 1.2, bench, trees, hero + students.
// FACTS the pictures must get right: British Empire peak 1922 = a quarter of the world's land
// (map board paints the empire red); ~1.5B speakers, ~3 learners per native (3-to-1 chart);
// the Union Jack is blue field + white saltire + red cross.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground: one big grass plane under every set (each set adds its own floor on top)
const ground = add(new THREE.PlaneGeometry(400, 260), texM(P.plaster(8), 30, 20, '#7a9a5a'), 0, -0.02, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the English sets
const flagMat = (hex, seed = 21) => texM(P.mottle(P.texFlat(hex), seed, 1.2), 1, 1, '#ffffff');
const M2 = {
  pole: toon({ color: '#6a6a6a' }),
  goldCap: toon({ color: '#d9a845' }),
  grassPatch: texM(P.grass(6), 10, 10, '#7aa64c'),
  fieldGreen: texM(P.grass(6), 10, 10, '#7aa64c'),
  cobble: texM(P.cobble(12), 4, 4),
  sea: texM(P.mottle(P.texFlat('#3a7a9c'), 21, 1.2), 3, 3, '#ffffff'),
  seaLight: texM(P.mottle(P.texFlat('#6ab8cc'), 22, 1.2), 3, 3, '#ffffff'),
  seaGrey: texM(P.mottle(P.texFlat('#5a7a8a'), 24, 1.2), 3, 3, '#ffffff'),
  boardCream: texM(P.plaster(8), 1, 1, '#e8dcb8'),
  boardDark: texM(P.plaster(8), 1, 1, '#4a4468'),
  woodDark: toon({ color: '#7a5434' }),
  woodLight: toon({ color: '#a8763e' }),
  houseA: texM(P.plaster(8), 2, 2, '#e8c890'),
  roof: texM(P.roof(9), 2, 2),
  dark: toon({ color: '#2b2430' }),
  bush: texM(P.grass(28), 2, 2),
  palmTrunk: texM(P.texFlat('#6a4a32', 29), 1, 1),
  palmLeaf: texM(P.grass(26), 2, 2, '#4a7a3a'),
  stone: texM(P.stone(4, 40, 14, 72), 1, 1, '#d8c9a6'),
  lampGlow: toon({ color: '#ffe2a8' }),
  flowerRed: toon({ color: '#c0302c' }),
  flowerYellow: toon({ color: '#f2c230' }),
  hedge: texM(P.grass(6), 4, 4, '#4a7a3a'),
  sailWhite: new THREE.MeshToonMaterial({ gradientMap: grad, color: '#f2ead8', side: THREE.DoubleSide }),
  brick: texM(P.plaster(8), 2, 2, '#a85a3a'),
  posterRed: toon({ color: '#b8282b' }),
  posterBlue: toon({ color: '#2b4a8a' }),
  dirt: texM(P.dirt(7), 6, 6),
  plankFloor: texM(P.planks(1), 2, 2),
};

// world-map canvas (equirectangular 1024x512): blue ocean + green continents;
// empire=true paints the 1922 British Empire red (Canada, India, Australia, S Africa, Britain).
function worldMapCanvas(empire) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#3a7ab8'; g.fillRect(0, 0, 1024, 512);
  const r = P.rng(7);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 4 + r() * 18, 3 + r() * 10, 0, 0, 7); g.fill(); }
  const blob = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const GREEN = '#5a9a4a', GREEN2 = '#6aa854';
  blob(180, 130, 110, 70, GREEN); blob(150, 90, 70, 40, GREEN2); // N America
  blob(320, 330, 55, 80, GREEN); // S America
  blob(500, 110, 45, 35, GREEN2); // Europe
  blob(530, 260, 60, 90, GREEN); // Africa
  blob(700, 130, 140, 70, GREEN); blob(760, 90, 80, 40, GREEN2); // Asia
  blob(880, 360, 55, 35, GREEN); // Australia
  blob(512, 505, 260, 8, '#e8f0f4'); // Antarctica ice edge (thin strip at the bottom edge)
  if (empire) {
    const RED = '#c0302c';
    blob(180, 110, 90, 55, RED); // Canada
    blob(700, 210, 30, 35, RED); // India
    blob(880, 360, 55, 35, RED); // Australia
    blob(540, 330, 35, 40, RED); // S Africa
    blob(495, 95, 12, 10, RED); // Britain
  }
  return c;
}
// soft cloud texture shared by the smoke puffs (ndSkip: no ink outlines)
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0; pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, 3); return P.tex(c); })();
const puff = (parent, x, y, z, s) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, depthWrite: false }));
  m.position.set(x, y, z); m.scale.setScalar(s); m.userData.ndSkip = true; parent.add(m); return m;
};

// flag groups sway gently (worldState); dir = +1 flag flies +x from its pole, -1 flies -x.
const flagGroups = [];
// spin groups: globes rotate around Y, gear + film reel around Z (worldState).
const spinGroups = [];
// Union Jack field only (no pole): blue field + white saltire + red cross. Flies dir*x.
function jackField(parent, x, y, z, w, h, dir = 1) {
  const fg = new THREE.Group(); fg.position.set(x, y, z); parent.add(fg);
  add(tbox(w, h, 0.06, 1), flagMat('#2b4a8a'), dir * w / 2, 0, 0, fg, { cast: false });
  const diag = Math.hypot(w, h);
  for (const s of [1, -1]) { const d = add(tbox(diag, h * 0.28, 0.07, 1), flagMat('#f2f2f2'), dir * w / 2, 0, 0.01, fg, { cast: false }); d.rotation.z = s * Math.atan2(h, w); }
  add(tbox(w, h * 0.34, 0.08, 1), flagMat('#c0302c'), dir * w / 2, 0, 0.02, fg, { cast: false });
  add(tbox(w * 0.2, h, 0.08, 1), flagMat('#c0302c'), dir * w / 2, 0, 0.02, fg, { cast: false });
  flagGroups.push({ g: fg, phase: x * 1.7 + z });
  return fg;
}
function unionJack(parent, x, z, w, h, poleH, cy, dir = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.06, 0.08, poleH, 8), M2.pole, 0, poleH / 2, 0, g, { cast: false });
  add(new THREE.SphereGeometry(0.12, 8, 6), M2.goldCap, 0, poleH + 0.08, 0, g, { cast: false });
  jackField(g, 0, cy, 0, w, h, dir);
  return g;
}
// spinning globe on a bronze stand; returns the sphere mesh (spinGroups rotates it).
function globeOnStand(parent, x, y, z, r) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.09, 0.3, y - r + 0.4, 10), M.bronze, 0, (y - r + 0.4) / 2, 0, g, { cast: false });
  const ring = add(new THREE.TorusGeometry(r + 0.06, 0.05, 8, 32), M.bronze, 0, y, 0, g, { cast: false }); ring.rotation.x = 0.4;
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), toon({ map: P.tex(worldMapCanvas(false)) }));
  sphere.position.set(0, y, 0); sphere.castShadow = true; sphere.receiveShadow = true; g.add(sphere);
  spinGroups.push({ g: sphere, axis: 'y', speed: 0.003, phase: x });
  return sphere;
}
// big bronze gear, faces +z, spins around Z.
function gear(parent, x, y, z, r) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  add(new THREE.TorusGeometry(r, r * 0.16, 8, 24), M.bronze, 0, 0, 0, g);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const tooth = add(tbox(r * 0.22, r * 0.3, r * 0.16, 1), M.bronze, Math.cos(a) * (r + r * 0.1), Math.sin(a) * (r + r * 0.1), 0, g, { cast: false }); tooth.rotation.z = a; }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI + Math.PI / 4; const sp = add(tbox(r * 1.7, r * 0.18, r * 0.14, 1), M.iron, 0, 0, 0, g, { cast: false }); sp.rotation.z = a; }
  const hub = add(new THREE.CylinderGeometry(r * 0.25, r * 0.25, r * 0.3, 12), M.iron, 0, 0, 0, g, { cast: false }); hub.rotation.x = Math.PI / 2;
  spinGroups.push({ g, axis: 'z', speed: 0.004, phase: x });
  return g;
}
// film reel: torus + spokes + hub, faces +z, spins slowly around Z.
function filmReel(parent, x, y, z, r) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  add(new THREE.TorusGeometry(r, r * 0.12, 8, 24), M.iron, 0, 0, 0, g);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const sp = add(tbox(r * 1.8, r * 0.14, r * 0.1, 1), M2.woodDark, 0, 0, 0, g, { cast: false }); sp.rotation.z = a; }
  const hub = add(new THREE.CylinderGeometry(r * 0.22, r * 0.22, r * 0.24, 12), M.bronze, 0, 0, 0, g, { cast: false }); hub.rotation.x = Math.PI / 2;
  spinGroups.push({ g, axis: 'z', speed: 0.006, phase: x });
  return g;
}
// tall ship: hull + bow + deck + 2 masts + triangle sails + stern Jack.
function tallShip(parent, x, z) {
  const ship = new THREE.Group(); ship.position.set(x, -0.25, z); parent.add(ship);
  add(tbox(4.5, 1.0, 1.4, 2), M2.woodDark, 0, 0.9, 0, ship);
  const bow = add(new THREE.ConeGeometry(0.7, 1.6, 4), M2.woodDark, 2.9, 0.9, 0, ship); bow.rotation.z = -Math.PI / 2; bow.rotation.y = Math.PI / 4;
  add(tbox(4.5, 0.15, 1.4, 1), M2.woodLight, 0, 1.45, 0, ship, { cast: false });
  for (const mx of [-1.2, 1.2]) {
    add(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 8), M2.pole, mx, 3.4, 0, ship, { cast: false });
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(0, 3.2); shape.lineTo(1.5, 0.2); shape.closePath();
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(shape), M2.sailWhite);
    sail.position.set(mx, 1.8, 0); sail.castShadow = true; ship.add(sail);
  }
  unionJack(ship, -2.0, 0, 0.9, 0.6, 1.8, 1.5, 1);
  return ship;
}
// easel board (wood frame + cream panel) for FX cards; board centre y = cy.
const easel = (parent, x, z, w, h, cy, mat = M2.boardCream) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(tbox(w + 0.15, h + 0.15, 0.08, 1), M2.woodDark, 0, cy, -0.06, g);
  add(tbox(w, h, 0.1, 1), mat, 0, cy, 0, g);
  for (const s of [-1, 1]) { const leg = add(tbox(0.1, cy - h / 2 + 0.4, 0.1, 1), M2.woodDark, s * (w / 2 - 0.15), (cy - h / 2 + 0.4) / 2, 0.12, g, { cast: false }); leg.rotation.x = 0.12; }
  return g;
};
const lampPost = (parent, x, z) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 8), M2.pole, 0, 1.6, 0, g, { cast: false });
  add(new THREE.SphereGeometry(0.28, 10, 8), M2.lampGlow, 0, 3.35, 0, g, { cast: false });
  return g;
};
const palm = (parent, x, z, h = 4.5) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const t = add(new THREE.CylinderGeometry(0.18, 0.28, h, 6), M2.palmTrunk, 0, h / 2, 0, g); t.rotation.z = 0.08;
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const fr = add(new THREE.ConeGeometry(0.5, 2.2, 4), M2.palmLeaf, Math.cos(a) * 0.9, h + 0.2, Math.sin(a) * 0.9, g, { cast: false }); fr.rotation.z = Math.cos(a) * 1.1; fr.rotation.x = -Math.sin(a) * 1.1; }
  return g;
};
const bushAt = (parent, x, z, s = 1) => {
  const b = add(new THREE.SphereGeometry(0.7 * s, 10, 8), M2.bush, x, 0.35 * s, z, parent, { cast: false }); b.scale.y = 0.7; return b;
};
const rockAt = (parent, x, z, s = 1) => {
  const rk = add(tbox(0.6 * s, 0.45 * s, 0.5 * s, 1), M2.stone, x, 0.22 * s, z, parent, { cast: false }); rk.rotation.y = x * 0.7; return rk;
};

// ---------- ISLAND (0,0,0) — rainy island, overcast ----------
// local coords: traveller (0,0,0.5), cottage (-3.5,0,-4), cliff mound (0,0,-8), sea z -8..-30.
const island = new THREE.Group(); island.position.set(0, 0, 0); world.add(island);
const islandGrass = add(new THREE.PlaneGeometry(20, 14), M2.grassPatch, 0, 0.01, -2, island, { cast: false }); islandGrass.rotation.x = -Math.PI / 2;
const cliff = add(new THREE.SphereGeometry(6, 16, 12), M2.grassPatch, 0, -1.0, -8, island, { cast: false }); cliff.scale.set(1, 0.3, 0.7);
const islandSea = add(new THREE.PlaneGeometry(34, 18), M2.seaGrey, 0, 0.05, -21, island, { cast: false }); islandSea.rotation.x = -Math.PI / 2;
const islandShore = add(new THREE.PlaneGeometry(34, 1.2), M2.seaLight, 0, 0.06, -12.2, island, { cast: false }); islandShore.rotation.x = -Math.PI / 2;
// cottage: stone walls + cone roof + door + window
add(tbox(2.5, 2.0, 2.5, 2), M2.houseA, -3.5, 1.0, -4, island);
const cotRoof = add(new THREE.ConeGeometry(2.0, 1.2, 4), M2.roof, -3.5, 2.6, -4, island); cotRoof.rotation.y = Math.PI / 4;
add(box(0.7, 1.2, 0.1), M2.dark, -3.5, 0.6, -2.72, island, { cast: false });
add(box(0.6, 0.6, 0.1), M2.dark, -2.8, 1.4, -2.72, island, { cast: false });
add(box(0.6, 0.6, 0.1), M2.dark, -4.2, 1.4, -2.72, island, { cast: false });
bushAt(island, -5.5, -2, 1.1); bushAt(island, 4.5, -3, 1.0); bushAt(island, 5, 1, 0.8);
rockAt(island, -2.5, -1, 0.9); rockAt(island, 3, -0.5, 1.1); rockAt(island, 2.5, -5.5, 0.7);
lampPost(island, -5, -5);

// ---------- GLOBE (-45,0,0) — giant globe plaza, day ----------
// local coords: giant globe (-45,1.7,-2.5) r 1.6 on stand, chart easel (0,0,-1.2) 'three_b' ONLY,
// minis at z 0.5-1.3, lamps (+-3.5,0,-3).
const globeSet = new THREE.Group(); globeSet.position.set(-45, 0, 0); world.add(globeSet);
const plaza = add(new THREE.PlaneGeometry(16, 12), M2.stone, 0, 0.01, -2, globeSet, { cast: false }); plaza.rotation.x = -Math.PI / 2;
globeOnStand(globeSet, 0, 1.7, -2.5, 1.6);
// 3-to-1 chart easel — visible ONLY in the 'three_b' shot (else it occludes the globe)
const chartEasel = easel(globeSet, 0, -0.5, 2.2, 3.4, 2.0);
lampPost(globeSet, -3.5, -3); lampPost(globeSet, 3.5, -3);
bushAt(globeSet, -5.5, -3, 1.1); bushAt(globeSet, 5.5, -3.5, 1.0); bushAt(globeSet, 6, 1, 0.8);
rockAt(globeSet, -3.5, -0.5, 0.9);

// ---------- MAPWALL (45,0,0) — world-map wall, day ----------
// local coords: map board (0,2.2,-4) 4.4x2.2, Union Jack pole (1.4,0,-2.5),
// small globe on table (-2.2,1.7,-2.5) r 0.9, traveller (0,0,0.5).
const mapwall = new THREE.Group(); mapwall.position.set(45, 0, 0); world.add(mapwall);
const mapFloor = add(new THREE.PlaneGeometry(12, 10), M2.plankFloor, 0, 0.01, -2, mapwall, { cast: false }); mapFloor.rotation.x = -Math.PI / 2;
// big painted map board: canvas texture on a plane + wood backing + legs
const mapBoard = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), toon({ map: P.tex(worldMapCanvas(true)) }));
mapBoard.position.set(0, 2.2, -4); mapBoard.castShadow = true; mapBoard.receiveShadow = true; mapwall.add(mapBoard);
add(tbox(4.5, 2.3, 0.1, 1), M2.woodDark, 0, 2.2, -4.06, mapwall);
for (const s of [-1, 1]) add(tbox(0.12, 1.1, 0.12, 1), M2.woodDark, s * 1.8, 0.55, -4.0, mapwall, { cast: false });
const mapJack = unionJack(mapwall, 1.4, -2.5, 1.3, 0.9, 3.6, 2.9, -1);
// small globe on a wooden table
add(tbox(1.2, 0.8, 0.8, 1), M2.woodLight, -2.2, 0.4, -2.5, mapwall);
globeOnStand(mapwall, -2.2, 1.7, -2.5, 0.9);
bushAt(mapwall, -4.5, -3, 1.0); bushAt(mapwall, 4.5, -3.5, 1.1);
lampPost(mapwall, -4, -3.5); lampPost(mapwall, 4, -3.5);

// ---------- HARBOUR (-90,0,0) — tall ship, golden hour ----------
// local coords: tall ship (0,0,-6), pier (0,0,0), sailor (1.4,0,0.5), sea z -12..-30.
const harbour = new THREE.Group(); harbour.position.set(-90, 0, 0); world.add(harbour);
const pier = add(new THREE.PlaneGeometry(8, 4), M2.plankFloor, 0, 0.05, 0, harbour, { cast: false }); pier.rotation.x = -Math.PI / 2;
for (const [px, pz] of [[-3.5, -1.5], [3.5, -1.5], [-3.5, 1.5], [3.5, 1.5]]) add(new THREE.CylinderGeometry(0.09, 0.11, 1.2, 6), M2.woodDark, px, 0.1, pz, harbour, { cast: false });
const harSea = add(new THREE.PlaneGeometry(34, 18), M2.sea, 0, 0.05, -21, harbour, { cast: false }); harSea.rotation.x = -Math.PI / 2;
const harShore = add(new THREE.PlaneGeometry(34, 1.2), M2.seaLight, 0, 0.06, -12.2, harbour, { cast: false }); harShore.rotation.x = -Math.PI / 2;
tallShip(harbour, 0, -6);
add(tbox(1.0, 0.7, 0.7, 1), M2.woodLight, -2.5, 0.35, -0.5, harbour);
add(tbox(0.8, 0.55, 0.6, 1), M2.woodDark, -2.3, 1.0, -0.7, harbour, { cast: false });
rockAt(harbour, 3.5, -1, 0.9); bushAt(harbour, 4.5, -3, 0.9);

// ---------- FACTORY (90,0,0) — Industrial Revolution, evening ----------
// local coords: building (0,0,-6), chimneys (+-2,0,-6.5) + smoke, gear (1.8,1.2,-2.5),
// worker (-1.3,0,0.5), crates (-2.5,0,-1.5).
const factory = new THREE.Group(); factory.position.set(90, 0, 0); world.add(factory);
const factGround = add(new THREE.PlaneGeometry(14, 10), M2.cobble, 0, 0.01, -2, factory, { cast: false }); factGround.rotation.x = -Math.PI / 2;
add(tbox(6, 3.5, 3, 2), M2.brick, 0, 1.75, -6, factory);
add(tbox(6.4, 0.25, 3.4, 1), M2.dark, 0, 3.6, -6, factory);
for (const wx of [-2, 0, 2]) add(box(0.7, 0.9, 0.1), M2.dark, wx, 2.0, -4.48, factory, { cast: false });
add(box(1.0, 1.6, 0.1), M2.dark, 0, 0.8, -4.48, factory, { cast: false });
// chimneys + smoke puffs
for (const cx of [-2, 2]) {
  add(new THREE.CylinderGeometry(0.35, 0.42, 5, 10), M2.brick, cx, 2.5, -6.5, factory);
  add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 10), M2.dark, cx, 5.1, -6.5, factory, { cast: false });
  puff(factory, cx, 5.6, -6.5, 1.4); puff(factory, cx + 0.3, 6.1, -6.5, 1.8); puff(factory, cx - 0.2, 6.6, -6.5, 2.2);
}
gear(factory, 1.8, 1.2, -2.5, 0.9);
add(tbox(1.0, 0.7, 0.7, 1), M2.woodLight, -2.5, 0.35, -1.5, factory);
add(tbox(0.8, 0.55, 0.6, 1), M2.woodDark, -2.3, 1.0, -1.7, factory, { cast: false });
const barrel = add(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 10), M2.woodDark, 3.2, 0.45, -1, factory); barrel.rotation.z = 0.1;

// ---------- CINEMA (-135,0,0) — Hollywood, night ----------
// local coords: facade (0,0,-5) front z -4.0, marquee FX mounts on facade at z -3.85,
// reel (1.8,1.2,-2.5), torch monument (0,0,-3.2), starlet (1.2,0,0.5), palms (+-4.5,0,-6).
const cinema = new THREE.Group(); cinema.position.set(-135, 0, 0); world.add(cinema);
const cineFloor = add(new THREE.PlaneGeometry(12, 8), texM(P.plaster(8), 2, 2, '#b8a888'), 0, 0.01, -2, cinema, { cast: false }); cineFloor.rotation.x = -Math.PI / 2;
add(tbox(6, 4, 2, 2), texM(P.plaster(8), 2, 2, '#e8d8b8'), 0, 2, -5, cinema);
add(tbox(6.4, 0.3, 2.4, 1), M2.dark, 0, 4.1, -5, cinema);
add(box(1.0, 1.8, 0.1), M2.dark, 0, 0.9, -3.97, cinema, { cast: false });
// poster boards (red / blue panels on the facade)
add(tbox(1.2, 1.6, 0.08, 1), M2.posterRed, -2.2, 1.8, -3.96, cinema);
add(tbox(1.2, 1.6, 0.08, 1), M2.posterBlue, 2.2, 1.8, -3.96, cinema);
filmReel(cinema, 1.8, 1.2, -2.5, 0.9);
// torch monument: pedestal + pole + flame (the "new giant" the hero looks up at)
// visible ONLY in the 'giant' shot — in 'hollywood'/'movies' it blocks the marquee/reel.
const torchMonument = new THREE.Group(); torchMonument.position.set(0, 0, -3.2); cinema.add(torchMonument);
add(tbox(1.0, 2.0, 1.0, 1), M2.stone, 0, 1.0, 0, torchMonument);
add(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 8), M2.pole, 0, 2.6, 0, torchMonument, { cast: false });
add(new THREE.ConeGeometry(0.35, 0.9, 8), M2.lampGlow, 0, 3.6, 0, torchMonument, { cast: false });
palm(cinema, -4.5, -6, 4.5); palm(cinema, 4.5, -6, 4);
add(new THREE.SphereGeometry(0.28, 10, 8), M2.lampGlow, -3, 3.35, -3, cinema, { cast: false });
add(new THREE.SphereGeometry(0.28, 10, 8), M2.lampGlow, 3, 3.35, -3, cinema, { cast: false });

// ---------- SUNSET (135,0,0) — hilltop globe at sunset ----------
// local coords: globe (0,1.3,-2.5) r 1.2, bench (-2,0,-1.5), hill mound (0,0,-6),
// teacher (0.9,0,0.5), trees (+-4,0,-5).
const sunset = new THREE.Group(); sunset.position.set(135, 0, 0); world.add(sunset);
const sunGrass = add(new THREE.PlaneGeometry(20, 14), M2.fieldGreen, 0, 0.01, -2, sunset, { cast: false }); sunGrass.rotation.x = -Math.PI / 2;
const sunHill = add(new THREE.SphereGeometry(6, 16, 12), M2.fieldGreen, 0, -1.0, -6, sunset, { cast: false }); sunHill.scale.set(1, 0.3, 0.7);
globeOnStand(sunset, 0, 1.3, -2.5, 1.2);
// bench: seat + back + legs
add(tbox(1.6, 0.12, 0.6, 1), M2.woodDark, -2, 0.45, -1.5, sunset);
add(tbox(1.6, 0.7, 0.1, 1), M2.woodDark, -2, 0.85, -1.8, sunset);
for (const s of [-1, 1]) add(tbox(0.1, 0.45, 0.5, 1), M2.woodDark, -2 + s * 0.7, 0.22, -1.5, sunset, { cast: false });
const tree = (parent, x, z) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.15, 0.22, 1.6, 6), M2.palmTrunk, 0, 0.8, 0, g);
  const c1 = add(new THREE.ConeGeometry(1.0, 2.2, 8), M2.hedge, 0, 2.4, 0, g); c1.scale.y = 1.2;
  const c2 = add(new THREE.ConeGeometry(0.7, 1.6, 8), M2.hedge, 0, 3.6, 0, g); c2.scale.y = 1.2;
  return g;
};
tree(sunset, -4, -5); tree(sunset, 4, -5);
bushAt(sunset, -5, -2, 1.0); bushAt(sunset, 5, -2.5, 1.1);
{
  const r = P.rng(55);
  for (let i = 0; i < 8; i++) {
    const x = -6 + r() * 12, z = -1 - r() * 5;
    if (Math.abs(x) < 2.2 && z > -4) continue;
    add(new THREE.SphereGeometry(0.09, 6, 5), i % 2 ? M2.flowerRed : M2.flowerYellow, x, 0.35, z, sunset, { cast: false });
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 4), M2.hedge, x, 0.17, z, sunset, { cast: false });
  }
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
  // flags sway gently so the picture never freezes
  for (const fg of flagGroups) fg.g.rotation.y = 0.05 * Math.sin(W_.wave * 0.12 + fg.phase);
  // globes spin around Y, gear + film reel around Z
  for (const sp of spinGroups) {
    if (sp.axis === 'y') sp.g.rotation.y = W_.wave * sp.speed + sp.phase;
    else sp.g.rotation.z = W_.wave * sp.speed + sp.phase;
  }
  // hero props that exist for one shot only (else they pollute / occlude neighbours)
  chartEasel.visible = (S.id === 'three_b');
  // torch monument only in 'giant' (blocks the marquee in 'hollywood', the reel in 'movies')
  torchMonument.visible = (S.id === 'giant');
  // the big Jack occludes the FX cards in 'quarter' and 'fourlands' (it sits in front of them)
  mapJack.visible = !(S.id === 'quarter' || S.id === 'fourlands');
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



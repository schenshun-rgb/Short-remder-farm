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
// Seven sets, one world. QUIZ (0,0,0) — stage day: two flag poles (CHAD/ROMANIA),
//   quiz easel "SAME FLAG?", blue shade sample boards, grass + carpet.
// DESERT (-45,0,0) — golden hour: dunes, palm, Chad pole, 1959 easel.
// STREET (45,0,0) — European street day: cobbles, houses, Romania pole, 1848 easel.
// BEACH (-90,0,0) — day: sand, sea, palms, Indonesia (long) + Monaco (square) poles.
// FIELDS (90,0,0) — day: green fields, hedges, Ireland + Ivory Coast poles (mirrored).
// MUSEUM (-135,0,0) — night-blue interior: family chart board, palette board,
//   cross/star easels, French tricolour pole, mini tricolour stand, 1794 easel.
// UNHALL (135,0,0) — day: marble hall, table + 2004 document, Chad + Romania poles.
// FLAG COLOURS (exact): Chad navy #002654 / yellow #FECB00 / red #C60C30;
// Romania cobalt #002B7F / yellow #FCD116 / red #CE1126; Indonesia red #FF0000 / white;
// Monaco red #CE1126 / white; Ireland green #169B62 / white / orange #FF883E;
// Ivory Coast orange #F77F00 / white / green #009E60; Pan-African red/gold/green;
// Pan-Slavic white/blue #0039A6/red; France blue #002654 / white / red #ED2939.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground: one big sand plane under every set
const ground = add(new THREE.PlaneGeometry(400, 260), texM(P.plaster(8), 30, 20, '#d8b078'), 0, -0.02, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the flag sets
const flagMat = (hex, seed = 21) => texM(P.mottle(P.texFlat(hex), seed, 1.2), 1, 1, '#ffffff');
const M2 = {
  pole: toon({ color: '#6a6a6a' }),
  goldCap: toon({ color: '#d9a845' }),
  grassPatch: texM(P.grass(6), 10, 10, '#7aa64c'),
  fieldGreen: texM(P.grass(6), 10, 10, '#7aa64c'),
  sandDark: texM(P.plaster(8), 1, 1, '#c9a06a'),
  cobble: texM(P.cobble(12), 4, 4),
  sea: texM(P.mottle(P.texFlat('#3a7a9c'), 21, 1.2), 3, 3, '#ffffff'),
  seaLight: texM(P.mottle(P.texFlat('#6ab8cc'), 22, 1.2), 3, 3, '#ffffff'),
  beachSand: texM(P.dirt(7), 6, 6),
  carpet: texM(P.mottle(P.texFlat('#a32e2e'), 23, 1.2), 2, 2, '#ffffff'),
  museumFloor: texM(P.plaster(8), 2, 2, '#8a84a0'),
  museumWall: texM(P.plaster(8), 2, 2, '#5a5478'),
  unWallLight: texM(P.plaster(8), 2, 2, '#c9b896'),
  marbleFloor: texM(P.marble(10), 2, 2, '#d8d0c0'),
  unWall: texM(P.plaster(8), 2, 2, '#2a4a8a'),
  boardCream: texM(P.plaster(8), 1, 1, '#e8dcb8'),
  boardDark: texM(P.plaster(8), 1, 1, '#4a4468'),
  woodDark: toon({ color: '#7a5434' }),
  woodLight: toon({ color: '#a8763e' }),
  houseA: texM(P.plaster(8), 2, 2, '#e8c890'),
  houseB: texM(P.plaster(18, 28), 2, 2, '#d8a878'),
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
};
// exact flag colours (mottled so no face is a flat plane, hue stays true)
const FLAG = {
  chadBlue: '#002654', chadYellow: '#FECB00', chadRed: '#C60C30',
  romBlue: '#002B7F', romYellow: '#FCD116', romRed: '#CE1126',
  indoRed: '#FF0000', white: '#FFFFFF',
  ireGreen: '#169B62', ireOrange: '#FF883E',
  ivoOrange: '#F77F00', ivoGreen: '#009E60',
  panRed: '#CE1126', panGold: '#FCD116', panGreen: '#009E60',
  slavBlue: '#0039A6', frRed: '#ED2939', frBlue: '#002654',
};
const CHAD = [FLAG.chadBlue, FLAG.chadYellow, FLAG.chadRed];
const ROMANIA = [FLAG.romBlue, FLAG.romYellow, FLAG.romRed];
const INDONESIA = [FLAG.indoRed, FLAG.white];
const MONACO = [FLAG.romRed, FLAG.white];
const IRELAND = [FLAG.ireGreen, FLAG.white, FLAG.ireOrange];
const IVORY = [FLAG.ivoOrange, FLAG.white, FLAG.ivoGreen];
const FRANCE = [FLAG.frBlue, FLAG.white, FLAG.frRed];
const ITALY = [FLAG.ireGreen, FLAG.white, FLAG.frRed];
const PANAFRICAN = [FLAG.panRed, FLAG.panGold, FLAG.panGreen];
const PANSLAVIC = [FLAG.white, FLAG.slavBlue, FLAG.romRed];

// flag groups sway gently (worldState); dir = +1 flag flies +x from its pole, -1 flies -x.
const flagGroups = [];
function flagVertical(parent, x, z, cols, w = 1.5, h = 1.0, poleH = 4.1, cy = 3.35, dir = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.06, 0.08, poleH, 8), M2.pole, 0, poleH / 2, 0, g, { cast: false });
  add(new THREE.SphereGeometry(0.12, 8, 6), M2.goldCap, 0, poleH + 0.08, 0, g, { cast: false });
  const fg = new THREE.Group(); fg.position.set(0, cy, 0); g.add(fg);
  const sw = w / 3;
  cols.forEach((c, i) => add(tbox(sw, h, 0.06, 1), flagMat(c), dir * (sw / 2 + i * sw), 0, 0, fg, { cast: false }));
  flagGroups.push({ g: fg, phase: x * 1.7 + z });
  return g;
}
function flagHorizontal(parent, x, z, cols, w, h, poleH, cy, dir = 1) {
  // cols: [top, bottom]; flag flies dir*x from its pole.
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.06, 0.08, poleH, 8), M2.pole, 0, poleH / 2, 0, g, { cast: false });
  add(new THREE.SphereGeometry(0.12, 8, 6), M2.goldCap, 0, poleH + 0.08, 0, g, { cast: false });
  const fg = new THREE.Group(); fg.position.set(0, cy, 0); g.add(fg);
  cols.forEach((c, i) => add(tbox(w, h / 2, 0.06, 1), flagMat(c), dir * w / 2, (i === 0 ? h / 4 : -h / 4), 0, fg, { cast: false }));
  flagGroups.push({ g: fg, phase: x * 1.7 + z });
  return g;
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

// ---------- QUIZ (0,0,0) — flag-quiz stage, day ----------
// local coords: traveller (0,0,0.5), Chad pole (-1.6,0,-2.5), Romania pole (1.6,0,-2.5),
// flags 1.5w x 1.0h centre y 2.9 flying INWARD, quiz easel (0,0,-4.2),
// shade boards (+-0.55,1.2,-1.5) visible in 'shade' shot only.
const quiz = new THREE.Group(); quiz.position.set(0, 0, 0); world.add(quiz);
const quizGrass = add(new THREE.PlaneGeometry(20, 14), M2.grassPatch, 0, 0.01, -2, quiz, { cast: false }); quizGrass.rotation.x = -Math.PI / 2;
const quizCarpet = add(new THREE.PlaneGeometry(3, 6), M2.carpet, 0, 0.02, 0, quiz, { cast: false }); quizCarpet.rotation.x = -Math.PI / 2;
flagVertical(quiz, -1.6, -2.5, CHAD, 1.5, 1.0, 3.6, 2.9, 1);
flagVertical(quiz, 1.6, -2.5, ROMANIA, 1.5, 1.0, 3.6, 2.9, -1);
easel(quiz, 0, -4.2, 2.0, 2.4, 1.9);
// HERO PROP ECU: two solid blue sample boards — Chad's dark navy vs Romania's cobalt.
const shadeBoards = new THREE.Group(); shadeBoards.position.set(0, 0, -1.5); quiz.add(shadeBoards);
for (const [sx, col] of [[-0.55, FLAG.chadBlue], [0.55, FLAG.romBlue]]) {
  add(tbox(0.9, 1.4, 0.08, 1), flagMat(col), sx, 1.2, 0, shadeBoards);
  add(tbox(0.9, 0.08, 0.3, 1), M2.woodDark, sx, 0.45, 0, shadeBoards, { cast: false });
  add(tbox(0.08, 0.5, 0.08, 1), M2.woodDark, sx - 0.3, 0.25, 0, shadeBoards, { cast: false });
  add(tbox(0.08, 0.5, 0.08, 1), M2.woodDark, sx + 0.3, 0.25, 0, shadeBoards, { cast: false });
}
bushAt(quiz, -4, -4); bushAt(quiz, 4.2, -4.5, 1.2); bushAt(quiz, 5, 1, 0.9); bushAt(quiz, -5, 0.5, 0.8);
rockAt(quiz, -3, -1, 0.8); rockAt(quiz, 3.2, -0.5, 1.1); rockAt(quiz, 2.5, -5.5, 0.7);
lampPost(quiz, -3.5, -3); lampPost(quiz, 3.5, -3);

// ---------- DESERT (-45,0,0) — golden hour ----------
// local coords: traveller (0,0,0.5), Chad pole (1.3,0,-2.5), 1959 easel (-1.3,0,-2.2), palm (-3,0,-6).
const desert = new THREE.Group(); desert.position.set(-45, 0, 0); world.add(desert);
const desertSand = add(new THREE.PlaneGeometry(20, 14), M2.sandDark, 0, 0.01, -2, desert, { cast: false }); desertSand.rotation.x = -Math.PI / 2;
{
  const r = P.rng(31);
  for (let i = 0; i < 6; i++) {
    const x = -8 + r() * 16, z = -4 - r() * 8;
    if (Math.abs(x - 1.3) < 2 && z > -4) continue;
    const d = add(new THREE.SphereGeometry(3 + r() * 4, 12, 8), M2.sandDark, x, -0.3, z, desert, { cast: false });
    d.scale.set(1, 0.18 + r() * 0.08, 0.7);
  }
}
flagVertical(desert, 1.3, -2.5, CHAD, 1.5, 1.0, 3.6, 2.9, -1);
easel(desert, -1.3, -2.2, 2.0, 2.4, 1.9);
palm(desert, -3, -6, 4.5); palm(desert, 4.5, -7, 4);
rockAt(desert, -2.5, -1, 1.2); rockAt(desert, 3, -0.5, 0.9); rockAt(desert, 0.5, -5.5, 0.7);

// ---------- STREET (45,0,0) — European street, day ----------
// local coords: traveller (0,0,0.5), Romania pole (1.3,0,-2.5), 1848 easel (-1.2,0,-2.2), houses (x -4/+4, z -7).
const street = new THREE.Group(); street.position.set(45, 0, 0); world.add(street);
const streetCob = add(new THREE.PlaneGeometry(16, 12), M2.cobble, 0, 0.01, -2, street, { cast: false }); streetCob.rotation.x = -Math.PI / 2;
const house = (parent, x, z, w, d, h, mat) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(tbox(w, h, d, 2), mat, 0, h / 2, 0, g);
  const roofG = add(new THREE.ConeGeometry(w * 0.72, 1.4, 4), M2.roof, 0, h + 0.7, 0, g); roofG.rotation.y = Math.PI / 4;
  add(box(0.9, 1.7, 0.1), M2.dark, 0, 0.85, d / 2 + 0.03, g, { cast: false });
  add(box(0.6, 0.6, 0.1), M2.dark, w * 0.28, h * 0.62, d / 2 + 0.03, g, { cast: false });
  add(box(0.6, 0.6, 0.1), M2.dark, -w * 0.28, h * 0.62, d / 2 + 0.03, g, { cast: false });
  return g;
};
house(street, -4, -7, 4, 3.5, 3, M2.houseA);
house(street, 4, -7.5, 4.5, 4, 3.5, M2.houseB);
house(street, 0, -9.5, 5, 3.5, 3.2, M2.houseA);
flagVertical(street, 1.3, -2.5, ROMANIA, 1.5, 1.0, 3.6, 2.9, -1);
easel(street, -0.7, -2.2, 2.0, 2.4, 1.9);
lampPost(street, -3.5, -3);
add(tbox(1.2, 0.8, 0.8, 1), M2.woodLight, -3, 0.4, -1, street);
add(tbox(0.9, 0.6, 0.7, 1), M2.woodDark, -2.8, 1.1, -1.2, street, { cast: false });

// ---------- BEACH (-90,0,0) — tropical beach, day ----------
// local coords: traveller (0,0,0.5), Indonesia pole (-1.7,0,-2.5) flag 2.0x1.33,
// Monaco pole (1.7,0,-2.5) flag 1.4x1.75, sea z -12..-30, palms (-5,0,-6) (5,0,-8).
const beach = new THREE.Group(); beach.position.set(-90, 0, 0); world.add(beach);
const beachSand = add(new THREE.PlaneGeometry(20, 14), M2.beachSand, 0, 0.01, -2, beach, { cast: false }); beachSand.rotation.x = -Math.PI / 2;
const sea = add(new THREE.PlaneGeometry(34, 18), M2.sea, 0, 0.05, -21, beach, { cast: false }); sea.rotation.x = -Math.PI / 2;
const seaShore = add(new THREE.PlaneGeometry(34, 1.2), M2.seaLight, 0, 0.06, -12.2, beach, { cast: false }); seaShore.rotation.x = -Math.PI / 2;
flagHorizontal(beach, -1.7, -2.5, INDONESIA, 2.0, 1.33, 4.1, 3.1, 1);
flagHorizontal(beach, 1.7, -2.5, MONACO, 1.4, 1.75, 4.3, 3.1, -1);
palm(beach, -5, -6, 4.5); palm(beach, 5, -8, 4);
rockAt(beach, -3.5, -1, 1.0); rockAt(beach, 3.5, -0.5, 0.8); rockAt(beach, -6, -9, 1.2);
bushAt(beach, -6.5, -3, 0.9); bushAt(beach, 6.5, -4, 1.0);

// ---------- FIELDS (90,0,0) — green fields, day ----------
// local coords: traveller (0,0,0.5), Ireland pole (-1.0,0,-2.5), Ivory Coast pole (1.0,0,-2.5),
// flags 1.5w x 1.0h, hedges z -6, flowers scattered.
const fields = new THREE.Group(); fields.position.set(90, 0, 0); world.add(fields);
const fieldsGrass = add(new THREE.PlaneGeometry(20, 14), M2.fieldGreen, 0, 0.01, -2, fields, { cast: false }); fieldsGrass.rotation.x = -Math.PI / 2;
for (const hx of [-5, 0, 5]) add(tbox(4.5, 1.1, 0.8, 2), M2.hedge, hx, 0.55, -6, fields);
flagVertical(fields, -1.6, -2.5, IRELAND, 1.5, 1.0, 3.6, 2.9, 1);
flagVertical(fields, 1.6, -2.5, IVORY, 1.5, 1.0, 3.6, 2.9, -1);
{
  const r = P.rng(41);
  for (let i = 0; i < 10; i++) {
    const x = -7 + r() * 14, z = -1 - r() * 7;
    if (Math.abs(x) < 2.2 && z > -4) continue;
    add(new THREE.SphereGeometry(0.09, 6, 5), i % 2 ? M2.flowerRed : M2.flowerYellow, x, 0.35, z, fields, { cast: false });
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 4), M2.hedge, x, 0.17, z, fields, { cast: false });
  }
}
bushAt(fields, -5.5, -3, 1.1); bushAt(fields, 5.5, -3.5, 1.0); bushAt(fields, 6, 1, 0.8);
rockAt(fields, -3.5, -0.5, 0.9);

// ---------- MUSEUM (-135,0,0) — night-blue interior ----------
// local coords: traveller (0,0,0.5), chart board (0,0,-4) 2.4x3.4 centre y 2.0,
// palette board (-1.5,0,-2.5), cross easel (-0.6,0,-2.8), star easel (0.6,0,-2.8),
// French tricolour pole (0,0,-3) centre y 2.6, mini tricolours (-1.3/0/1.3,0,-3.5),
// 1794 easel (-1.8,0,-2.8), columns (+-5,0,-4), hanging lamps (+-3,3.5,-2).
const museum = new THREE.Group(); museum.position.set(-135, 0, 0); world.add(museum);
const musFloor = add(new THREE.PlaneGeometry(16, 12), M2.museumFloor, 0, 0.02, 0, museum, { cast: false }); musFloor.rotation.x = -Math.PI / 2;
add(tbox(16, 4.5, 0.4, 2), M2.museumWall, 0, 2.25, -5.5, museum);
add(tbox(0.4, 4.5, 12, 2), M2.museumWall, -8, 2.25, 0, museum);
add(tbox(0.4, 4.5, 12, 2), M2.museumWall, 8, 2.25, 0, museum);
// chart board backing (FX chart card 2.03w x 3.38h mounts on it)
add(tbox(2.4, 3.4, 0.12, 1), M2.boardDark, 0, 2.0, -4.05, museum);
add(tbox(2.6, 0.15, 0.2, 1), M2.woodDark, 0, 3.78, -4.0, museum);
for (const s of [-1, 1]) add(tbox(0.12, 0.6, 0.12, 1), M2.woodDark, s * 1.0, 0.3, -4.0, museum, { cast: false });
// palette board backing (FX palette card 1.08w x 1.8h mounts on it)
easel(museum, -1.5, -2.5, 1.3, 2.0, 2.0);
// cross / star easel boards — visible ONLY in the 'crossstar' shot; at z -2.8
// they otherwise occlude the French flag + mini stand + chart card behind them
const crossStarGroup = new THREE.Group(); museum.add(crossStarGroup);
easel(crossStarGroup, -0.6, -2.8, 1.5, 2.2, 1.9);
easel(crossStarGroup, 0.6, -2.8, 1.5, 2.2, 1.9);
// French tricolour on its own pole + mini tricolour stand (France / Italy / Romania),
// moved to the RIGHT zone (local x 2.2..4.8) so they never cover the chart board
flagVertical(museum, 3.5, -3, FRANCE, 1.5, 1.0, 3.6, 2.6, 1);
flagVertical(museum, 2.2, -3.5, FRANCE, 0.9, 0.6, 2.4, 1.9, 1);
flagVertical(museum, 3.5, -3.5, ITALY, 0.9, 0.6, 2.4, 1.9, 1);
flagVertical(museum, 4.8, -3.5, ROMANIA, 0.9, 0.6, 2.4, 1.9, 1);
// columns + hanging lamps
for (const s of [-1, 1]) {
  add(new THREE.CylinderGeometry(0.35, 0.4, 4.2, 10), M2.museumWall, s * 5, 2.1, -4, museum);
  add(tbox(0.9, 0.3, 0.9, 1), M2.goldCap, s * 5, 4.3, -4, museum);
  add(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 6), M2.pole, s * 3, 4.0, -2, museum, { cast: false });
  add(new THREE.SphereGeometry(0.3, 10, 8), M2.lampGlow, s * 3, 3.4, -2, museum, { cast: false });
}

// ---------- UNHALL (135,0,0) — assembly hall, day ----------
// local coords: traveller (-0.5,0,0.5), diplomat (0.5,0,0.5), table (0,0,-1.5),
// Chad pole (-1.6,0,-3), Romania pole (1.6,0,-3), blue wall panel (0,2.5,-5.3).
const unhall = new THREE.Group(); unhall.position.set(135, 0, 0); world.add(unhall);
const unFloor = add(new THREE.PlaneGeometry(16, 12), M2.marbleFloor, 0, 0.02, 0, unhall, { cast: false }); unFloor.rotation.x = -Math.PI / 2;
const unCarpet = add(new THREE.PlaneGeometry(3, 6), M2.carpet, 0, 0.03, 0, unhall, { cast: false }); unCarpet.rotation.x = -Math.PI / 2;
add(tbox(16, 4.5, 0.4, 2), M2.unWallLight, 0, 2.25, -5.5, unhall);
add(tbox(8, 2.5, 0.1, 1), M2.unWall, 0, 2.5, -5.28, unhall);
add(tbox(0.4, 4.5, 12, 2), M2.unWallLight, -8, 2.25, 0, unhall);
add(tbox(0.4, 4.5, 12, 2), M2.unWallLight, 8, 2.25, 0, unhall);
// long table + red cloth + two chairs
add(tbox(3.2, 0.12, 1.4, 1), M2.woodDark, 0, 0.75, -1.5, unhall);
add(tbox(3.0, 0.5, 1.3, 1), M2.carpet, 0, 0.45, -1.5, unhall);
for (const s of [-1, 1]) { add(tbox(0.12, 0.75, 0.12, 1), M2.woodDark, s * 1.4, 0.37, -1.5, unhall, { cast: false }); }
for (const s of [-1, 1]) {
  add(tbox(0.7, 0.08, 0.7, 1), M2.woodDark, s * 1.9, 0.45, -1.5, unhall);
  add(tbox(0.7, 0.8, 0.08, 1), M2.woodDark, s * 1.9, 0.9, -1.85, unhall);
}
flagVertical(unhall, -1.6, -3, CHAD, 1.5, 1.0, 3.6, 2.9, 1);
flagVertical(unhall, 1.6, -3, ROMANIA, 1.5, 1.0, 3.6, 2.9, -1);
for (const s of [-1, 1]) {
  add(new THREE.CylinderGeometry(0.35, 0.4, 4.2, 10), M2.unWallLight, s * 5, 2.1, -4, unhall);
  add(tbox(0.9, 0.3, 0.9, 1), M2.goldCap, s * 5, 4.3, -4, unhall);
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
  // hero props that exist for one shot only (else they pollute / occlude neighbours)
  shadeBoards.visible = (S.id === 'shade');
  crossStarGroup.visible = (S.id === 'crossstar');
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



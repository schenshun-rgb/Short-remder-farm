import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';
import { buildRoom, layoutOffice, layoutHome, makePropLoader, setupRoomLight } from './sets3d.js';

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
// Five sets, one world. GIZA (0,0,0) — plateau: three pyramids, sphinx, dunes,
//   sledge + block hero prop, ramp, stele, stairs to the sun, sun/moon discs, stars.
// QUARRY (-45,0,0) — construction: quarry wall, blocks, ramp, sledge, scaffolding, lever.
// TOWN (45,0,0) — workers' town evening: mud-brick houses, bakery oven, scribe board, jars.
// NILE (-90,0,0) — golden hour: water, boats, fields, primeval mound, palms.
// TOMB (90,0,0) — torch-lit interior: sarcophagus, columns, torches, painted bands.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground: grey-green plaza under every set
const ground = add(new THREE.PlaneGeometry(400, 260), texM(P.plaster(8), 30, 20, '#9aa08a'), 0, -0.02, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the Capitol sets
const M2 = {
  marble: texM(P.stone(4, 40, 16, 70), 2, 2, '#e8e4da'),
  marbleDark: texM(P.stone(4, 40, 14, 72), 1, 1, '#c9c4b8'),
  domeWhite: texM(P.plaster(8), 1, 1, '#f2eee2'),
  gold: toon({ color: '#d9a845' }),
  goldDark: toon({ color: '#b88a2e' }),
  navy: toon({ color: '#2b3a5a' }),
  flagRed: toon({ color: '#a32e2e' }),
  flagBlue: toon({ color: '#2b4a8a' }),
  flagWhite: toon({ color: '#f2f2f2' }),
  woodDark: toon({ color: '#5a3a24' }),
  woodMid: toon({ color: '#7a5434' }),
  deskWood: texM(P.plaster(8), 1, 1, '#6a4a2a'),
  paperWhite: texM(P.plaster(8), 1, 1, '#f7f3e8'),
  paperRedact: texM(P.plaster(8), 1, 1, '#e8e4da'),
  glassBlue: toon({ color: '#9fc4e8' }),
  lawnGreen: texM(P.grass(6), 10, 10, '#5a8a3c'),
  wallCream: texM(P.plaster(8), 2, 2, '#e8dcc4'),
  wallBlue: texM(P.plaster(8), 2, 2, '#b8c4d8'),
  shelfWood: toon({ color: '#6a4a2a' }),
  lampShade: toon({ color: '#ffb46c' }),
  dark: toon({ color: '#2b2430' }),
  leatherRed: toon({ color: '#8a2a2a' }),
  carpetRed: texM(P.plaster(8), 3, 3, '#7a2a2a'),
  carpetBlue: texM(P.plaster(8), 3, 3, '#2b3a5a'),
  floorWood: texM(P.plaster(8), 3, 3, '#8a6a42'),
  floorDark: texM(P.plaster(8), 3, 3, '#5a4632'),
  leafGreen: texM(P.grass(26), 2, 2, '#4a7a3a'),
  trunkBrown: texM(P.texFlat('#6a4a32', 29), 1, 1),
  boardDark: toon({ color: '#1e2a3a' }),
  boardGreen: toon({ color: '#1e5a3a' }),
  clockFace: toon({ color: '#f7f3e8' }),
  bookRed: toon({ color: '#a32e2e' }),
  bookBlue: toon({ color: '#2b4a8a' }),
  bookGreen: toon({ color: '#3a6a3a' }),
  bookGold: toon({ color: '#c9a84a' }),
  sealRed: toon({ color: '#8a1e1e' }),
};

// ---------- CAPITOL (0,0,0) — exterior, dome + steps ----------
// local coords: actors (0,0,0.5) on the steps, flag (10,0,-2), trees (+-14,0,2).
const capitol = new THREE.Group(); capitol.position.set(0, 0, 0); world.add(capitol);
// lawn flanks + path
const lawnL = add(new THREE.PlaneGeometry(16, 14), M2.lawnGreen, -20, 0.01, 2, capitol, { cast: false }); lawnL.rotation.x = -Math.PI / 2;
const lawnR = add(new THREE.PlaneGeometry(16, 14), M2.lawnGreen, 20, 0.01, 2, capitol, { cast: false }); lawnR.rotation.x = -Math.PI / 2;
const path = add(new THREE.PlaneGeometry(8, 14), M2.marbleDark, 0, 0.01, 4, capitol, { cast: false }); path.rotation.x = -Math.PI / 2;
// steps: three wide marble steps rising toward the building
for (let i = 0; i < 3; i++) add(tbox(26 - i * 2, 0.3, 1.6, 2), M2.marble, 0, 0.15 + i * 0.3, -2.5 - i * 1.4, capitol);
add(tbox(22, 0.9, 6, 2), M2.marble, 0, 0.45, -6.5, capitol); // platform
// main block + wings
add(tbox(16, 10, 6, 2), M2.marble, 0, 5.9, -12, capitol);
add(tbox(8, 7, 5, 2), M2.marbleDark, -12, 4.4, -12, capitol);
add(tbox(8, 7, 5, 2), M2.marbleDark, 12, 4.4, -12, capitol);
// columns across the front + entablature
for (let i = 0; i < 6; i++) {
  const x = -7.5 + i * 3;
  add(new THREE.CylinderGeometry(0.5, 0.55, 6, 10), M2.marble, x, 3.9, -8.6, capitol);
  add(tbox(1.3, 0.3, 1.3, 1), M2.marbleDark, x, 7.05, -8.6, capitol);
}
add(tbox(17, 0.9, 1.2, 1), M2.marbleDark, 0, 7.6, -8.6, capitol);
// dome: drum + hemisphere + statue of freedom
add(new THREE.CylinderGeometry(4.2, 4.4, 2.6, 14), M2.domeWhite, 0, 12.2, -12, capitol);
const dome = add(new THREE.SphereGeometry(4.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M2.domeWhite, 0, 13.5, -12, capitol, { cast: false });
add(new THREE.CylinderGeometry(0.25, 0.35, 2.2, 8), M2.gold, 0, 19, -12, capitol, { cast: false });
add(new THREE.SphereGeometry(0.5, 8, 6), M2.gold, 0, 20.2, -12, capitol, { cast: false });
// windows on the main block
for (let i = 0; i < 5; i++) for (const wy of [3.5, 6.5]) add(box(1.1, 1.6, 0.1), M2.glassBlue, -6 + i * 3, wy, -8.95, capitol, { cast: false });
// flag pole + flag (animated wave in worldState)
add(new THREE.CylinderGeometry(0.09, 0.12, 12, 8), M2.woodDark, 10, 6, -2, capitol, { cast: false });
const flagG = new THREE.Group(); flagG.position.set(10, 11.2, -2); capitol.add(flagG);
add(tbox(2.4, 1.5, 0.06, 1), M2.flagRed, 1.2, 0, 0, flagG, { cast: false });
add(tbox(2.4, 0.5, 0.07, 1), M2.flagWhite, 1.2, 0.5, 0, flagG, { cast: false });
add(tbox(1.0, 0.75, 0.08, 1), M2.flagBlue, 0.5, 0.38, 0, flagG, { cast: false });
// trees + bushes so the lawn is never flat
const tree = (x, z, h = 4) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); capitol.add(g);
  add(new THREE.CylinderGeometry(0.18, 0.28, h, 6), M2.trunkBrown, 0, h / 2, 0, g);
  add(new THREE.SphereGeometry(1.6, 10, 8), M2.leafGreen, 0, h + 0.8, 0, g, { cast: false });
  add(new THREE.SphereGeometry(1.1, 10, 8), M2.leafGreen, 1.1, h + 0.2, 0.3, g, { cast: false });
  add(new THREE.SphereGeometry(1.0, 10, 8), M2.leafGreen, -1.0, h + 0.3, -0.2, g, { cast: false });
  return g;
};
tree(-14, 2, 4.5); tree(14, 2, 4); tree(-17, -2, 5); tree(17, -3, 4.5);
for (const [bx, bz] of [[-9, 1], [9, 1], [-12, -1], [12, -1]]) {
  const b = add(new THREE.SphereGeometry(0.9, 8, 6), M2.leafGreen, bx, 0.5, bz, capitol, { cast: false }); b.scale.y = 0.7;
}
// scattered paper scraps on the path (detail props)
for (let i = 0; i < 5; i++) {
  const sc = add(tbox(0.4, 0.02, 0.55, 1), M2.paperWhite, -3 + i * 1.6, 0.05, 5 + (i % 2), capitol, { cast: false });
  sc.rotation.y = i * 0.7;
}

// ---------- OFFICE (45,0,0) — clerk's desk + the petition ----------
// local coords: clerk (0,0,0.5), desk (0,0,-1.5), window (2.5,2.5,-5.4), shelf (-4.5,0,-5.2).
const office = new THREE.Group(); office.position.set(45, 0, 0); world.add(office);
const offFloor = add(new THREE.PlaneGeometry(13, 11), M2.floorWood, 0, 0.02, 0, office, { cast: false }); offFloor.rotation.x = -Math.PI / 2;
add(tbox(13, 4.5, 0.4, 2), M2.wallCream, 0, 2.25, -5.5, office);
add(tbox(0.4, 4.5, 11, 2), M2.wallCream, -6.5, 2.25, 0, office);
add(tbox(0.4, 4.5, 11, 2), M2.wallCream, 6.5, 2.25, 0, office);
add(tbox(13, 0.3, 11, 2), M2.wallCream, 0, 4.6, 0, office);
// window with sky + a hint of the dome outside
add(tbox(3.2, 2.6, 0.12, 1), M2.woodDark, 2.5, 2.6, -5.35, office);
add(box(2.8, 2.2, 0.06), M2.glassBlue, 2.5, 2.6, -5.28, office, { cast: false });
add(tbox(0.12, 2.2, 0.08, 1), M2.woodDark, 2.5, 2.6, -5.24, office, { cast: false });
add(tbox(2.8, 0.12, 0.08, 1), M2.woodDark, 2.5, 2.6, -5.24, office, { cast: false });
// desk + chair
add(tbox(3.4, 0.15, 1.6, 1), M2.deskWood, 0, 0.85, -1.5, office);
for (const s of [-1, 1]) add(tbox(0.15, 0.85, 1.5, 1), M2.deskWood, s * 1.55, 0.42, -1.5, office);
add(tbox(0.9, 0.5, 0.9, 1), M2.leatherRed, 2.8, 0.55, 1.5, office);
add(tbox(0.9, 1.1, 0.15, 1), M2.leatherRed, 2.8, 1.3, 1.9, office);
// HERO PROP: the discharge petition — paper stack + red seal + pen (animated in worldState)
const petitionG = new THREE.Group(); petitionG.position.set(-0.3, 0, -1.3); office.add(petitionG);
for (let i = 0; i < 3; i++) {
  const pg = add(tbox(1.3, 0.03, 1.8, 1), M2.paperWhite, 0, 0.94 + i * 0.035, 0, petitionG, { cast: false });
  pg.rotation.y = (i - 1) * 0.06;
}
add(new THREE.CylinderGeometry(0.2, 0.22, 0.06, 12), M2.sealRed, 0.45, 1.06, 0.55, petitionG, { cast: false });
const penG = new THREE.Group(); penG.position.set(0.2, 1.0, -0.2); petitionG.add(penG);
const penBody = add(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 6), M2.navy, 0, 0, 0, penG, { cast: false }); penBody.rotation.z = Math.PI / 2 - 0.25;
// desk lamp
add(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 6), M2.woodDark, 2.2, 1.4, -1.8, office, { cast: false });
add(new THREE.ConeGeometry(0.35, 0.4, 10), M2.lampShade, 2.2, 2.0, -1.8, office, { cast: false });
// bookshelf with books
add(tbox(3.2, 3.2, 0.6, 2), M2.shelfWood, -4.5, 1.6, -5.1, office);
{
  const r = P.rng(31);
  const bookMats = [M2.bookRed, M2.bookBlue, M2.bookGreen, M2.bookGold];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) {
    add(tbox(0.32, 0.85, 0.4, 1), bookMats[(row * 7 + i) % 4], -5.8 + i * 0.42, 0.55 + row * 1.05, -4.75, office, { cast: false });
  }
}
// wall calendar (FX card covers the date text)
add(tbox(1.6, 2.0, 0.08, 1), M2.paperWhite, -3, 2.6, -5.3, office);
add(tbox(1.6, 0.4, 0.09, 1), M2.flagRed, -3, 3.4, -5.28, office, { cast: false });
// plant + scattered papers + coffee cup (detail props)
add(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 10), M2.bookRed, 5, 0.3, -4.5, office, { cast: false });
add(new THREE.SphereGeometry(0.55, 8, 6), M2.leafGreen, 5, 1.0, -4.5, office, { cast: false });
for (let i = 0; i < 4; i++) {
  const sp = add(tbox(0.5, 0.02, 0.65, 1), M2.paperWhite, -2.5 + i * 1.1, 0.05, 2.5 + (i % 2) * 0.7, office, { cast: false });
  sp.rotation.y = i * 0.9;
}
add(new THREE.CylinderGeometry(0.16, 0.13, 0.3, 10), M2.paperWhite, 1.3, 1.08, -1.9, office, { cast: false });

// ---------- CHAMBER (-45,0,0) — House floor ----------
// local coords: actors (0,0,0.5), speaker chair (0,0,-4.5), vote board (0,2.8,-5.3), doors (+-5.5,0,-5.4).
const chamber = new THREE.Group(); chamber.position.set(-45, 0, 0); world.add(chamber);
const chFloor = add(new THREE.PlaneGeometry(14, 12), M2.carpetRed, 0, 0.02, 0, chamber, { cast: false }); chFloor.rotation.x = -Math.PI / 2;
add(tbox(14, 5, 0.4, 2), M2.wallBlue, 0, 2.5, -5.5, chamber);
add(tbox(0.4, 5, 12, 2), M2.wallBlue, -7, 2.5, 0, chamber);
add(tbox(0.4, 5, 12, 2), M2.wallBlue, 7, 2.5, 0, chamber);
add(tbox(14, 0.3, 12, 2), M2.wallBlue, 0, 5.1, 0, chamber);
// vote board (FX cards go in front of it)
add(tbox(5.2, 3.0, 0.15, 1), M2.boardDark, 0, 2.8, -5.3, chamber);
add(tbox(5.6, 0.25, 0.2, 1), M2.goldDark, 0, 4.4, -5.3, chamber);
// speaker chair + desk + gavel
add(tbox(1.3, 2.6, 0.8, 1), M2.woodDark, 0, 1.3, -4.5, chamber);
add(tbox(1.5, 0.35, 0.9, 1), M2.leatherRed, 0, 2.5, -4.5, chamber);
add(tbox(2.6, 1.0, 1.0, 1), M2.deskWood, 0, 0.5, -3.2, chamber);
const gavelG = new THREE.Group(); gavelG.position.set(0.7, 1.05, -3.0); chamber.add(gavelG);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6), M2.woodDark, 0, 0, 0, gavelG, { cast: false }).rotation.z = Math.PI / 2;
add(tbox(0.3, 0.18, 0.18, 1), M2.woodDark, 0.28, 0, 0, gavelG, { cast: false });
// desk rows (blue side left, red side right) + chairs
for (const [dx, dz] of [[-4.5, -1], [-1.5, -1], [1.5, -1], [4.5, -1], [-4.5, 1.2], [-1.5, 1.2], [1.5, 1.2], [4.5, 1.2]]) {
  add(tbox(1.5, 0.8, 0.9, 1), M2.deskWood, dx, 0.4, dz, chamber);
  add(tbox(0.7, 0.5, 0.7, 1), dx < 0 ? M2.flagBlue : M2.flagRed, dx, 1.05, dz + 0.55, chamber, { cast: false });
  add(tbox(0.5, 0.04, 0.7, 1), M2.paperWhite, dx, 0.82, dz, chamber, { cast: false });
}
// flags flanking the board
for (const s of [-1, 1]) {
  add(new THREE.CylinderGeometry(0.07, 0.09, 4.6, 6), M2.woodDark, s * 6.2, 2.3, -4.8, chamber, { cast: false });
  add(tbox(1.5, 1.0, 0.06, 1), s < 0 ? M2.flagBlue : M2.flagRed, s * 6.2 + s * 0.8, 3.9, -4.8, chamber, { cast: false });
  add(tbox(1.5, 0.34, 0.07, 1), M2.flagWhite, s * 6.2 + s * 0.8, 4.23, -4.8, chamber, { cast: false });
}
// columns at the sides
for (const s of [-1, 1]) for (const cz of [-3, 1]) {
  add(new THREE.CylinderGeometry(0.4, 0.45, 5, 10), M2.marble, s * 6.5, 2.5, cz, chamber);
}
// double doors on the back wall (animated open in worldState)
const doorL = new THREE.Group(); doorL.position.set(-5.5, 0, -5.35); chamber.add(doorL);
add(tbox(1.3, 2.9, 0.12, 1), M2.woodDark, -0.65, 1.45, 0, doorL);
const doorR = new THREE.Group(); doorR.position.set(-4.2, 0, -5.35); chamber.add(doorR);
add(tbox(1.3, 2.9, 0.12, 1), M2.woodDark, 0.65, 1.45, 0, doorR);
add(new THREE.SphereGeometry(0.09, 8, 6), M2.gold, -0.15, 1.4, 0.12, doorL, { cast: false });
add(new THREE.SphereGeometry(0.09, 8, 6), M2.gold, 0.15, 1.4, 0.12, doorR, { cast: false });

// ---------- ARCHIVE (90,0,0) — document room, night ----------
// local coords: actor (0,0,0.5), table (0,0,-1), shelves (0,0,-5), lamp (-2.5,0,-1.5).
const archive = new THREE.Group(); archive.position.set(90, 0, 0); world.add(archive);
const arFloor = add(new THREE.PlaneGeometry(12, 10), M2.floorDark, 0, 0.02, 0, archive, { cast: false }); arFloor.rotation.x = -Math.PI / 2;
add(tbox(12, 4.5, 0.4, 2), M2.wallCream, 0, 2.25, -5.5, archive);
add(tbox(0.4, 4.5, 10, 2), M2.wallCream, -6, 2.25, 0, archive);
add(tbox(0.4, 4.5, 10, 2), M2.wallCream, 6, 2.25, 0, archive);
add(tbox(12, 0.3, 10, 2), M2.wallCream, 0, 4.6, 0, archive);
// shelves with file boxes + books
for (const sx of [-3.5, 0, 3.5]) {
  add(tbox(3.0, 3.6, 0.7, 2), M2.shelfWood, sx, 1.8, -5.0, archive);
  const mats = [M2.bookRed, M2.bookBlue, M2.bookGreen, M2.bookGold];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
    add(tbox(0.36, 0.9, 0.45, 1), mats[(row * 6 + i + (sx > 0 ? 2 : 0)) % 4], sx - 1.2 + i * 0.45, 0.55 + row * 1.1, -4.6, archive, { cast: false });
  }
}
// table with document stacks + redacted files leaning
add(tbox(3.2, 0.12, 1.6, 1), M2.deskWood, 0, 0.85, -1, archive);
for (const s of [-1, 1]) add(tbox(0.12, 0.85, 1.4, 1), M2.deskWood, s * 1.45, 0.42, -1, archive);
for (let i = 0; i < 3; i++) {
  const st = add(tbox(0.9, 0.28 + i * 0.1, 1.2, 1), M2.paperWhite, -0.9 + i * 0.9, 1.05 + i * 0.02, -1.1 + (i % 2) * 0.2, archive, { cast: false });
  st.rotation.y = (i - 1) * 0.15;
}
// redacted file: white box with black bars
const redactFile = (x, z, ry) => {
  const g = new THREE.Group(); g.position.set(x, 1.0, z); g.rotation.set(-0.15, ry, 0.08); archive.add(g);
  add(tbox(0.9, 1.3, 0.04, 1), M2.paperWhite, 0, 0, 0, g, { cast: false });
  for (let i = 0; i < 3; i++) add(tbox(0.7, 0.14, 0.05, 1), M2.dark, 0, 0.3 - i * 0.3, 0, g, { cast: false });
  return g;
};
redactFile(0.6, -0.6, 0.2); redactFile(-0.2, -0.4, -0.15);
// desk lamp (warm)
add(new THREE.CylinderGeometry(0.06, 0.08, 1.0, 6), M2.woodDark, -2.5, 1.35, -1.5, archive, { cast: false });
add(new THREE.ConeGeometry(0.32, 0.36, 10), M2.lampShade, -2.5, 1.95, -1.5, archive, { cast: false });
// flying pages group (animated in worldState; visible in the pages shot)
const pagesG = new THREE.Group(); pagesG.position.set(0, 0, 0); pagesG.visible = false; archive.add(pagesG);
const pageMeshes = [];
for (let i = 0; i < 5; i++) {
  const pg = add(tbox(0.55, 0.02, 0.75, 1), M2.paperWhite, -1.2 + i * 0.6, 1.5 + (i % 2) * 0.5, -1.5 - (i % 3) * 0.4, pagesG, { cast: false });
  pg.rotation.set(0.3 * i, i * 0.5, 0.2 * i); pageMeshes.push(pg);
}

// ---------- SENATE (-90,0,0) — Senate chamber + clock ----------
// local coords: actors (0,0,0.5), podium (0,0,-3), clock (0,3.2,-5.4).
const senate = new THREE.Group(); senate.position.set(-90, 0, 0); world.add(senate);
const seFloor = add(new THREE.PlaneGeometry(14, 12), M2.carpetBlue, 0, 0.02, 0, senate, { cast: false }); seFloor.rotation.x = -Math.PI / 2;
add(tbox(14, 5, 0.4, 2), M2.wallBlue, 0, 2.5, -5.5, senate);
add(tbox(0.4, 5, 12, 2), M2.wallBlue, -7, 2.5, 0, senate);
add(tbox(0.4, 5, 12, 2), M2.wallBlue, 7, 2.5, 0, senate);
add(tbox(14, 0.3, 12, 2), M2.wallBlue, 0, 5.1, 0, senate);
// big wall clock (hands animated in worldState)
add(new THREE.CylinderGeometry(1.35, 1.35, 0.15, 20), M2.goldDark, 0, 3.4, -5.35, senate, { cast: false }).rotation.x = Math.PI / 2;
add(new THREE.CylinderGeometry(1.2, 1.2, 0.16, 20), M2.clockFace, 0, 3.4, -5.3, senate, { cast: false }).rotation.x = Math.PI / 2;
const hourG = new THREE.Group(); hourG.position.set(0, 3.4, -5.18); senate.add(hourG);
add(tbox(0.09, 0.6, 0.03, 1), M2.dark, 0, 0.3, 0, hourG, { cast: false });
const minG = new THREE.Group(); minG.position.set(0, 3.4, -5.16); senate.add(minG);
add(tbox(0.07, 0.95, 0.03, 1), M2.dark, 0, 0.45, 0, minG, { cast: false });
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2, dot = add(new THREE.SphereGeometry(0.05, 6, 4), M2.dark, Math.sin(a) * 1.0, 3.4 + Math.cos(a) * 1.0, -5.19, senate, { cast: false });
}
// curved desk arc facing the podium
for (let i = 0; i < 6; i++) {
  const a = (i - 2.5) / 2.5 * 0.7, x = Math.sin(a) * 4.2, z = -1.2 - Math.cos(a) * 1.2 + 1.2;
  const d = add(tbox(1.3, 0.8, 0.8, 1), M2.deskWood, x, 0.4, z - 0.5, senate);
  d.rotation.y = -a;
  add(tbox(0.5, 0.04, 0.6, 1), M2.paperWhite, x, 0.82, z - 0.5, senate, { cast: false });
}
// podium + flags + columns
add(tbox(1.6, 1.2, 1.0, 1), M2.deskWood, 0, 0.6, -3.2, senate);
add(tbox(1.8, 0.12, 1.2, 1), M2.marbleDark, 0, 1.26, -3.2, senate);
for (const s of [-1, 1]) {
  add(new THREE.CylinderGeometry(0.07, 0.09, 4.4, 6), M2.woodDark, s * 6.2, 2.2, -4.8, senate, { cast: false });
  add(tbox(1.4, 0.95, 0.06, 1), s < 0 ? M2.flagBlue : M2.flagRed, s * 6.2 + s * 0.75, 3.8, -4.8, senate, { cast: false });
  add(new THREE.CylinderGeometry(0.38, 0.43, 4.8, 10), M2.marble, s * 5.2, 2.4, 1.5, senate);
}

// ---------- LAB (135,0,0) — tickle-robot experiment room (#21) ----------
// local coords: bench (0,0,-1.5), robot on bench (-0.9,0.85,-1.5), foot stand (0.55,0,-0.6),
//   volunteer (1.4,0,0.3), scientist (1.8,0,0.6), shelves (-4.5,0,-5.2), window (2.5,2.6,-5.4).
const lab = new THREE.Group(); lab.position.set(135, 0, 0); world.add(lab);
const labFloor = add(new THREE.PlaneGeometry(13, 11), M2.floorWood, 0, 0.02, 0, lab, { cast: false }); labFloor.rotation.x = -Math.PI / 2;
add(tbox(13, 4.5, 0.4, 2), M2.wallBlue, 0, 2.25, -5.5, lab);
add(tbox(0.4, 4.5, 11, 2), M2.wallBlue, -6.5, 2.25, 0, lab);
add(tbox(0.4, 4.5, 11, 2), M2.wallBlue, 6.5, 2.25, 0, lab);
add(tbox(13, 0.3, 11, 2), M2.wallBlue, 0, 4.6, 0, lab);
// window with sky
add(tbox(3.2, 2.6, 0.12, 1), M2.woodDark, 2.5, 2.6, -5.35, lab);
add(box(2.8, 2.2, 0.06), M2.glassBlue, 2.5, 2.6, -5.28, lab, { cast: false });
add(tbox(0.12, 2.2, 0.08, 1), M2.woodDark, 2.5, 2.6, -5.24, lab, { cast: false });
add(tbox(2.8, 0.12, 0.08, 1), M2.woodDark, 2.5, 2.6, -5.24, lab, { cast: false });
// long experiment bench + legs
add(tbox(3.4, 0.15, 1.6, 1), M2.deskWood, 0, 0.85, -1.5, lab);
for (const s of [-1, 1]) add(tbox(0.15, 0.85, 1.5, 1), M2.deskWood, s * 1.55, 0.42, -1.5, lab);
// HERO PROP: the tickle robot — 3D geometry (base + column + two arm segments + feather tip).
// Animated in worldState via tickleK (arm1G/arm2G rotations). NOT a flat card.
const robotG = new THREE.Group(); robotG.position.set(-0.9, 0.85, -1.5); lab.add(robotG);
add(new THREE.CylinderGeometry(0.32, 0.38, 0.22, 12), M2.dark, 0, 0.11, 0, robotG);
add(tbox(0.22, 0.5, 0.22, 1), M.iron, 0, 0.45, 0, robotG);
add(new THREE.SphereGeometry(0.14, 10, 8), M2.gold, 0, 0.72, 0, robotG, { cast: false });
const arm1G = new THREE.Group(); arm1G.position.set(0, 0.72, 0); robotG.add(arm1G);
add(tbox(0.85, 0.12, 0.12, 1), M.iron, 0.42, 0, 0, arm1G);
const arm2G = new THREE.Group(); arm2G.position.set(0.85, 0, 0); arm1G.add(arm2G);
add(new THREE.SphereGeometry(0.09, 8, 6), M2.gold, 0, 0, 0, arm2G, { cast: false });
add(tbox(0.7, 0.1, 0.1, 1), M.iron, 0.35, 0, 0, arm2G);
add(new THREE.ConeGeometry(0.09, 0.38, 8), M.red, 0.78, -0.08, 0, arm2G, { cast: false }); // feather tip
add(new THREE.ConeGeometry(0.05, 0.22, 8), M2.gold, 0.78, -0.28, 0, arm2G, { cast: false });
// foot stand: small stool the volunteer's foot rests on, next to the robot
add(tbox(0.7, 0.08, 0.5, 1), M2.deskWood, 0.55, 0.42, -0.6, lab);
for (const s of [-1, 1]) add(tbox(0.07, 0.42, 0.45, 1), M2.deskWood, 0.55 + s * 0.3, 0.21, -0.6, lab);
// lever the volunteer pulls to drive the robot
const leverG = new THREE.Group(); leverG.position.set(1.3, 0.93, -1.9); lab.add(leverG);
add(tbox(0.3, 0.08, 0.3, 1), M2.dark, 0, 0, 0, leverG, { cast: false });
add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), M.iron, 0, 0.25, 0, leverG, { cast: false }).rotation.z = 0.5;
add(new THREE.SphereGeometry(0.07, 8, 6), M.red, 0.12, 0.48, 0, leverG, { cast: false });
// beakers + flasks on the bench
for (let i = 0; i < 3; i++) {
  add(new THREE.CylinderGeometry(0.09, 0.11, 0.3, 8), M2.glassBlue, -1.3 + i * 0.5, 1.08, -1.9, lab, { cast: false });
  add(new THREE.CylinderGeometry(0.05, 0.12, 0.22, 8), [M2.bookRed, M2.bookGreen, M2.bookBlue][i], -1.2 + i * 0.55, 1.04, -1.1, lab, { cast: false });
}
// shelves with bottles on the back wall
add(tbox(3.2, 3.2, 0.6, 2), M2.shelfWood, -4.5, 1.6, -5.1, lab);
for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
  const mats = [M2.bookRed, M2.bookBlue, M2.bookGreen, M2.bookGold];
  add(tbox(0.32, 0.85, 0.4, 1), mats[(row * 6 + i) % 4], -5.8 + i * 0.42, 0.55 + row * 1.05, -4.75, lab, { cast: false });
}
// cabinet + sink at the side, wall clock, desk lamp, scattered papers
add(tbox(1.6, 2.0, 0.8, 1), M2.paperWhite, 5.2, 1.0, -4.6, lab);
add(tbox(1.4, 0.3, 0.6, 1), M2.glassBlue, 5.2, 2.1, -4.6, lab, { cast: false });
add(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 16), M2.clockFace, -2.5, 3.4, -5.3, lab, { cast: false }).rotation.x = Math.PI / 2;
add(tbox(0.06, 0.3, 0.03, 1), M2.dark, -2.5, 3.5, -5.22, lab, { cast: false });
add(new THREE.CylinderGeometry(0.06, 0.08, 1.0, 6), M2.woodDark, 2.2, 1.4, -1.8, lab, { cast: false });
add(new THREE.ConeGeometry(0.32, 0.36, 10), M2.lampShade, 2.2, 2.0, -1.8, lab, { cast: false });
for (let i = 0; i < 4; i++) {
  const sc = add(tbox(0.4, 0.02, 0.55, 1), M2.paperWhite, -2.5 + i * 1.1, 0.05, 2.5 + (i % 2) * 0.7, lab, { cast: false });
  sc.rotation.y = i * 0.7;
}
// interior point lights: the lab ceiling blocks the directional sun, so the bench
// area reads dark (stills check 2026-11-30: lab day shots mean 53-66, top-down 28).
// These lift day + night lab shots without touching the shared light presets.
const labLight1 = new THREE.PointLight('#ffe2b8', 8, 10, 1.5); labLight1.position.set(0, 3.2, -1.5); lab.add(labLight1);
const labLight2 = new THREE.PointLight('#cfe0ff', 5, 10, 1.5); labLight2.position.set(1.5, 2.5, 0.5); lab.add(labLight2);

// ---------- BRAIN (-135,0,0) — dark-blue "inside the head" diagram set (#21) ----------
// local coords: diagram card (0,1.30,-3), actor (0,0,-1.5), neurons at (±2.5..3.5, 1.2..2.6, -4.5..-2).
const brain = new THREE.Group(); brain.position.set(-135, 0, 0); world.add(brain);
const brainWall = texM(P.plaster(8), 2, 2, '#35466e');
const brFloor = add(new THREE.PlaneGeometry(13, 11), M2.floorDark, 0, 0.02, 0, brain, { cast: false }); brFloor.rotation.x = -Math.PI / 2;
add(tbox(13, 4.5, 0.4, 2), brainWall, 0, 2.25, -5.5, brain);
add(tbox(0.4, 4.5, 11, 2), brainWall, -6.5, 2.25, 0, brain);
add(tbox(0.4, 4.5, 11, 2), brainWall, 6.5, 2.25, 0, brain);
add(tbox(13, 0.3, 11, 2), brainWall, 0, 4.6, 0, brain);
// neuron trees: cell body + radiating dendrites + synapse tips (3D geometry, not flat)
const neuronPink = toon({ color: '#e88bb0' }), neuronPurple = toon({ color: '#9a6bc9' }), neuronCyan = toon({ color: '#6bc9d9' });
const neuron = (x, y, z, s, col) => {
  const g = new THREE.Group(); g.position.set(x, y, z); brain.add(g);
  add(new THREE.SphereGeometry(0.5 * s, 12, 10), col, 0, 0, 0, g);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2, tilt = (i % 2 ? 0.6 : -0.5);
    const d = add(new THREE.CylinderGeometry(0.05 * s, 0.07 * s, 1.1 * s, 6), col, Math.cos(a) * 0.7 * s, Math.sin(a) * 0.5 * s + tilt * 0.4 * s, 0, g, { cast: false });
    d.rotation.z = a + Math.PI / 2; d.rotation.x = tilt;
    add(new THREE.SphereGeometry(0.12 * s, 8, 6), neuronCyan, Math.cos(a) * 1.25 * s, Math.sin(a) * 0.9 * s + tilt * 0.7 * s, 0, g, { cast: false });
  }
  return g;
};
neuron(-2.8, 1.9, -4.4, 1.0, neuronPink);
neuron(2.9, 2.3, -4.3, 0.9, neuronPurple);
neuron(-3.6, 2.7, -2.6, 0.7, neuronPurple);
neuron(3.4, 1.3, -2.2, 0.7, neuronPink);
// big brain cluster peeking around the diagram card
add(new THREE.SphereGeometry(0.9, 12, 10), neuronPink, -1.9, 2.5, -4.9, brain, { cast: false });
add(new THREE.SphereGeometry(0.65, 12, 10), neuronPurple, 1.9, 2.3, -4.9, brain, { cast: false });
add(new THREE.SphereGeometry(0.5, 10, 8), neuronPink, -1.2, 3.1, -4.9, brain, { cast: false });
// floating synapse dots + floor dots so no surface stays flat
const dotCols = [neuronCyan, neuronPink, neuronPurple];
for (let i = 0; i < 14; i++) {
  const dx = -4 + (i * 1.37) % 8, dy = 0.6 + ((i * 2.3) % 3.2), dz = -4.6 + ((i * 0.9) % 3.4);
  add(new THREE.SphereGeometry(0.06 + (i % 3) * 0.03, 8, 6), dotCols[i % 3], dx, dy, dz, brain, { cast: false });
}
for (let i = 0; i < 8; i++) {
  add(new THREE.SphereGeometry(0.09, 8, 6), dotCols[i % 3], -4.5 + i * 1.3, 0.06, 1.5 + (i % 2) * 1.2, brain, { cast: false });
}
// interior point lights: the enclosed room has no window, so the directional sun
// only lights outer faces — without these the textured walls render near-black
// (stills check 2026-11-30: BRAIN background was ~90% black).
const brainLight1 = new THREE.PointLight('#cfe0ff', 10, 12, 1.5); brainLight1.position.set(0, 3, -2); brain.add(brainLight1);
const brainLight2 = new THREE.PointLight('#ffb46c', 6, 10, 1.5); brainLight2.position.set(-3, 2.5, -1); brain.add(brainLight2);

const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// --- 3D office (sets3d.js room shell + real furniture; furniture loads async below) ---
// Shares the painted office's (45,0,0) staging — same actor/camera coordinates.
// worldState() shows exactly one of them: 3D on office-3d shots, painted otherwise.
// FIRST FARM 3D TEST (#20 Venezuela): verify frames show furniture before 3D becomes default.
const office3dR = buildRoom(scene, 'office', { x: 45, z: 0, fy: 0 });
office3dR.group.visible = false;

// --- HOME-3D (180,0,0) for #21: living room, couch + TV + kitchen corner (layoutHome) ---
const home3dR = buildRoom(scene, 'home', { x: 180, z: 0, fy: 0 });
home3dR.group.visible = false;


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
  // #21: HOME-3D only on home shots; painted office / office-3D are unused here.
  const isHome = W_.set3d === 'home';
  office.visible = !isHome;
  office3dR.group.visible = false;
  home3dR.group.visible = isHome;
  scene.environment = isHome ? (window.__envTexHome || window.__envTex || null) : null;
  // tickle robot arm: oscillates while the volunteer drives it, rests otherwise
  const tk = W_.tickleK || 0;
  arm1G.rotation.z = -0.15 + 0.22 * Math.sin(tk);
  arm2G.rotation.z = 0.55 + 0.30 * Math.sin(tk + 1.2);
  // petition pen sweeps across the paper in the sign shot
  const pk = W_.penK;
  penG.position.set(0.2 - 0.9 * pk, 1.0, -0.2 + 0.35 * pk);
  // chamber doors swing open in the floor shot
  doorL.rotation.y = 1.15 * W_.doorK;
  doorR.rotation.y = -1.15 * W_.doorK;
  // flying pages rise + spin in the pages shot
  pagesG.visible = S.id === 'pages';
  if (S.id === 'pages') {
    const k = W_.pagesK;
    pagesG.position.y = 1.2 * k;
    pagesG.rotation.y = 0.4 * k;
    pageMeshes.forEach((pg, i) => { pg.rotation.z = 0.2 * i + 0.6 * k * Math.sin(i * 2.1); });
  }
  // clock hands turn in the clock shot
  const ck = W_.clockK;
  hourG.rotation.z = -0.4 - 0.9 * ck;
  minG.rotation.z = -2.4 * ck;
  // flag waves gently everywhere
  flagG.rotation.z = 0.08 * Math.sin(f * 0.12);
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
// ---------- 3D sets: async furniture + environment (awaited before ready) ----------
// CDN-first (farm has no local assets/props/); local renders fall back to ./assets/props/.
// Worst case ~80s when the CDN is fully down — inside render.mjs's 180s ready timeout.
{
  const { put } = await makePropLoader('./assets/props/');
  await layoutOffice(put, office3dR);
  window.__envTex = await setupRoomLight(renderer, scene, office3dR.group, { z: 0, fy: 0 });
  await layoutHome(put, home3dR);
  window.__envTexHome = await setupRoomLight(renderer, scene, home3dR.group, { z: 0, fy: 0 });
  scene.environment = null; // worldState() toggles it per shot
}
window.ready = true;



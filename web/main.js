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
// Five sets, one world. GIZA (0,0,0) — plateau: three pyramids, sphinx, dunes,
//   sledge + block hero prop, ramp, stele, stairs to the sun, sun/moon discs, stars.
// QUARRY (-45,0,0) — construction: quarry wall, blocks, ramp, sledge, scaffolding, lever.
// TOWN (45,0,0) — workers' town evening: mud-brick houses, bakery oven, scribe board, jars.
// NILE (-90,0,0) — golden hour: water, boats, fields, primeval mound, palms.
// TOMB (90,0,0) — torch-lit interior: sarcophagus, columns, torches, painted bands.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground: one big sand plane under every set
const ground = add(new THREE.PlaneGeometry(400, 260), texM(P.plaster(8), 30, 20, '#d8b078'), 0, -0.02, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the new sets
const M2 = {
  sandDark: texM(P.plaster(8), 1, 1, '#c9a06a'),
  stoneSand: texM(P.stone(4, 40, 16, 70), 2, 2, '#e8c890'),
  blockStone: texM(P.stone(4, 40, 14, 72), 1, 1, '#d8c9a6'),
  quarryWall: texM(P.mottle(P.texFlat('#c9a06a'), 21, 1.5), 3, 2, '#ffffff'),
  goldCap: toon({ color: '#d9a845' }),
  goldDark: toon({ color: '#b88a2e' }),
  mudbrick: texM(P.plaster(8), 2, 2, '#c9a876'),
  mudbrick2: texM(P.plaster(18, 28), 2, 2, '#b89a6a'),
  oven: texM(P.plaster(8), 1, 1, '#b89a6a'),
  loaf: toon({ color: '#e0a05e' }),
  jar: toon({ color: '#a8763e' }),
  jar2: toon({ color: '#7a9a5a' }),
  scroll: texM(P.plaster(8), 1, 1, '#e8d9a8'),
  woodDark: toon({ color: '#7a5434' }),
  woodLight: toon({ color: '#a8763e' }),
  rope: toon({ color: '#c9b896' }),
  fieldGreen: texM(P.grass(6), 10, 10, '#7aa64c'),
  tombWall: texM(P.plaster(8), 2, 2, '#d8b878'),
  tombFloor: texM(P.plaster(8), 2, 2, '#a89a7a'),
  sarcGold: toon({ color: '#d9a845' }),
  sarcDark: toon({ color: '#3a2a3a' }),
  torchFlame: toon({ color: '#ffb46c' }),
  torchPole: toon({ color: '#5a3a24' }),
  moonDisc: toon({ color: '#fff2c8' }),
  starMat: toon({ color: '#fffbe0' }),
  sunDisc: toon({ color: '#fff0c8' }),
  sailWhite: texM(P.plaster(8), 1, 1, '#f2ead8'),
  palmTrunk: texM(P.texFlat('#6a4a32', 29), 1, 1),
  palmLeaf: texM(P.grass(26), 2, 2, '#4a7a3a'),
  dark: toon({ color: '#2b2430' }),
  bandBlue: toon({ color: '#2b4a8a' }),
  bandRed: toon({ color: '#a32e2e' }),
};

// ---------- GIZA (0,0,0) — plateau ----------
// local coords: worker (0,0,0.5), pharaoh (1.2,0,-0.3), sledge hero (-2.5,0,-2),
// stele (-3.2,0,-3.2), ramp base (-12,0,-22), Khufu apex (0,28,-45), sphinx (2.5,0,-13),
// top platform (0,24,-41.5), stairs (0,0,-2)->(0,2.7,-8.6).
const giza = new THREE.Group(); giza.position.set(0, 0, 0); world.add(giza);
const pyramid = (x, z, h, half) => {
  const cone = add(new THREE.ConeGeometry(half * Math.SQRT2, h, 4, 1), M2.stoneSand, x, h / 2, z, giza);
  cone.rotation.y = Math.PI / 4;
  return cone;
};
pyramid(0, -45, 28, 20);       // Khufu — the Great Pyramid
pyramid(-10, -50, 20, 15);     // Khafre
pyramid(-15, -54, 13, 11);      // Menkaure
// gold capstone on Khufu's apex
const capstone = add(new THREE.ConeGeometry(1.7, 2.2, 4), M2.goldCap, 0, 28.8, -45, giza); capstone.rotation.y = Math.PI / 4;
// sphinx: lion body + human head, facing the camera (+z)
add(tbox(1.8, 1.4, 4.5, 2), M2.stoneSand, 2.5, 0.7, -13, giza);
add(new THREE.SphereGeometry(0.75, 12, 10), M2.stoneSand, 2.5, 1.9, -10.9, giza, { cast: false });
add(tbox(1.6, 1.0, 0.7, 1), M2.goldDark, 2.5, 1.9, -11.7, giza);
for (const s of [-1, 1]) add(tbox(0.5, 0.4, 1.6, 1), M2.stoneSand, 2.5 + s * 0.55, 0.2, -10.2, giza);
// dunes + scattered rocks so the sand is never one flat colour
{
  const r = P.rng(21);
  for (let i = 0; i < 14; i++) {
    const x = -55 + r() * 110, z = -8 - r() * 55;
    if (Math.abs(x) < 24 && z > -30) continue; // keep the foreground clear
    if (Math.hypot(x, z + 45) < 24 || Math.hypot(x + 10, z + 50) < 18 || Math.hypot(x + 15, z + 54) < 13) continue;
    const d = add(new THREE.SphereGeometry(5 + r() * 7, 12, 8), M2.sandDark, x, -0.4, z, giza, { cast: false });
    d.scale.set(1, 0.16 + r() * 0.08, 0.7);
  }
  for (let i = 0; i < 10; i++) {
    const x = -20 + r() * 40, z = -6 - r() * 30;
    if (Math.hypot(x + 12, z + 22) < 4) continue;
    const rk = add(tbox(0.5 + r() * 0.9, 0.4 + r() * 0.5, 0.5 + r() * 0.8, 1), M2.blockStone, x, 0.25, z, giza, { cast: false });
    rk.rotation.y = r() * 3;
  }
}
// ramp against Khufu's face: base (-12,0,-22) -> top (-12,9,-33)
const gizaRamp = add(tbox(2.4, 0.5, 14.5, 2), M2.blockStone, -12, 4.5, -27.5, giza); gizaRamp.rotation.x = 0.687;
// HERO PROP: limestone block on a wooden sledge, sliding up the ramp (animated in worldState)
const sledgeGiza = new THREE.Group(); giza.add(sledgeGiza);
add(tbox(1.6, 0.25, 2.2, 1), M2.woodLight, 0, 0, 0, sledgeGiza);
add(tbox(1.2, 1.0, 1.6, 1), M2.blockStone, 0, 0.62, -0.1, sledgeGiza);
for (const s of [-1, 1]) { const rp = add(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), M2.rope, s * 0.5, 0.1, 2.2, sledgeGiza, { cast: false }); rp.rotation.x = Math.PI / 2 - 0.687; }
// static hero sledge for the CU shots (blockcu / sledge / wetsand)
const sledgeHero = new THREE.Group(); sledgeHero.position.set(-2.5, 0, -2); giza.add(sledgeHero);
add(tbox(1.6, 0.25, 2.2, 1), M2.woodLight, 0, 0.12, 0, sledgeHero);
add(tbox(1.2, 1.0, 1.6, 1), M2.blockStone, 0, 0.75, -0.1, sledgeHero);
for (const s of [-1, 1]) { const rp = add(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), M2.rope, s * 0.5, 0.2, 2.1, sledgeHero, { cast: false }); rp.rotation.x = Math.PI / 2; }
// stone stele for the cartouche FX (board centre 1.9, FX y 1.30 s 0.7)
add(tbox(1.8, 2.6, 0.35, 1), M2.blockStone, -3.2, 1.3, -3.2, giza);
// staircase to the sky: 6 steps rising from (0,0,-2) to (0,2.7,-8.6)
for (let i = 0; i < 6; i++) add(tbox(2.4, 0.45, 1.15, 1), M2.blockStone, 0, (i + 1) * 0.45 - 0.225, -2 - i * 1.15 - 0.575, giza);
// top platform near Khufu's apex for the "topmost blocks" shot
add(tbox(4, 0.8, 3, 1), M2.blockStone, 0, 23.6, -41.5, giza);
// sun disc (staircase + time-lapse) and moon + stars (night)
const sunDisc = add(new THREE.CircleGeometry(2.4, 24), M2.sunDisc, 5, 13, -55, giza, { cast: false }); sunDisc.visible = false;
const moonDisc = add(new THREE.CircleGeometry(1.7, 24), M2.moonDisc, 18, 20, -70, giza, { cast: false }); moonDisc.visible = false;
const gizaStars = [];
{
  const r = P.rng(7);
  for (let i = 0; i < 26; i++) {
    const st = add(new THREE.SphereGeometry(0.12 + r() * 0.1, 6, 4), M2.starMat, -45 + r() * 90, 16 + r() * 32, -65 - r() * 40, giza, { cast: false });
    st.visible = false; gizaStars.push(st);
  }
}

// ---------- QUARRY (-45,0,0) — construction ----------
// local coords: workers (0,0,0.5), quarry wall (0,4.5,-9), ramp (-3,0,-4), blocks scattered.
const quarry = new THREE.Group(); quarry.position.set(-45, 0, 0); world.add(quarry);
add(tbox(18, 9, 2.5, 3), M2.quarryWall, 0, 4.5, -9, quarry);
for (const [bx, by, bz, w, h, d] of [[2.5, 0.5, -3.5, 1.6, 1, 1.2], [-3, 0.4, -4.5, 1.4, 0.8, 1.1], [4, 0.35, -2, 1.2, 0.7, 1], [1, 0.3, -6, 1.8, 0.6, 1.3], [-5.5, 0.3, -1.5, 1.1, 0.6, 0.9]]) {
  const b = add(tbox(w, h, d, 1), M2.blockStone, bx, by, bz, quarry, { cast: false }); b.rotation.y = (bx * 0.7) % 0.6;
}
// ramp leaning on the quarry wall: base (-3,0,-2.5) -> top (-3,3.5,-6.5)
const quarryRamp = add(tbox(2.2, 0.45, 5.4, 2), M2.blockStone, -3, 1.75, -4.5, quarry); quarryRamp.rotation.x = 0.72;
// sledge on the quarry ramp (animated in worldState)
const sledgeQuarry = new THREE.Group(); quarry.add(sledgeQuarry);
add(tbox(1.4, 0.2, 1.8, 1), M2.woodLight, 0, 0, 0, sledgeQuarry);
add(tbox(1.0, 0.8, 1.3, 1), M2.blockStone, 0, 0.5, -0.1, sledgeQuarry);
for (const s of [-1, 1]) { const rp = add(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), M2.rope, s * 0.45, 0.08, 1.8, sledgeQuarry, { cast: false }); rp.rotation.x = Math.PI / 2 - 0.72; }
// scaffolding poles + cross bars
for (const [sx, sz] of [[3.5, -6.5], [5, -6.5], [3.5, -5], [5, -5]]) add(new THREE.CylinderGeometry(0.08, 0.08, 5, 6), M2.woodDark, sx, 2.5, sz, quarry, { cast: false });
for (const sy of [1.5, 3.2]) { const bar = add(tbox(1.9, 0.12, 0.12, 1), M2.woodDark, 4.25, sy, -6.5, quarry, { cast: false }); bar.rotation.z = 0; }
// lever leaning on a block (ramps shot CU)
const lever = add(tbox(0.18, 3.2, 0.18, 1), M2.woodDark, -4.5, 1.5, -3, quarry); lever.rotation.z = 0.5;
add(tbox(0.7, 0.35, 0.7, 1), M2.blockStone, -4.5, 0.18, -3, quarry, { cast: false });

// ---------- TOWN (45,0,0) — workers' town, evening ----------
// local coords: archaeologist/Merer (0,0,0.5), bakery oven (-2.5,0,-2), scribe board (0,1.9,-2.6), jars (2.5..3.2,0,-2).
const town = new THREE.Group(); town.position.set(45, 0, 0); world.add(town);
const house = (x, z, w, d, h, mat) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); town.add(g);
  add(tbox(w, h, d, 2), mat, 0, h / 2, 0, g);
  add(tbox(w + 0.3, 0.25, d + 0.3, 1), M2.woodDark, 0, h + 0.12, 0, g);
  add(box(0.9, 1.7, 0.1), M2.dark, 0, 0.85, d / 2 + 0.03, g, { cast: false });
  add(box(0.6, 0.6, 0.1), M2.dark, w * 0.28, h * 0.62, d / 2 + 0.03, g, { cast: false });
  return g;
};
house(-5, -5, 4, 3.5, 3, M2.mudbrick);
house(5, -6, 4.5, 4, 3.5, M2.mudbrick2);
house(-7.5, 2.5, 3.5, 3, 2.8, M2.mudbrick2);
house(6, 0.5, 3.8, 3.2, 3, M2.mudbrick);
house(0, -8.5, 5, 3.5, 3.2, M2.mudbrick);
// bakery: domed oven + counter with loaves
const oven = new THREE.Group(); oven.position.set(-2.5, 0, -2); town.add(oven);
const dome = add(new THREE.SphereGeometry(0.95, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M2.oven, 0, 0.3, 0, oven, { cast: false }); dome.scale.y = 0.85;
add(tbox(0.55, 0.55, 0.12, 1), M2.dark, 0, 0.45, 0.92, oven, { cast: false });
add(tbox(1.5, 0.8, 0.8, 1), M2.mudbrick, 0, 0.4, 1.3, oven);
for (let i = 0; i < 3; i++) { const lf = add(new THREE.SphereGeometry(0.22, 8, 6), M2.loaf, -0.45 + i * 0.45, 0.9, 1.3, oven, { cast: false }); lf.scale.y = 0.6; }
// beer + bread jars
for (const [jx, jz, jm, tip] of [[2.5, -2, M2.jar, 0], [3.2, -1.5, M2.jar2, 0], [2.8, -2.8, M2.jar, 0]]) {
  const jar = add(new THREE.CylinderGeometry(0.32, 0.38, 0.9, 10), jm, jx, 0.45, jz, town, { cast: false });
  if (tip) jar.rotation.z = 1.2;
}
add(new THREE.CylinderGeometry(0.32, 0.38, 0.9, 10), M2.jar2, 1.8, 0.45, -1.2, town, { cast: false });
// scribe board for the papyrus FX (board centre 1.9, FX y 1.30 s 0.7)
const scribe = new THREE.Group(); scribe.position.set(0, 0, -2.6); town.add(scribe);
add(tbox(2.4, 1.8, 0.08, 1), M2.scroll, 0, 2.0, 0, scribe);
for (const sx of [-1.0, 1.0]) { const leg = add(tbox(0.1, 1.2, 0.1, 1), M2.woodDark, sx, 0.6, 0.1, scribe, { cast: false }); leg.rotation.x = 0.15; }

// ---------- NILE (-90,0,0) — golden hour ----------
// local coords: worker (-90,0,-2) world, water (0,0.06,-18), boats (-2,0,-16) (4,0,-20),
// mound (4,0,-18), fields (0,0.03,-30).
const nile = new THREE.Group(); nile.position.set(-90, 0, 0); world.add(nile);
// flooded fields behind the water
const fields = add(new THREE.PlaneGeometry(44, 12), M2.fieldGreen, 0, 0.03, -32, nile, { cast: false }); fields.rotation.x = -Math.PI / 2;
const fields2 = add(new THREE.PlaneGeometry(44, 8), M2.fieldGreen, 0, 0.03, 6, nile, { cast: false }); fields2.rotation.x = -Math.PI / 2;
// the river: animated shader water (edge fades at the banks, z = -18 centre line)
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#3a7a9c') }, shal: { value: new THREE.Color('#6ab8cc') }, glint: { value: new THREE.Color('#ffe2a8') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*vec2(.35,.12) + vec2(0., -t*.25);
      float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4; float edge = smoothstep(7., 11., abs(vW.z + 18.));
      vec3 c = mix(deep, shal, .35 + .4*n + .4*edge);
      float streak = smoothstep(.72, .78, noise(vW.xz*vec2(.8,.09) + vec2(0., -t*.6))) * (1.-edge*.5);
      c = mix(c, glint, streak*.75);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const nileWater = new THREE.Mesh(new THREE.PlaneGeometry(50, 22), waterMat); nileWater.rotation.x = -Math.PI / 2; nileWater.position.set(0, 0.06, -18);
nileWater.userData.nd = waterNd; nileWater.receiveShadow = false; nile.add(nileWater);
// stone boats with mast + sail
const boat = (x, z, ry) => {
  const g = new THREE.Group(); g.position.set(x, 0.05, z); g.rotation.y = ry; nile.add(g);
  add(tbox(1.6, 0.6, 5, 1), M2.woodLight, 0, 0.3, 0, g);
  for (const s of [-1, 1]) { const prow = add(new THREE.ConeGeometry(0.8, 1.2, 4), M2.woodLight, 0, 0.3, s * 2.9, g, { cast: false }); prow.rotation.x = s * Math.PI / 2; prow.rotation.y = Math.PI / 4; }
  add(tbox(1.0, 0.7, 0.9, 1), M2.blockStone, 0, 0.9, -0.6, g);
  add(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 8), M2.woodDark, 0, 2.4, 0.3, g, { cast: false });
  const sailShape = new THREE.Shape(); sailShape.moveTo(0, 0); sailShape.lineTo(0, 3.4); sailShape.lineTo(2.3, 0.5); sailShape.closePath();
  const sail = add(new THREE.ShapeGeometry(sailShape), M2.sailWhite, 0.1, 1.2, 0.3, g, { cast: false }); sail.material.side = THREE.DoubleSide;
  return g;
};
boat(-2, -16, 0.3);
boat(4, -20, -0.2);
// primeval mound rising from the water (animated in worldState; only visible in the mound shot)
const mound = new THREE.Group(); mound.position.set(4, 0.06, -18); mound.visible = false; nile.add(mound);
add(new THREE.ConeGeometry(4, 3.5, 12), M2.sandDark, 0, 1.75, 0, mound, { cast: false });
add(new THREE.ConeGeometry(0.9, 1.6, 8), M2.palmLeaf, 0, 3.8, 0, mound, { cast: false });
// palms on the bank
const palm = (x, z, h = 4) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); nile.add(g);
  const t = add(new THREE.CylinderGeometry(0.18, 0.28, h, 6), M2.palmTrunk, 0, h / 2, 0, g); t.rotation.z = 0.08;
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const fr = add(new THREE.ConeGeometry(0.5, 2.2, 4), M2.palmLeaf, Math.cos(a) * 0.9, h + 0.2, Math.sin(a) * 0.9, g, { cast: false }); fr.rotation.z = Math.cos(a) * 1.1; fr.rotation.x = -Math.sin(a) * 1.1; }
  return g;
};
palm(-8, -6, 4.5); palm(8, -8, 4); palm(-6, -28, 5);

// ---------- TOMB (90,0,0) — torch-lit interior ----------
// local coords: pharaoh (0,0,0.5), priest (1.8,0,-0.5), sarcophagus (0,0,-2.5), columns (+-3.5,0,-3.5).
const tomb = new THREE.Group(); tomb.position.set(90, 0, 0); world.add(tomb);
const tombFloor = add(new THREE.PlaneGeometry(13, 11), M2.tombFloor, 0, 0.02, 0, tomb, { cast: false }); tombFloor.rotation.x = -Math.PI / 2;
add(tbox(13, 4.5, 0.4, 2), M2.tombWall, 0, 2.25, -5.5, tomb);
add(tbox(0.4, 4.5, 11, 2), M2.tombWall, -6.5, 2.25, 0, tomb);
add(tbox(0.4, 4.5, 11, 2), M2.tombWall, 6.5, 2.25, 0, tomb);
add(tbox(13, 0.3, 11, 2), M2.tombWall, 0, 4.6, 0, tomb);
// painted bands on the back wall (hieroglyph frieze)
for (const [by, bm] of [[3.4, M2.goldCap], [2.6, M2.bandBlue], [1.4, M2.bandRed]]) add(tbox(12, 0.45, 0.06, 1), bm, 0, by, -5.28, tomb, { cast: false });
for (let i = 0; i < 9; i++) add(tbox(0.5, 0.6, 0.06, 1), i % 2 ? M2.bandBlue : M2.goldCap, -5 + i * 1.25, 2.0, -5.28, tomb, { cast: false });
// sarcophagus: gold base + lid + head bump
add(tbox(2.4, 0.7, 1.2, 1), M2.sarcGold, 0, 0.35, -2.5, tomb);
add(tbox(2.2, 0.4, 1.0, 1), M2.sarcDark, 0, 0.9, -2.5, tomb);
add(new THREE.SphereGeometry(0.32, 10, 8), M2.sarcGold, 0, 1.15, -2.1, tomb, { cast: false });
// columns with capitals
for (const s of [-1, 1]) {
  add(new THREE.CylinderGeometry(0.35, 0.4, 4.2, 10), M2.tombWall, s * 3.5, 2.1, -3.5, tomb);
  add(tbox(0.9, 0.3, 0.9, 1), M2.goldCap, s * 3.5, 4.3, -3.5, tomb);
}
// torches: pole + flame
for (const s of [-1, 1]) {
  add(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 6), M2.torchPole, s * 4.5, 1.1, -4.8, tomb, { cast: false });
  const fl = add(new THREE.ConeGeometry(0.2, 0.55, 8), M2.torchFlame, s * 4.5, 2.45, -4.8, tomb, { cast: false }); fl.rotation.x = 0.1;
}
// offering table with jars
add(tbox(1.4, 0.8, 0.8, 1), M2.woodDark, -2.5, 0.4, -2, tomb);
add(new THREE.CylinderGeometry(0.25, 0.3, 0.7, 8), M2.jar, -2.8, 1.15, -2, tomb, { cast: false });
add(new THREE.CylinderGeometry(0.25, 0.3, 0.7, 8), M2.jar2, -2.2, 1.15, -2, tomb, { cast: false });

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
  // sledges climb their ramps (haul + crews shots); static mid-ramp otherwise
  const gk = W_.sledgeK;
  sledgeGiza.position.set(-12, 0.35 + gk * 9, -22 - gk * 11);
  sledgeGiza.rotation.x = 0.687;
  sledgeQuarry.position.set(-3, 0.3 + gk * 3.5, -2.5 - gk * 4);
  sledgeQuarry.rotation.x = 0.72;
  // primeval mound rises from the Nile (mound shot only)
  const mk = W_.moundK;
  mound.visible = S.id === 'mound';
  mound.scale.set(1, 0.05 + 0.95 * mk, 1);
  mound.position.y = 0.06 + 1.75 * mound.scale.y;
  // sun disc: fixed high sun for the staircase, sweeping sun for the time-lapse
  if (S.id === 'staircase') { sunDisc.visible = true; sunDisc.position.set(5, 13, -55); }
  else if (S.id === 'timelapse') { sunDisc.visible = true; sunDisc.position.set(-28 + 56 * W_.sunK, 12 + 8 * Math.sin(Math.PI * W_.sunK), -60); }
  else sunDisc.visible = false;
  // moon + stars at night (and the moon rising at the end of the time-lapse)
  const night = S.light === 'night';
  moonDisc.visible = night || (S.id === 'timelapse' && W_.moonK > 0.05);
  if (S.id === 'timelapse') moonDisc.position.set(22, 6 + 14 * W_.moonK, -70);
  else moonDisc.position.set(18, 20, -70);
  const showStars = night || (S.id === 'timelapse' && W_.moonK > 0.3);
  gizaStars.forEach((st) => { st.visible = showStars; });
  waterU.t.value = f / 30;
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



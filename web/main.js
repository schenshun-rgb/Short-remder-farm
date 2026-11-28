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
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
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
// Four sets, one world. Living room (0,0,0) — warm day + lamplight night, sofa, window, floor lamp, piggy bank.
// Street (45,0,0) — golden hour, hero's small house vs neighbor's big house + new car.
// Brain interior (-45,0,0) — night-blue, big brain prop, glowing neuron tubes, treadmill.
// Park (0,0,45) — golden hour, bench, path, trees.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground
const ground = add(new THREE.PlaneGeometry(220, 160), M.dirt, 0, 0, 15, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the new sets
const M2 = {
  roomWall: texM(P.plaster(8), 1, 1, '#d8c9a6'),
  roomFloor: texM(P.planks(1), 1, 6),
  sofaRed: toon({ color: '#a34a3a' }),
  sofaDark: toon({ color: '#7d3226' }),
  rugRed: toon({ color: '#c25a5a' }),
  lampShade: toon({ color: '#e8c25a' }),
  lampBulb: new THREE.MeshBasicMaterial({ color: '#ffe9b0' }),
  fridge: toon({ color: '#e8ecef' }),
  winNight: toon({ color: '#1e2c52' }),
  moon: new THREE.MeshBasicMaterial({ color: '#fff3c4' }),
  labWall: texM(P.plaster(8), 1, 1, '#dce8f2'),
  labFloor: texM(P.stone(4), 1, 1, '#c8d4e0'),
  benchTop: toon({ color: '#ece2cf' }),
  benchWood: toon({ color: '#5a6a7a' }),
  boardFrame: toon({ color: '#5a6270' }),
  beaker: toon({ color: '#9fd4c0' }),
  beaker2: toon({ color: '#e8a0c0' }),
  brainWall: texM(P.plaster(8), 1, 1, '#2a3a6e'),
  brainFloor: texM(P.stone(4), 1, 1, '#1e2c52'),
  brainPink: toon({ color: '#e88aa0' }),
  brainDark: toon({ color: '#d07090' }),
  wireGlow: new THREE.MeshToonMaterial({ gradientMap: grad, color: '#ffe98a', transparent: true, opacity: 0.5 }),
  wireDim: toon({ color: '#5a4a2a' }),
  glowMat: new THREE.MeshBasicMaterial({ color: '#ffb0c0', transparent: true, opacity: 0.05, depthWrite: false }),
  burstMat: new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0, depthWrite: false }),
  parkGrass: texM(P.grass(6), 40, 40),
  pathDirt: texM(P.dirt(7), 6, 30),
  benchWood2: toon({ color: '#7a5434' }),
  trunk: toon({ color: '#6a4a32' }),
  leaf: toon({ color: '#7a8a3c' }),
  leaf2: toon({ color: '#5c8a3c' }),
  streetHouseA: texM(P.plaster(8), 1, 1, '#d8c9a6'),
  streetHouseB: texM(P.plaster(8), 1, 1, '#c9a68a'),
  roadMat: toon({ color: '#3a3a42' }),
  fenceWhite: toon({ color: '#f2efe8' }),
  mailboxRed: toon({ color: '#a32e2e' }),
  treadBelt: toon({ color: '#4a4a55' }),
  treadRail: toon({ color: '#b8b8c0' }),
  treadScreen: new THREE.MeshBasicMaterial({ color: '#9fd4ff' }),
  piggyPink: toon({ color: '#f2a0b8' }),
  piggyDark: toon({ color: '#d07090' }),
  coinGold: toon({ color: '#e8c25a' }),
  piggyGlowMat: new THREE.MeshBasicMaterial({ color: '#ffd94a', transparent: true, opacity: 0, depthWrite: false }),
  waterMat: toon({ color: '#3a6a9a' }),
  yachtWhite: toon({ color: '#f2f0e8' }),
  sailWhite: toon({ color: '#ffffff', side: THREE.DoubleSide }),
  goldMat: toon({ color: '#c9a227' }),
  stepMat: toon({ color: '#4a5a8a' }),
};

// ---------- living room (0,0,0) ----------
const room = new THREE.Group(); room.position.set(0, 0, 0); world.add(room);
const roomFloor = add(new THREE.PlaneGeometry(18, 24), M2.roomFloor, 0, 0.02, 5, room, { cast: false }); roomFloor.rotation.x = -Math.PI / 2;
add(tbox(18, 5, 0.4, 2), M2.roomWall, 0, 2.5, -5.5, room); // back wall
add(tbox(0.4, 5, 14, 2), M2.roomWall, -9, 2.5, 1, room); // left wall
add(tbox(0.4, 5, 14, 2), M2.roomWall, 9, 2.5, 1, room); // right wall
add(tbox(18, 0.3, 0.5, 2), M.marbleTop, 0, 5.1, -5.5, room); // wall cap
// rug under the actors
const rug = add(new THREE.PlaneGeometry(5, 4), M2.rugRed, 0, 0.03, 0.8, room, { cast: false }); rug.rotation.x = -Math.PI / 2;
// window with night sky + moon (reads in the lamplight shots; bright in day too)
add(tbox(2.6, 2.2, 0.15, 1), M2.boardFrame, -3.2, 2.9, -5.3, room);
add(new THREE.PlaneGeometry(2.2, 1.8), M2.winNight, -3.2, 2.9, -5.2, room, { cast: false });
add(new THREE.SphereGeometry(0.28, 12, 8), M2.moon, -3.6, 3.3, -5.15, room, { cast: false });
add(tbox(0.08, 1.8, 0.05, 1), M2.boardFrame, -3.2, 2.9, -5.15, room); // window crossbar
add(tbox(2.2, 0.08, 0.05, 1), M2.boardFrame, -3.2, 2.9, -5.15, room);
// sofa against the back wall
const sofa = new THREE.Group(); sofa.position.set(0, 0, -2.6); room.add(sofa);
add(tbox(3.4, 0.7, 1.2, 1), M2.sofaRed, 0, 0.45, 0, sofa);
add(tbox(3.4, 1.0, 0.5, 1), M2.sofaDark, 0, 1.0, -0.45, sofa);
add(tbox(0.5, 0.9, 1.2, 1), M2.sofaDark, -1.6, 0.85, 0, sofa);
add(tbox(0.5, 0.9, 1.2, 1), M2.sofaDark, 1.6, 0.85, 0, sofa);
add(tbox(1.2, 0.25, 0.9, 1), M2.rugRed, -0.8, 0.92, 0.1, sofa); // cushions
add(tbox(1.2, 0.25, 0.9, 1), M2.rugRed, 0.8, 0.92, 0.1, sofa);
// coffee table between sofa and actors
add(tbox(1.6, 0.12, 0.9, 1), M.wood, 0, 0.5, -0.6, room);
add(tbox(0.12, 0.5, 0.12, 1), M.wood, -0.7, 0.25, -0.6, room);
add(tbox(0.12, 0.5, 0.12, 1), M.wood, 0.7, 0.25, -0.6, room);
// floor lamp (right side) — bulb swells in the lamplight shots (moved to x=4.4 so it clears the desk hero)
const lampGroup = new THREE.Group(); lampGroup.position.set(4.4, 0, -1.2); room.add(lampGroup);
add(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 8), M.iron, 0, 0.95, 0, lampGroup);
add(new THREE.ConeGeometry(0.45, 0.5, 12, 1, true), M2.lampShade, 0, 2.0, 0, lampGroup);
const lampBulb = add(new THREE.SphereGeometry(0.16, 12, 8), M2.lampBulb, 0, 1.85, 0, lampGroup, { cast: false });
// desk + laptop (right side) — the report lives here; FX cards draw the screen content in front of it
const desk = new THREE.Group(); desk.position.set(2.8, 0, -2.8); room.add(desk);
add(tbox(1.4, 0.08, 0.9, 1), M.wood, 0, 0.78, 0, desk);
add(tbox(0.08, 0.78, 0.08, 1), M.wood, -0.62, 0.39, -0.37, desk);
add(tbox(0.08, 0.78, 0.08, 1), M.wood, 0.62, 0.39, -0.37, desk);
add(tbox(0.08, 0.78, 0.08, 1), M.wood, -0.62, 0.39, 0.37, desk);
add(tbox(0.08, 0.78, 0.08, 1), M.wood, 0.62, 0.39, 0.37, desk);
add(tbox(0.55, 0.04, 0.38, 1), M.iron, 0, 0.84, 0.05, desk); // laptop base
const lapScreen = add(tbox(0.55, 0.38, 0.03, 1), M.iron, 0, 1.02, -0.12, desk); // laptop screen, tilted back
lapScreen.rotation.x = -0.25;
// piggy bank on the desk (right of the laptop) — the "gap" the hero chases
const piggy = new THREE.Group(); piggy.position.set(3.35, 0.82, -2.85); room.add(piggy);
const piggyBody = add(new THREE.SphereGeometry(0.22, 16, 12), M2.piggyPink, 0, 0.2, 0, piggy); piggyBody.scale.set(1.25, 0.9, 0.9);
add(tbox(0.12, 0.1, 0.08, 1), M2.piggyDark, 0, 0.22, 0.26, piggy); // snout
for (const sx of [-0.12, 0.12]) add(new THREE.ConeGeometry(0.05, 0.1, 6), M2.piggyDark, sx, 0.42, 0, piggy); // ears
for (const [lx, lz] of [[-0.18, 0.12], [0.18, 0.12], [-0.18, -0.12], [0.18, -0.12]])
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 6), M2.piggyDark, lx, 0.04, lz, piggy);
add(tbox(0.14, 0.02, 0.03, 1), M2.treadBelt, 0, 0.4, 0, piggy, { cast: false }); // coin slot
const piggyGlowSphere = add(new THREE.SphereGeometry(0.22, 16, 12), M2.piggyGlowMat, 3.35, 1.05, -2.85, room, { cast: false });
// gold coin that drops into the piggy during the bank shot (worldState drives its y)
const coinMesh = add(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 16), M2.coinGold, 3.35, 1.9, -2.85, room, { cast: false });
coinMesh.rotation.x = Math.PI / 2; // flat face toward the camera so it reads as a coin
coinMesh.visible = false;
// fridge (kitchen corner, right wall) — hero wipes it and peeks inside
const fridge = new THREE.Group(); fridge.position.set(7.6, 0, -3.5); room.add(fridge);
add(tbox(1.2, 2.2, 0.8, 1), M2.fridge, 0, 1.1, 0, fridge);
add(tbox(1.2, 0.04, 0.03, 1), M.iron, 0, 1.7, 0.41, fridge); // freezer split line
add(tbox(0.06, 0.5, 0.06, 1), M.iron, -0.4, 1.4, 0.43, fridge); // handle
// bookshelf against the left wall
const shelf = new THREE.Group(); shelf.position.set(-8.6, 0, -2); room.add(shelf);
add(tbox(0.5, 2.6, 2.4, 1), M.wood, 0, 1.3, 0, shelf);
for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
  add(tbox(0.3, 0.5, 0.28, 1), j % 2 ? M2.beaker : M2.beaker2, 0.1, 0.55 + i * 0.8, -0.9 + j * 0.55, shelf, { cast: false });
}

// ---------- street (45,0,0) — golden hour: hero's small house vs neighbor's big house ----------
// local coords: hero house x=-4 (small), neighbor house x=+4.5 (big), road along x at z=2.5, car at (3,0,0.8)
const street = new THREE.Group(); street.position.set(45, 0, 0); world.add(street);
const streetGround = add(new THREE.PlaneGeometry(22, 16), M2.parkGrass, 0, 0.02, 0, street, { cast: false }); streetGround.rotation.x = -Math.PI / 2;
const road = add(new THREE.PlaneGeometry(22, 3.0), M2.roadMat, 0, 0.03, 2.5, street, { cast: false }); road.rotation.x = -Math.PI / 2;
// hero's small house (left)
const houseA = new THREE.Group(); houseA.position.set(-4, 0, -4); street.add(houseA);
add(tbox(3.2, 2.2, 2.6, 1), M2.streetHouseA, 0, 1.1, 0, houseA);
const roofA = add(new THREE.ConeGeometry(2.6, 1.2, 4), M.roof, 0, 2.8, 0, houseA); roofA.rotation.y = Math.PI / 4; roofA.scale.set(1, 1, 0.85);
add(tbox(0.8, 1.4, 0.1, 1), M.door, 0, 0.7, 1.32, houseA);
add(tbox(0.85, 0.85, 0.06, 1), M2.fenceWhite, -1.0, 1.4, 1.30, houseA);
add(tbox(0.65, 0.65, 0.1, 1), M.window, -1.0, 1.4, 1.32, houseA);
add(tbox(0.85, 0.85, 0.06, 1), M2.fenceWhite, 1.0, 1.4, 1.30, houseA);
add(tbox(0.65, 0.65, 0.1, 1), M.window, 1.0, 1.4, 1.32, houseA);
// neighbor's bigger house (right) — taller, wider, two windows + fence
const houseB = new THREE.Group(); houseB.position.set(4.5, 0, -4.5); street.add(houseB);
add(tbox(4.6, 3.2, 3.2, 1), M2.streetHouseB, 0, 1.6, 0, houseB);
const roofB = add(new THREE.ConeGeometry(3.7, 1.5, 4), M.roof, 0, 3.95, 0, houseB); roofB.rotation.y = Math.PI / 4; roofB.scale.set(1.25, 1, 0.9);
add(tbox(0.9, 1.6, 0.1, 1), M.door, -0.8, 0.8, 1.62, houseB);
add(tbox(0.85, 0.85, 0.06, 1), M2.fenceWhite, 1.2, 1.8, 1.60, houseB);
add(tbox(0.65, 0.65, 0.1, 1), M.window, 1.2, 1.8, 1.62, houseB);
add(tbox(0.85, 0.85, 0.06, 1), M2.fenceWhite, 1.2, 0.9, 1.60, houseB);
add(tbox(0.65, 0.65, 0.1, 1), M.window, 1.2, 0.9, 1.62, houseB);
add(tbox(0.85, 0.85, 0.06, 1), M2.fenceWhite, -2.0, 1.8, 1.60, houseB);
add(tbox(0.65, 0.65, 0.1, 1), M.window, -2.0, 1.8, 1.62, houseB);
// white picket fence in front of the neighbor house
for (let i = 0; i < 6; i++) add(tbox(0.12, 0.7, 0.06, 1), M2.fenceWhite, 1.6 + i * 0.55, 0.35, -2.2, houseB, { cast: false });
// mansion columns + gold trim on the hero's mansion (houseB)
for (const sx of [-1.6, 1.6]) add(new THREE.CylinderGeometry(0.18, 0.22, 2.6, 10), M2.fenceWhite, sx, 1.3, 1.75, houseB);
add(tbox(4.7, 0.15, 0.15, 1), M2.goldMat, 0, 3.25, 1.62, houseB);
// neighbour's MEGA-mansion (houseC) — bigger, gold roof, looms over the hero's mansion
const houseC = new THREE.Group(); houseC.position.set(9.5, 0, -5); street.add(houseC);
add(tbox(5.0, 4.2, 3.6, 1), M2.streetHouseB, 0, 2.1, 0, houseC);
const roofC = add(new THREE.ConeGeometry(3.9, 1.8, 4), M2.goldMat, 0, 5.1, 0, houseC); roofC.rotation.y = Math.PI / 4; roofC.scale.set(1.35, 1, 0.95);
add(tbox(1.0, 1.8, 0.12, 1), M2.goldMat, 0, 0.9, 1.82, houseC);
add(tbox(0.8, 1.5, 0.1, 1), M.door, 0, 0.75, 1.84, houseC);
for (const [wx, wy] of [[-1.8, 2.6], [1.8, 2.6], [-1.8, 1.2], [1.8, 1.2]]) {
  add(tbox(0.85, 0.85, 0.06, 1), M2.fenceWhite, wx, wy, 1.80, houseC);
  add(tbox(0.65, 0.65, 0.1, 1), M.window, wx, wy, 1.82, houseC);
}
for (const sx of [-2.0, 2.0]) add(new THREE.CylinderGeometry(0.2, 0.24, 3.2, 10), M2.fenceWhite, sx, 1.6, 1.9, houseC);
// neighbour's gold car — parked off-frame (local x=14) until worldState slides it in
const goldCar = new THREE.Group(); goldCar.position.set(14, 0, 0.8); street.add(goldCar);
add(tbox(2.5, 0.6, 1.2, 1), M2.goldMat, 0, 0.5, 0, goldCar);
add(tbox(1.3, 0.55, 1.05, 1), M.window, -0.1, 1.05, 0, goldCar);
for (const [wx, wz] of [[-0.85, 0.6], [0.85, 0.6], [-0.85, -0.6], [0.85, -0.6]]) {
  const wh = add(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 12), M.iron, wx, 0.22, wz, goldCar); wh.rotation.x = Math.PI / 2;
}
// new car in front of the neighbor house (shiny red)
const car = new THREE.Group(); car.position.set(3, 0, 0.8); street.add(car);
add(tbox(2.3, 0.55, 1.15, 1), M.red, 0, 0.45, 0, car);
add(tbox(1.2, 0.5, 1.0, 1), M.window, -0.1, 0.95, 0, car);
for (const [wx, wz] of [[-0.8, 0.58], [0.8, 0.58], [-0.8, -0.58], [0.8, -0.58]]) {
  const wh = add(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 12), M.iron, wx, 0.2, wz, car); wh.rotation.x = Math.PI / 2;
}
// mailbox by the hero house + dirt path to the road
const mailbox = new THREE.Group(); mailbox.position.set(-2.2, 0, -1.6); street.add(mailbox);
add(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8), M.iron, 0, 0.45, 0, mailbox);
add(tbox(0.35, 0.25, 0.5, 1), M2.mailboxRed, 0, 1.0, 0, mailbox);
const walk2 = add(new THREE.PlaneGeometry(1.2, 3.4), M2.pathDirt, -4, 0.03, -0.6, street, { cast: false }); walk2.rotation.x = -Math.PI / 2;
// street tree (kept clear of the road and the actors)
const streetTree = new THREE.Group(); streetTree.position.set(-7.5, 0, -2); street.add(streetTree);
add(new THREE.CylinderGeometry(0.22, 0.35, 2.6, 8), M2.trunk, 0, 1.3, 0, streetTree);
const stTop = add(new THREE.SphereGeometry(1.6, 14, 10), M2.leaf, 0, 3.2, 0, streetTree); stTop.scale.set(1.2, 0.9, 1.1);

// ---------- marina (0,0,-45) — golden hour: water, dock, yacht ----------
// local coords: water plane, dock at z=2, yacht at (0,0,-2), small boat at (-9,0,-9)
const marina = new THREE.Group(); marina.position.set(0, 0, -45); world.add(marina);
const water = add(new THREE.PlaneGeometry(50, 36), M2.waterMat, 0, 0.01, 0, marina, { cast: false }); water.rotation.x = -Math.PI / 2;
// wooden dock
const dock = new THREE.Group(); dock.position.set(2.5, 0, 2); marina.add(dock);
add(tbox(5, 0.15, 1.4, 1), M.wood, 0, 0.35, 0, dock);
for (const [px, pz] of [[-2.2, -0.5], [2.2, -0.5], [-2.2, 0.5], [2.2, 0.5]])
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8), M.wood, px, 0.1, pz, dock);
// the yacht (bobs gently via worldState)
const yachtGroup = new THREE.Group(); yachtGroup.position.set(0, 0, -2); marina.add(yachtGroup);
add(tbox(3.4, 0.9, 1.3, 1), M2.yachtWhite, 0, 0.55, 0, yachtGroup);
const bow = add(tbox(1.2, 0.7, 1.0, 1), M2.yachtWhite, 2.0, 0.45, 0, yachtGroup); bow.rotation.z = -0.25;
add(tbox(1.7, 0.7, 1.0, 1), M2.yachtWhite, -0.3, 1.35, 0, yachtGroup);
add(tbox(1.5, 0.4, 0.06, 1), M.window, -0.3, 1.4, 0.52, yachtGroup);
add(tbox(1.5, 0.4, 0.06, 1), M.window, -0.3, 1.4, -0.52, yachtGroup);
add(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), M.iron, 0.2, 2.6, 0, yachtGroup);
const boom = add(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 8), M.wood, 1.0, 1.85, 0, yachtGroup); boom.rotation.z = Math.PI / 2;
{ // triangular sail in the XY plane, mast at x=0.2
  const tri = new THREE.Shape(); tri.moveTo(0.2, 1.9); tri.lineTo(0.2, 4.3); tri.lineTo(1.9, 1.9); tri.closePath();
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(tri), M2.sailWhite); sail.position.z = 0.01; yachtGroup.add(sail);
}
// small boat in the background + buoys
const boat2 = new THREE.Group(); boat2.position.set(-9, 0, -9); marina.add(boat2);
add(tbox(1.8, 0.6, 0.9, 1), M2.yachtWhite, 0, 0.4, 0, boat2);
add(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), M.iron, 0, 1.4, 0, boat2);
{ const tri2 = new THREE.Shape(); tri2.moveTo(0, 1.0); tri2.lineTo(0, 2.4); tri2.lineTo(1.1, 1.0); tri2.closePath();
  const sail2 = new THREE.Mesh(new THREE.ShapeGeometry(tri2), M2.sailWhite); sail2.position.z = 0.01; boat2.add(sail2); }
for (const [bx, bz] of [[5, 3], [-5, 4]]) add(new THREE.SphereGeometry(0.22, 10, 8), M.red, bx, 0.12, bz, marina, { cast: false });

// ---------- brain interior (-45,0,0) ----------
const brainRoom = new THREE.Group(); brainRoom.position.set(-45, 0, 0); world.add(brainRoom);
const brainFloor = add(new THREE.PlaneGeometry(16, 12), M2.brainFloor, 0, 0.02, 0, brainRoom, { cast: false }); brainFloor.rotation.x = -Math.PI / 2;
add(tbox(16, 5, 0.4, 2), M2.brainWall, 0, 2.5, -6, brainRoom); // back wall
add(tbox(0.4, 5, 12, 2), M2.brainWall, -8, 2.5, 0, brainRoom);
add(tbox(0.4, 5, 12, 2), M2.brainWall, 8, 2.5, 0, brainRoom);
// big brain prop (cluster of pink spheres + squiggle tori)
const brainGroup = new THREE.Group(); brainGroup.position.set(0, 2.7, -4); brainRoom.add(brainGroup);
add(new THREE.SphereGeometry(0.95, 20, 14), M2.brainPink, 0, 0, 0, brainGroup).scale.set(1.25, 0.85, 1);
add(new THREE.SphereGeometry(0.6, 16, 12), M2.brainPink, -0.8, 0.35, 0.2, brainGroup);
add(new THREE.SphereGeometry(0.55, 16, 12), M2.brainPink, 0.85, 0.3, -0.15, brainGroup);
for (let i = 0; i < 3; i++) {
  const sq = add(new THREE.TorusGeometry(0.45, 0.06, 8, 20, Math.PI * 1.2), M2.brainDark, -0.5 + i * 0.5, 0.55 - i * 0.15, 0.75, brainGroup);
  sq.rotation.set(0.4, i * 0.7, 0.3);
}
// glow halo around the brain (opacity driven by worldState) — kept small so it never fills the frame
const brainGlowSphere = add(new THREE.SphereGeometry(1.15, 16, 12), M2.glowMat, 0, 2.7, -4, brainRoom, { cast: false });
brainGlowSphere.scale.set(1.1, 0.8, 0.9);
// burst flash sphere for the "rehearsal escapes" beat
const burstSphere = add(new THREE.SphereGeometry(1.0, 16, 12), M2.burstMat, 0, 2.7, -3.2, brainRoom, { cast: false });
// glowing neuron tubes along the floor + one up the back wall
const tubesGroup = new THREE.Group(); brainRoom.add(tubesGroup);
for (let i = 0; i < 3; i++) {
  const w = add(new THREE.CylinderGeometry(0.12, 0.12, 6.2, 8), M2.wireGlow, -2.5 + i * 2.5, 0.12, -0.5, tubesGroup);
  w.rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(0.14, 10, 8), M2.wireGlow, -2.5 + i * 2.5, 0.12, -3.6, tubesGroup, { cast: false });
  add(new THREE.SphereGeometry(0.14, 10, 8), M2.wireGlow, -2.5 + i * 2.5, 0.12, 2.6, tubesGroup, { cast: false });
}
// dim neuron blobs on the walls
// stepped platform — the reference group climbs: hero on the floor, neighbours on higher steps
for (const [sx, sh] of [[-6.2, 0.5], [-4.7, 1.0], [-3.2, 1.5]])
  add(tbox(1.5, sh, 1.4, 1), M2.stepMat, sx, sh / 2, 0.3, brainRoom);
const nr = P.rng(31);
for (let i = 0; i < 8; i++) {
  const s = add(new THREE.SphereGeometry(0.16 + nr() * 0.14, 10, 8), i % 2 ? M2.wireGlow : M2.brainPink, -7.5 + nr() * 15, 1 + nr() * 3, -5.7, brainRoom, { cast: false });
  s.scale.z = 0.4;
}
// treadmill (the hedonic treadmill): belt along z, console at the front (-z), hero runs at (0,0,0.5)
const tread = new THREE.Group(); tread.position.set(0, 0, 0.5); brainRoom.add(tread);
add(tbox(1.0, 0.14, 2.2, 1), M2.treadBelt, 0, 0.07, 0, tread);
for (const sx of [-0.55, 0.55]) add(tbox(0.08, 0.1, 2.2, 1), M2.treadRail, sx, 0.2, 0, tread);
for (const sx of [-0.5, 0.5]) add(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), M2.treadRail, sx, 0.7, -1.05, tread);
const treadConsole = add(tbox(1.1, 0.5, 0.08, 1), M2.treadBelt, 0, 1.3, -1.1, tread); treadConsole.rotation.x = -0.35;
add(new THREE.PlaneGeometry(0.7, 0.28), M2.treadScreen, 0, 1.32, -1.05, tread, { cast: false }).rotation.x = -0.35;

// ---------- park (0,0,45) ----------
const park = new THREE.Group(); park.position.set(0, 0, 45); world.add(park);
const parkGround = add(new THREE.PlaneGeometry(60, 40), M2.parkGrass, 0, 0.02, 0, park, { cast: false }); parkGround.rotation.x = -Math.PI / 2;
// dirt path along z=44.5
const path = add(new THREE.PlaneGeometry(3.2, 24), M2.pathDirt, 0, 0.03, 0, park, { cast: false }); path.rotation.x = -Math.PI / 2;
// bench
const bench2 = new THREE.Group(); bench2.position.set(-2.6, 0, 42.2); park.add(bench2);
add(tbox(2.2, 0.15, 0.7, 1), M2.benchWood2, 0, 0.55, 0, bench2);
add(tbox(2.2, 0.7, 0.12, 1), M2.benchWood2, 0, 1.0, -0.32, bench2);
add(tbox(0.12, 0.55, 0.12, 1), M.iron, -0.9, 0.28, 0.25, bench2);
add(tbox(0.12, 0.55, 0.12, 1), M.iron, 0.9, 0.28, 0.25, bench2);
// trees (kept clear of the path and the actors)
for (const [tx, tz, s] of [[-7.5, 40, 1.2], [7.5, 48, 1.4], [-8, 49.5, 1.0]]) {
  const tr = new THREE.Group(); tr.position.set(tx, 0, tz); park.add(tr);
  add(new THREE.CylinderGeometry(0.22, 0.35, 3.0, 8), M2.trunk, 0, 1.5, 0, tr);
  const top = add(new THREE.SphereGeometry(1.9, 14, 10), M2.leaf, 0, 3.6, 0, tr); top.scale.set(1.3, 0.9, 1.1);
  const top2 = add(new THREE.SphereGeometry(1.2, 12, 8), M2.leaf2, 0.9, 3.0, 0.4, tr);
}
// bushes
for (const [bx, bz] of [[-5.5, 47.5], [5.5, 41.5], [4.5, 49]]) {
  const b = add(new THREE.SphereGeometry(0.9, 10, 8), M2.leaf2, bx, 0.55, bz, park, { cast: false }); b.scale.y = 0.7;
}
// grass tufts (kept off the path: |x| > 2.5)
const gr = P.rng(77);
for (let i = 0; i < 22; i++) {
  const x = -14 + gr() * 28, z = -12 + gr() * 26;
  if (Math.abs(x) < 2.8) continue;
  add(new THREE.ConeGeometry(0.22, 0.9 + gr() * 0.5, 6), M2.leaf, x, 0.5, z, park, { cast: false });
}
// distant hills — far from the other sets (|x| >= 35) so nothing pokes through floors
for (const hx of [-45, -35, 35, 45]) {
  const h = add(new THREE.SphereGeometry(12 + gr() * 6, 16, 8), M.hillFar, hx, -7, -22, park, { cast: false });
  h.scale.y = 0.35;
}

// clouds: painted billboards far away (no fog, no ink)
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
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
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
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  // brain glows as the shortcut / mirror network lights up; lamp bulb swells in lamplight shots
  brainGroup.scale.setScalar(1 + 0.10 * (S.brainGlow || 0));
  M2.glowMat.opacity = 0.04 + 0.14 * (S.brainGlow || 0);
  brainGlowSphere.visible = (S.brainGlow || 0) > 0.02;
  M2.wireGlow.opacity = 0.3 + 0.7 * (S.neuron || 0);
  lampBulb.scale.setScalar(1 + 0.5 * (S.lampGlow || 0));
  burstSphere.scale.setScalar(0.2 + 2.2 * (S.burst || 0));
  M2.burstMat.opacity = (S.burst || 0) > 0 ? 0.85 * (1 - (S.burst || 0)) + 0.15 : 0;
  // piggy bank glow + falling coin (gap / bank / payoff shots)
  const pg = S.piggyGlow || 0;
  piggyGlowSphere.visible = pg > 0.02;
  M2.piggyGlowMat.opacity = 0.03 + 0.08 * pg;
  piggy.scale.setScalar(1 + 0.06 * pg);
  const cn = S.coin || 0;
  coinMesh.visible = cn > 0.01 && cn < 0.999;
  if (coinMesh.visible) coinMesh.position.y = 1.9 - 0.88 * cn; // rotation.x = PI/2 (face-on) set at creation; no spin — it would tilt the face away
  // yacht bobs gently on the water; gold car slides in from off-frame during the car shot
  yachtGroup.rotation.z = 0.02 * Math.sin(f * 0.04);
  yachtGroup.position.y = 0.05 * Math.sin(f * 0.03);
  const gc = S.goldCar || 0;
  goldCar.position.x = 14 - 8.8 * gc;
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
  const W_ = worldAt(f); worldState(W_, f);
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

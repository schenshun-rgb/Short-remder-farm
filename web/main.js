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
// Three sets, one world. BEDROOM (0,0,0) — moonlit bedroom: bed with blanket mound,
//   nightstand with 3D alarm clock + journal, window with moon, rug, dresser.
// LAB (-45,0,0) — bright sleep-lab: bench with HERO BRAIN prop on a stand,
//   easel board, beakers. DREAMSCAPE (45,0,0) — golden dream sky: floating clock,
//   big moon, stars, clouds, shadow monster, floating file cards.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground
const ground = add(new THREE.PlaneGeometry(220, 160), M.dirt, 0, 0, 15, world, { cast: false }); ground.rotation.x = -Math.PI / 2;
// clock-hand geometry helper: pivot at the base of the hand
const handGeo = (w, len) => { const g = tbox(w, len, 0.03, 1); g.translate(0, len / 2, 0); return g; };

// extra materials for the new sets
const M2 = {
  bedWood: toon({ color: '#5a3a5a' }),
  bedFrame: toon({ color: '#6a4a6a' }),
  mattress: texM(P.plaster(8), 1, 1, '#e8e0f0'),
  pillow: texM(P.plaster(8), 1, 1, '#f4f0fa'),
  blanket: texM(P.plaster(8), 1, 1, '#9a8ad0'),
  blanketFold: texM(P.plaster(8), 1, 1, '#9a8ad0'),
  nightWall: texM(P.plaster(8), 1, 1, '#3a3a5e'),
  nightFloor: texM(P.plaster(8), 1, 1, '#4a3a4a'),
  rug: texM(P.plaster(8), 1, 1, '#8a4a6a'),
  moonDisc: toon({ color: '#fff2c8' }),
  starMat: toon({ color: '#fffbe0' }),
  windowDark: toon({ color: '#1e2a4a' }),
  clockGold: toon({ color: '#d9a845' }),
  clockFace: toon({ color: '#f7f1de' }),
  clockHand: toon({ color: '#241726' }),
  journalCover: toon({ color: '#a32e2e' }),
  journalPage: toon({ color: '#f7f1de' }),
  labWall: texM(P.plaster(8), 1, 1, '#b8cfe8'),
  labFloor: texM(P.plaster(8), 1, 1, '#aebfd0'),
  benchTop: toon({ color: '#ece2cf' }),
  benchWood: toon({ color: '#5a6a7a' }),
  boardFrame: toon({ color: '#5a6270' }),
  boardWhite: toon({ color: '#f7f1de' }),
  beaker: toon({ color: '#9fd4c0' }),
  beaker2: toon({ color: '#e8a0c0' }),
  brainPink: toon({ color: '#e88aa0' }),
  brainDark: toon({ color: '#a34a62' }),
  brainStem: toon({ color: '#d8c9c0' }),
  brainGlow: new THREE.MeshToonMaterial({ gradientMap: grad, color: '#ffe98a', transparent: true, opacity: 0.25 }),
  standMetal: toon({ color: '#5c5a57' }),
  monsterMat: toon({ color: '#3a2a5a' }),
  monsterEye: toon({ color: '#ff5040' }),
  dreamCloud: texM(P.plaster(8), 1, 1, '#ffe8d0'),
  fileWhite: toon({ color: '#f7f1de' }),
  goldGround: texM(P.plaster(8), 2, 2, '#d8a878'),
};

// ---------- bedroom (0,0,0) — moonlit ----------
// local coords: sleeper (0,0,0.2) behind the blanket mound, nightstand (-2.4,0,-1.2),
// window + moon (2.8,2.4,-4.5), dresser (3.6,0,-3.5), rug (0,0,2.6).
const bedroom = new THREE.Group(); bedroom.position.set(0, 0, 0); world.add(bedroom);
const bedFloor = add(new THREE.PlaneGeometry(16, 12), M2.nightFloor, 0, 0.02, 0, bedroom, { cast: false }); bedFloor.rotation.x = -Math.PI / 2;
add(tbox(16, 5, 0.4, 2), M2.nightWall, 0, 2.5, -6, bedroom);
add(tbox(0.4, 5, 12, 2), M2.nightWall, -8, 2.5, 0, bedroom);
add(tbox(0.4, 5, 12, 2), M2.nightWall, 8, 2.5, 0, bedroom);
// window with the moon outside
add(tbox(2.6, 2.0, 0.1, 1), M2.bedWood, 2.8, 2.4, -4.75, bedroom);
add(tbox(2.2, 1.6, 0.12, 1), M2.windowDark, 2.8, 2.4, -4.72, bedroom);
add(tbox(0.08, 1.6, 0.14, 1), M2.bedWood, 2.8, 2.4, -4.7, bedroom);
add(tbox(2.2, 0.08, 0.14, 1), M2.bedWood, 2.8, 2.4, -4.7, bedroom);
add(new THREE.CircleGeometry(0.55, 24), M2.moonDisc, 3.3, 2.7, -4.68, bedroom, { cast: false });
for (const [sx, sy] of [[2.2, 2.9], [3.1, 2.2], [2.5, 1.9], [3.6, 2.8]]) {
  add(new THREE.SphereGeometry(0.04, 6, 4), M2.starMat, sx, sy, -4.68, bedroom, { cast: false });
}
// the bed: frame, mattress, pillow, blanket mound (the sleeper card stands behind it at z 0.2)
const bed = new THREE.Group(); bed.position.set(0, 0, 0.2); bedroom.add(bed);
add(tbox(2.0, 0.25, 3.2, 1), M2.bedFrame, 0, 0.15, 0, bed);
add(tbox(1.9, 0.22, 3.0, 1), M2.mattress, 0, 0.38, 0, bed);
add(tbox(1.7, 0.14, 0.7, 1), M2.pillow, 0, 0.55, -1.15, bed);
const blanket = add(new THREE.SphereGeometry(0.95, 12, 8), M2.blanket, 0, 0.45, 0.7, bed, { cast: false }); blanket.scale.set(0.9, 0.35, 1.3);
add(tbox(2.0, 1.2, 0.1, 1), M2.bedWood, 0, 0.9, -1.55, bed); // headboard
// nightstand with the 3D alarm clock + dream journal
const nightstand = new THREE.Group(); nightstand.position.set(-2.4, 0, -1.2); bedroom.add(nightstand);
add(tbox(0.9, 0.08, 0.7, 1), M2.bedWood, 0, 0.72, 0, nightstand);
for (const sx of [-0.4, 0.4]) for (const sz of [-0.3, 0.3]) add(tbox(0.07, 0.72, 0.07, 1), M2.bedWood, sx, 0.36, sz, nightstand);
const alarmClock = new THREE.Group(); alarmClock.position.set(-0.1, 1.04, 0); nightstand.add(alarmClock);
const acBody = add(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 20), M2.clockGold, 0, 0, 0, alarmClock); acBody.rotation.x = Math.PI / 2;
add(new THREE.CircleGeometry(0.24, 20), M2.clockFace, 0, 0, 0.065, alarmClock, { cast: false });
for (const s of [-1, 1]) { const bell = add(new THREE.SphereGeometry(0.09, 8, 6), M2.clockGold, s * 0.2, 0.3, 0, alarmClock, { cast: false }); bell.scale.y = 0.7; }
for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6), M2.standMetal, s * 0.16, -0.3, 0, alarmClock, { cast: false });
const acHour = add(handGeo(0.045, 0.13), M2.clockHand, 0, 0, 0.075, alarmClock, { cast: false }); acHour.rotation.z = -0.9;
const acMin = add(handGeo(0.03, 0.19), M2.clockHand, 0, 0, 0.075, alarmClock, { cast: false }); acMin.rotation.z = 0.5;
// dream journal: red cover, blank pages
add(tbox(0.5, 0.05, 0.65, 1), M2.journalCover, 0.32, 0.79, 0.1, nightstand);
add(tbox(0.46, 0.02, 0.6, 1), M2.journalPage, 0.32, 0.82, 0.1, nightstand);
// rug + dresser
const rug = add(new THREE.PlaneGeometry(3.2, 2.2), M2.rug, 0, 0.03, 2.6, bedroom, { cast: false }); rug.rotation.x = -Math.PI / 2;
const dresser = new THREE.Group(); dresser.position.set(3.6, 0, -3.5); bedroom.add(dresser);
add(tbox(1.6, 1.1, 0.6, 1), M2.bedWood, 0, 0.55, 0, dresser);
add(tbox(1.4, 0.08, 0.5, 1), M2.blanketFold, 0, 1.14, 0, dresser);

// ---------- lab (-45,0,0) — bright sleep-lab ----------
// local coords: scientist (0,0,0.5), hero brain bench (0,0,-2.0), easel (0,1.9,-2.6), beakers (-3.2,0,-4).
const lab = new THREE.Group(); lab.position.set(-45, 0, 0); world.add(lab);
const labFloor = add(new THREE.PlaneGeometry(16, 12), M2.labFloor, 0, 0.02, 0, lab, { cast: false }); labFloor.rotation.x = -Math.PI / 2;
add(tbox(16, 5, 0.4, 2), M2.labWall, 0, 2.5, -6, lab);
add(tbox(0.4, 5, 12, 2), M2.labWall, -8, 2.5, 0, lab);
add(tbox(0.4, 5, 12, 2), M2.labWall, 8, 2.5, 0, lab);
const easel = new THREE.Group(); easel.position.set(0, 0, -2.6); lab.add(easel);
add(tbox(3.0, 2.0, 0.08, 1), M2.boardWhite, 0, 1.9, 0, easel);
for (const sx of [-1.3, 1.3]) add(tbox(0.08, 1.0, 0.08, 1), M2.benchWood, sx, 0.5, 0, easel);
// HERO PROP: the brain on a stand (bench top y 0.95, brain centre y 1.35)
const bench = new THREE.Group(); bench.position.set(0, 0, -2.0); lab.add(bench);
add(tbox(1.6, 0.1, 0.9, 1), M2.benchTop, 0, 0.9, 0, bench);
for (const sx of [-0.7, 0.7]) for (const sz of [-0.35, 0.35]) add(tbox(0.09, 0.9, 0.09, 1), M2.benchWood, sx, 0.45, sz, bench);
add(new THREE.CylinderGeometry(0.04, 0.06, 0.4, 8), M2.standMetal, 0, 1.1, 0, bench, { cast: false });
const brain = new THREE.Group(); brain.position.set(0, 1.30, 0); bench.add(brain);
const brainL = add(new THREE.SphereGeometry(0.22, 14, 10), M2.brainPink, -0.1, 0, 0, brain, { cast: false }); brainL.scale.set(1.15, 0.85, 0.9);
const brainR = add(new THREE.SphereGeometry(0.22, 14, 10), M2.brainPink, 0.12, 0.02, 0, brain, { cast: false }); brainR.scale.set(1.1, 0.85, 0.9);
for (const [fx, fy, fr] of [[-0.12, 0.14, 0.5], [0.1, 0.16, 0.4], [0, 0.18, 0.35]]) {
  const fold = add(new THREE.TorusGeometry(0.09, 0.02, 6, 12, Math.PI), M2.brainDark, fx, fy, 0.12, brain, { cast: false });
  fold.rotation.x = -0.4; fold.rotation.z = fr;
}
add(new THREE.CylinderGeometry(0.05, 0.07, 0.22, 8), M2.brainStem, 0.02, -0.24, 0, brain, { cast: false });
// beakers on a side table
const labSide = new THREE.Group(); labSide.position.set(-3.2, 0, -4); lab.add(labSide);
add(tbox(1.2, 0.08, 0.8, 1), M2.benchTop, 0, 0.78, 0, labSide);
for (const sx of [-0.5, 0.5]) for (const sz of [-0.3, 0.3]) add(tbox(0.08, 0.78, 0.08, 1), M2.benchWood, sx, 0.39, sz, labSide);
add(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 10), M2.beaker, -0.3, 1.02, 0, labSide, { cast: false });
add(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 10), M2.beaker2, 0.3, 1.02, 0, labSide, { cast: false });
add(tbox(0.9, 1.2, 0.06, 1), M2.beaker, -5.5, 2.6, -5.75, lab);
add(tbox(0.9, 1.2, 0.06, 1), M2.beaker2, 5.5, 2.6, -5.75, lab);

// ---------- dreamscape (45,0,0) — golden dream sky ----------
// local coords: watcher floats (0,1.2,0.5), floating clock (0,2.2,-3.0), moon (-3,4.5,-8),
// shadow monster (2,1.0,-2.5), file cards drifting.
const dream = new THREE.Group(); dream.position.set(45, 0, 0); world.add(dream);
const dreamGround = add(new THREE.PlaneGeometry(40, 30), M2.goldGround, 0, 0.02, 0, dream, { cast: false }); dreamGround.rotation.x = -Math.PI / 2;
add(new THREE.CircleGeometry(1.6, 28), M2.moonDisc, -3, 4.5, -8, dream, { cast: false });
{
  const sr = P.rng(31);
  for (let i = 0; i < 22; i++) {
    add(new THREE.SphereGeometry(0.08 + sr() * 0.07, 6, 4), M2.starMat, -6 + sr() * 12, 2.5 + sr() * 4, -6 - sr() * 4, dream, { cast: false });
  }
}
// floating clock (hero prop of the dreamscape): face + hands + bells, floats and bobs
const dreamClock = new THREE.Group(); dreamClock.position.set(0, 2.2, -3.0); dream.add(dreamClock);
const dcBody = add(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 24), M2.clockGold, 0, 0, 0, dreamClock); dcBody.rotation.x = Math.PI / 2;
add(new THREE.CircleGeometry(0.48, 24), M2.clockFace, 0, 0, 0.09, dreamClock, { cast: false });
for (const s of [-1, 1]) { const bell = add(new THREE.SphereGeometry(0.16, 8, 6), M2.clockGold, s * 0.4, 0.6, 0, dreamClock, { cast: false }); bell.scale.y = 0.7; }
const dcHour = add(handGeo(0.05, 0.26), M2.clockHand, 0, 0, 0.1, dreamClock, { cast: false });
const dcMin = add(handGeo(0.04, 0.36), M2.clockHand, 0, 0, 0.1, dreamClock, { cast: false });
// shadow monster: a dark looming blob with glowing eyes, shrinks in the "without the alarm" shot
const monster = new THREE.Group(); monster.position.set(2, 1.0, -2.5); dream.add(monster);
const mBody = add(new THREE.SphereGeometry(0.7, 14, 10), M2.monsterMat, 0, 0, 0, monster, { cast: false }); mBody.scale.set(1, 1.25, 0.7);
for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.14, 8, 6), M2.monsterEye, s * 0.24, 0.28, 0.5, monster, { cast: false });
const mMouth = add(tbox(0.42, 0.06, 0.04, 1), M2.clockFace, 0, -0.18, 0.52, monster, { cast: false }); mMouth.rotation.z = 0.08;
// floating file cards
const dreamFiles = new THREE.Group(); dream.add(dreamFiles);
for (const [fx, fy, fz, ry] of [[-2, 2.0, -2, 0.4], [2.5, 2.6, -4, -0.5], [1.5, 3.2, -1, 0.2], [-3, 3.0, -3, 0.9]]) {
  const fc = add(tbox(0.5, 0.65, 0.03, 1), M2.fileWhite, fx, fy, fz, dreamFiles, { cast: false }); fc.rotation.y = ry; fc.rotation.z = 0.1;
}
// floating islands (textured) so the dreamscape floor is not one flat colour
for (const [ix, iy, iz, s] of [[-4.5, 0.8, -5, 1.2], [5, 1.1, -6, 1.0], [-5.5, 0.6, 2, 0.9]]) {
  const isl = new THREE.Group(); isl.position.set(ix, iy, iz); dream.add(isl);
  add(tbox(1.6, 0.5, 1.2, 1), M2.dreamCloud, 0, 0, 0, isl, { cast: false });
  add(tbox(1.7, 0.12, 1.3, 1), M2.blanketFold, 0, 0.3, 0, isl, { cast: false });
  isl.scale.setScalar(s);
}
// soft golden clouds on the ground of the dreamscape
for (const [cx, cz, s] of [[-4, 3, 1.4], [4, 4, 1.2], [-5, -1, 1.0], [5, -4, 1.3]]) {
  const cl = add(new THREE.SphereGeometry(1.1, 10, 8), M2.dreamCloud, cx, 0.5, cz, dream, { cast: false }); cl.scale.set(s, 0.5, s * 0.8);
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
  // brain glow halo pulses in the brain CU shots; the shadow monster shrinks;
  // the dream clock bobs and its minute hand spins fast; file cards drift.
  const W_ = worldAt(f);
  const mg = W_.monsterK; monster.scale.setScalar(mg);
  monster.position.y = 1.0 - (1 - mg) * 0.3;
  dreamClock.position.y = 2.2 + 0.08 * Math.sin(f * 0.05);
  dreamClock.rotation.z = 0.05 * Math.sin(f * 0.03);
  dcMin.rotation.z = -f * 0.02;
  dcHour.rotation.z = -0.9 - f * 0.001;
  dreamFiles.children.forEach((fc, i) => {
    if (fc.userData.y0 === undefined) fc.userData.y0 = fc.position.y;
    fc.position.y = fc.userData.y0 + 0.12 * Math.sin(f * 0.04 + i * 1.3);
    fc.rotation.z = 0.1 + 0.05 * Math.sin(f * 0.03 + i);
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



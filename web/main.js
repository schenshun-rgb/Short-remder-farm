import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';
import * as _STORY from './story.js';
import { styleFor } from './styles.js';
import { buildRoom, layoutHome, makePropLoader, setupRoomLight } from './sets3d.js';

// HIGGSFIELD TRIAL 2026-12-01: per-video look preset from story.js
// (`export const STYLE = '<name>'`). Old story.js files without STYLE
// default to 'ricksclips' (identity) — the namespace import keeps this safe:
// a missing export reads as undefined instead of failing the module link.
const STYLE = _STORY.STYLE || 'ricksclips';
let cardOl = 12; // character Pen outline width for this video's style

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
  trunk: texM(P.texFlat('#8a6a42', 29), 1, 1), cypress: texM(P.grass(26), 2, 2), pine: texM(P.grass(27), 2, 2), bush: texM(P.grass(28), 2, 2),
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
// #26 goosebumps: HOME3D (0,0,0) 3D home | CLEARING (90,0,0) painted prehistoric
// clearing | LAB (-90,0,0) painted McGill PET lab | MUSIC (45,0,0) painted
// listening room. Hero props are 3D geometry in the world, never flat cards.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// applyLight() reads waterU every frame even with no water set — keep the uniforms.
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const labelTex = (draw, w = 256, h = 256) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const textTex = (txt, fg = '#2b2b33', bg = '#f7f1de', px = 90, w = 256, h = 256) => labelTex((g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.font = `900 ${px}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, w / 2, h / 2 + px * 0.06);
}, w, h);
const cypress = (parent, x, z, h = 7, y = 0) => {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), M.trunk, 0, 0.5, 0, g);
  const c = add(new THREE.SphereGeometry(1, 10, 10), M.cypress, 0, 0.9 + h / 2, 0, g); c.scale.set(0.95, h / 2, 0.95);
  return g;
};
const pine = (parent, x, z, h = 6, y = 0) => {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const t = add(new THREE.CylinderGeometry(0.2, 0.3, h, 6), M.trunk, 0, h / 2, 0, g); t.rotation.z = 0.08;
  const c = add(new THREE.SphereGeometry(1, 12, 8), M.pine, 0.3, h + 0.3, 0, g); c.scale.set(3.2, 1.1, 3.2);
  return g;
};

// ---------- HOME3D (0,0,0): 3D home set (furniture loads async in the init block) ----------
const home3dR = buildRoom(scene, 'home', { x: 0, z: 0, fy: 0 });
// Forearm hero prop: a 3D forearm lying on the low table, bumps rise via bumpK.
// Local frame: +x = elbow -> fingertips, y = 0 at the forearm axis, table
// surface at y = -0.085. Palm down, fingers slightly curled, thumb toward +z,
// upper arm bending away from the elbow so the arm reads as an arm, not a tube.
// Skin is a mid-tone under the B&W newspaper-strip style (sat 0) so it reads
// against the white couch and the dark table; bumps are darker, hairs near-black.
// Skin texture: subtle mottling so it is not flat white.
const skinTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
  const r = P.rng(7);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(96,64,32,${0.03 + r() * 0.06})`;
    const s = 1 + r() * 1.8;
    g.fillRect(r() * 256, r() * 256, s, s);
  }
  for (let i = 0; i < 8; i++) { // faint blotches
    g.fillStyle = `rgba(120,80,44,${0.02 + r() * 0.02})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 6 + r() * 10, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
const buildForearm = (parent, x, y, z, ry = 0) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const skinM = toon({ color: '#b0825a', map: skinTex });
  const bumpM = toon({ color: '#7a4a28' });
  const hairM = toon({ color: '#241608' });
  const V = (a, b, c) => new THREE.Vector3(a, b, c);
  // tapered cylinder between two points (r0 at `from`, r1 at `to`)
  const seg = (from, to, r0, r1, mat) => {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = dir.length();
    const m = add(new THREE.CylinderGeometry(r1, r0, len, 12), mat, 0, 0, 0, g, { cast: false });
    m.position.copy(from).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return m;
  };
  // forearm: elbow (-0.45) -> wrist (0.35), thicker at the elbow
  seg(V(-0.45, 0.085, 0), V(0.35, 0.085, 0), 0.088, 0.072, skinM);
  // elbow cap + upper arm bending away (up/back, toward off-frame)
  const elbow = add(new THREE.SphereGeometry(0.09, 14, 10), skinM, -0.45, 0.085, 0, g, { cast: false });
  elbow.scale.set(1, 0.95, 1);
  seg(V(-0.47, 0.09, 0.01), V(-0.78, 0.17, 0.10), 0.088, 0.082, skinM);
  // wrist taper — runs INTO the palm so the joint reads as one piece, not two
  seg(V(0.35, 0.082, 0), V(0.55, 0.03, 0), 0.072, 0.055, skinM);
  // heel of the hand: blends the wrist into the palm
  add(new THREE.SphereGeometry(0.062, 12, 10), skinM, 0.47, 0.035, 0, g, { cast: false });
  // palm, flattened, resting on the table
  const palm = add(new THREE.SphereGeometry(0.085, 14, 10), skinM, 0.56, 0.0, 0, g, { cast: false });
  palm.scale.set(1.45, 0.72, 1.1);
  // fingers: 4 tapered segments, fanned, tips curled down to the table
  const fz = [-0.062, -0.021, 0.021, 0.062], fl = [0.10, 0.115, 0.11, 0.085];
  fz.forEach((z, i) => {
    const L = fl[i], tip = V(0.67 + L * 0.96, -0.02 - L * 0.22, z * 1.3);
    seg(V(0.67, -0.02, z), tip, 0.021, 0.019, skinM);
    add(new THREE.SphereGeometry(0.019, 10, 8), skinM, tip.x, tip.y, tip.z, g, { cast: false });
  });
  // thumb: angled out toward +z, tip on the table
  const thTip = V(0.56, -0.06, 0.19);
  seg(V(0.50, -0.03, 0.085), thTip, 0.023, 0.02, skinM);
  add(new THREE.SphereGeometry(0.02, 10, 8), skinM, thTip.x, thTip.y, thTip.z, g, { cast: false });
  // bumps: 3 staggered rows across the forearm top + a few on the back of the hand
  const bumps = [];
  const rAt = (x) => 0.088 - (x + 0.45) / 0.8 * 0.016;
  for (let row = 0; row < 3; row++) {
    const z = (row - 1) * 0.048, off = row === 1 ? 0.047 : 0;
    for (let j = 0; j < 8; j++) {
      const x = -0.38 + j * 0.095 + off, r = rAt(x);
      const sy = 0.085 + Math.sqrt(Math.max(r * r - z * z, 0.0004));
      const b = add(new THREE.SphereGeometry(0.034, 10, 8), bumpM, x, sy - 0.012, z, g, { cast: false });
      b.scale.setScalar(0.01); bumps.push(b);
    }
  }
  for (const [x, z] of [[0.48, -0.04], [0.52, 0.03], [0.58, -0.02], [0.60, 0.05], [0.64, 0.0]]) {
    const b = add(new THREE.SphereGeometry(0.024, 10, 8), bumpM, x, 0.045, z, g, { cast: false });
    b.scale.setScalar(0.01); bumps.push(b);
  }
  // hair stubs: short dark bristles standing up between the bumps, grow with bumpK
  const hairs = [];
  const hGeo = new THREE.CylinderGeometry(0.004, 0.0032, 0.05, 6); hGeo.translate(0, 0.025, 0);
  for (let i = 0; i < 16; i++) {
    const x = -0.36 + (i % 8) * 0.088 + (i % 2 ? 0.03 : -0.02);
    const z = (i % 4 < 2 ? 1 : -1) * (0.02 + (i % 3) * 0.018);
    const r = rAt(x);
    const sy = 0.085 + Math.sqrt(Math.max(r * r - z * z, 0.0004));
    const h = add(hGeo, hairM, x, sy - 0.004, z, g, { cast: false });
    h.rotation.x = ((i % 3) - 1) * 0.5; h.rotation.z = (i % 2 ? 0.42 : -0.38);
    h.scale.set(1, 0.01, 1); hairs.push(h);
  }
  return { group: g, bumps, hairs };
};
const forearmHome = buildForearm(home3dR.group, -1.2, 0.48, -2.4, 0.15);
// Skin cross-section model on a pedestal: slab + hair + arrector muscle + nerve.
// Hair pivots flat -> upright (hairK); muscle contracts (muscleK); nerve held (nerveK);
// stem cells glow + new hair sprouts (stemK).
const buildSkinModel = (parent, x, z) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.16, 0.2, 0.95, 12), toon({ color: '#b8a894' }), 0, 0.475, 0, g);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), toon({ color: '#b8a894' }), 0, 0.98, 0, g);
  const slab = add(tbox(0.85, 1.05, 0.12, 1), toon({ color: '#e8a88a' }), 0, 1.5, 0, g);
  // dermis shading: a darker band across the slab (canvas texture would be nicer; keep geometry)
  add(tbox(0.85, 0.3, 0.13, 1), toon({ color: '#c98a72' }), 0, 1.15, 0, g, { cast: false });
  const hairPivot = new THREE.Group(); hairPivot.position.set(0, 1.98, 0.08); g.add(hairPivot);
  const hairGeo = new THREE.CylinderGeometry(0.018, 0.014, 0.55, 8); hairGeo.translate(0, 0.275, 0);
  const hair = add(hairGeo, toon({ color: '#2b1a10' }), 0, 0, 0, hairPivot, { cast: false });
  hairPivot.rotation.x = 1.25; // flat at rest
  const muscleGeo = new THREE.CylinderGeometry(0.03, 0.035, 0.42, 8);
  const muscle = add(muscleGeo, toon({ color: '#c86a5a' }), -0.14, 1.72, 0.04, g, { cast: false });
  muscle.rotation.z = 0.65;
  const nerveGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.7, 8);
  const nerve = add(nerveGeo, toon({ color: '#e8c832' }), 0.14, 1.62, -0.03, g, { cast: false });
  const stemDots = [];
  for (let i = 0; i < 5; i++) {
    const d = add(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshBasicMaterial({ color: '#7ad07a' }), -0.18 + i * 0.09, 1.32, 0.08, g, { cast: false });
    d.scale.setScalar(0.01); stemDots.push(d);
  }
  const sproutGeo = new THREE.CylinderGeometry(0.012, 0.01, 0.25, 8); sproutGeo.translate(0, 0.125, 0);
  const sproutPivot = new THREE.Group(); sproutPivot.position.set(0.25, 1.98, 0.08); g.add(sproutPivot);
  const sprout = add(sproutGeo, toon({ color: '#2b1a10' }), 0, 0, 0, sproutPivot, { cast: false });
  sproutPivot.rotation.x = 0.15; sproutPivot.scale.setScalar(0.01);
  return { group: g, slab, hairPivot, muscle, nerve, stemDots, sproutPivot };
};
const skinHome = buildSkinModel(home3dR.group, 0.6, -2.0);
// Wall-mounted alarm bell (home back wall) — pulses in the 'alarm' shot.
const alarmBell = new THREE.Group(); alarmBell.position.set(-1.4, 2.4, -5.8); home3dR.group.add(alarmBell); alarmBell.visible = false;
{
  add(tbox(0.3, 0.3, 0.06, 1), toon({ color: '#2a2a2a' }), 0, 0, 0, alarmBell, { cast: false });
  const dome = add(new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: '#c03028' }), 0, 0.02, 0.05, alarmBell, { cast: false });
  dome.rotation.x = Math.PI / 2;
}
// Dusty old book on the coffee table — tossed aside in the 'useless' shot.
const dustyBook = new THREE.Group(); dustyBook.position.set(-0.75, 0.52, -2.2); home3dR.group.add(dustyBook); dustyBook.visible = false;
{
  add(tbox(0.42, 0.09, 0.6, 1), toon({ color: '#6a4a2e' }), 0, 0, 0, dustyBook);
  add(tbox(0.36, 0.02, 0.54, 1), toon({ color: '#d8c9a6' }), 0, 0.05, 0, dustyBook, { cast: false });
}
// Phone on the coffee table — the comment CTA prop.
const phoneProp = new THREE.Group(); phoneProp.position.set(-1.6, 0.5, -2.2); home3dR.group.add(phoneProp); phoneProp.visible = false;
{
  add(tbox(0.16, 0.02, 0.3, 1), toon({ color: '#1a1a22' }), 0, 0, 0, phoneProp, { cast: false });
  add(new THREE.PlaneGeometry(0.13, 0.26), new THREE.MeshBasicMaterial({ color: '#7ac8e8' }), 0, 0.012, 0, phoneProp, { cast: false }).rotation.x = -Math.PI / 2;
}

// ---------- CLEARING (90,0,0): painted prehistoric clearing ----------
const clearing = new THREE.Group(); clearing.position.set(90, 0, 0); world.add(clearing);
{
  const gnd = add(new THREE.PlaneGeometry(46, 46), M.grass, 0, 0, -2, clearing, { cast: false }); gnd.rotation.x = -Math.PI / 2;
  const dirt = add(new THREE.CircleGeometry(6.5, 24), M.dirt, 0, 0.01, -2, clearing, { cast: false }); dirt.rotation.x = -Math.PI / 2;
  // log + stones + bushes
  const log = add(new THREE.CylinderGeometry(0.25, 0.28, 2.2, 10), M.trunk, 2.5, 0.25, -4, clearing); log.rotation.z = Math.PI / 2; log.rotation.y = 0.4;
  const rs = P.rng(26);
  for (let i = 0; i < 5; i++) { const sx = (i % 2 ? 1 : -1) * (4.5 + rs() * 3.5); const s = add(new THREE.SphereGeometry(0.4 + rs() * 0.5, 10, 8), M.stone, sx, 0.15, -6 + rs() * 5, clearing); s.scale.y = 0.6; }
  for (let i = 0; i < 6; i++) { const b = add(new THREE.SphereGeometry(0.7 + rs() * 0.5, 10, 8), M.bush, -8 + rs() * 16, 0.3, -7 + rs() * 8, clearing); b.scale.y = 0.7; }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.3, d = 14 + rs() * 6; const tx = Math.cos(a) * d, tz = -2 + Math.sin(a) * d; if (Math.abs(tx) < 7 && tz > -20) continue; (i % 2 ? cypress : pine)(clearing, tx, tz, 4 + rs() * 2); }
  for (let i = 0; i < 3; i++) { const h = add(new THREE.SphereGeometry(26 + rs() * 14, 20, 10), i % 2 ? M.hill : M.hillFar, -50 + i * 45, -14, -55 - rs() * 15, clearing, { cast: false }); h.scale.y = 0.3; }
  for (let i = 0; i < 2; i++) { const g2 = new THREE.Group(); g2.position.set(-70 + i * 130, -5, -90); clearing.add(g2); add(new THREE.ConeGeometry(40, 70, 7), M.mount, 0, 35, 0, g2, { cast: false }); add(new THREE.ConeGeometry(12, 20, 7), M.snow, 0, 60, 0, g2, { cast: false }); }
}
// Cat with raising fur (furK) — side profile facing the ancestor.
const cat = new THREE.Group(); cat.position.set(2.5, 0, -3.5); clearing.add(cat);
var catFur = [];
{
  const furM = toon({ color: '#c0a888' }), darkM = toon({ color: '#8a6a4a' });
  const body = add(new THREE.SphereGeometry(0.32, 14, 10), furM, 0, 0.42, 0, cat); body.scale.set(1.5, 0.85, 0.8);
  add(new THREE.SphereGeometry(0.2, 12, 10), furM, -0.52, 0.62, 0, cat);
  for (const s of [-1, 1]) { const e = add(new THREE.ConeGeometry(0.07, 0.16, 6), darkM, -0.55 + s * 0.08, 0.8, s * 0.09, cat, { cast: false }); e.rotation.z = -s * 0.2; }
  for (let i = 0; i < 3; i++) { const t = add(new THREE.CylinderGeometry(0.045, 0.05, 0.35, 8), furM, 0.5 + i * 0.1, 0.55 + i * 0.14, 0, cat, { cast: false }); t.rotation.z = -0.9 - i * 0.25; }
  for (const [x, z] of [[-0.35, -0.15], [-0.35, 0.15], [0.35, -0.15], [0.35, 0.15]]) add(new THREE.CylinderGeometry(0.05, 0.06, 0.3, 8), darkM, x, 0.15, z, cat, { cast: false });
  for (let i = 0; i < 7; i++) {
    const sp = add(new THREE.ConeGeometry(0.05, 0.2, 6), darkM, -0.4 + i * 0.13, 0.68, 0, cat, { cast: false });
    sp.scale.setScalar(0.25); catFur.push(sp);
  }
}
// Predator wolf at the treeline, facing the ancestor (+z).
const wolf = new THREE.Group(); wolf.position.set(0.5, 0, -6.0); clearing.add(wolf);
{
  const wM = toon({ color: '#8a8a92' });
  const body = add(new THREE.SphereGeometry(0.45, 14, 10), wM, 0, 0.62, 0, wolf); body.scale.set(1.7, 0.9, 0.85);
  add(new THREE.SphereGeometry(0.28, 12, 10), wM, 0, 0.85, 0.85, wolf);
  add(tbox(0.22, 0.16, 0.3, 1), wM, 0, 0.78, 1.1, wolf, { cast: false });
  for (const s of [-1, 1]) { const e = add(new THREE.ConeGeometry(0.09, 0.2, 6), wM, s * 0.14, 1.08, 0.8, wolf, { cast: false }); }
  for (const [x, z] of [[-0.5, -0.25], [-0.5, 0.25], [0.5, -0.25], [0.5, 0.25]]) add(new THREE.CylinderGeometry(0.07, 0.08, 0.42, 8), wM, x, 0.21, z, wolf, { cast: false });
  const tail = add(new THREE.CylinderGeometry(0.07, 0.04, 0.6, 8), wM, 0, 0.55, -0.85, wolf, { cast: false }); tail.rotation.x = 0.9;
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: '#ff4030' }), s * 0.09, 0.9, 1.1, wolf, { cast: false });
}

// ---------- LAB (-90,0,0): painted McGill PET lab (local coords: world x = local x - 90) ----------
const lab = new THREE.Group(); lab.position.set(-90, 0, 0); world.add(lab);
{
  const fl = add(new THREE.PlaneGeometry(18, 16), texM(P.plaster(18, 28), 4, 4), 0, 0, -1, lab, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(tbox(18, 5.5, 0.3, 2), texM(P.plaster(8), 4, 1), 0, 2.75, -6, lab, { cast: false });
  add(tbox(0.3, 5.5, 16, 2), texM(P.plaster(8), 4, 1), -9, 2.75, -1, lab, { cast: false });
  add(tbox(0.3, 5.5, 16, 2), texM(P.plaster(8), 4, 1), 9, 2.75, -1, lab, { cast: false });
  // benches with bottles along the left wall
  add(tbox(1.0, 0.9, 6, 1), toon({ color: '#8a8078' }), -8.2, 0.45, -2, lab);
  const bottleCols = ['#3a8a5a', '#3a6a9a', '#c08020', '#a03030'];
  for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.07, 0.07, 0.3 + (i % 3) * 0.1, 8), toon({ color: bottleCols[i % 4] }), -8.2, 1.05, -4.2 + i * 0.85, lab, { cast: false });
  // whiteboard + wall clock on the back wall
  add(tbox(2.4, 1.4, 0.05, 1), toon({ color: '#f4f6fa' }), 5, 2.2, -5.82, lab, { cast: false });
  const clock = add(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 20), toon({ color: '#f0ede6' }), 4, 3.2, -5.82, lab, { cast: false }); clock.rotation.x = Math.PI / 2;
  add(tbox(0.05, 0.3, 0.05, 1), toon({ color: '#222222' }), 4, 3.3, -5.76, lab, { cast: false });
  // 10 mini scanner beds on the back wall — the 77% proof (scanK lights them gold)
  var scanPanels = [];
  for (let i = 0; i < 10; i++) {
    const px = -1.98 + i * 0.44;
    add(tbox(0.4, 0.4, 0.06, 1), toon({ color: '#d8dce2' }), px, 2.9, -5.82, lab, { cast: false });
    add(new THREE.CircleGeometry(0.09, 12), toon({ color: '#f7f1de' }), px, 2.97, -5.76, lab, { cast: false });
    const lit = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ color: '#2b2b33' }));
    lit.position.set(px, 2.9, -5.77); lit.visible = false; lab.add(lit);
    scanPanels.push(lit);
  }
  // range line across the crowd (rangeK grows it 55 -> 86)
  var rangeLine = add(tbox(1, 0.06, 0.06, 1), toon({ color: '#f2c230' }), 0, 2.6, -0.2, lab, { cast: false });
  rangeLine.scale.x = 0.01; rangeLine.visible = false;
}
// PET scanner: donut + base + sliding bed (slideK) with the volunteer lying on it.
const scannerBed = new THREE.Group(); scannerBed.position.set(0, 0, -1.0); lab.add(scannerBed);
{
  add(new THREE.TorusGeometry(0.95, 0.28, 12, 32), toon({ color: '#f0ede6' }), 0, 1.15, -3.5, lab);
  add(tbox(2.0, 0.5, 1.2, 1), toon({ color: '#c8ccd2' }), 0, 0.25, -3.5, lab);
  add(tbox(0.8, 0.18, 2.4, 1), toon({ color: '#8a9098' }), 0, 0.8, 0, scannerBed);
  const bodyM = toon({ color: '#8a9ab0' });
  const vb = add(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 10), bodyM, 0, 1.0, 0.1, scannerBed, { cast: false }); vb.rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(0.14, 12, 10), toon({ color: '#f5c9a0' }), 0, 1.02, -0.65, scannerBed, { cast: false });
  // control panel
  add(tbox(0.9, 1.1, 0.5, 1), toon({ color: '#5a6a7a' }), 2.2, 0.55, -4.5, lab);
  add(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshBasicMaterial({ color: '#7ac8e8' }), 2.2, 1.0, -4.24, lab, { cast: false });
}
// Brain model on a pedestal — reward nodes light gold (rewardK).
const brainModel = new THREE.Group(); brainModel.position.set(2, 0, -2.5); lab.add(brainModel);
var brainNodes = [];
{
  add(new THREE.CylinderGeometry(0.16, 0.2, 1.0, 12), toon({ color: '#b8a894' }), 0, 0.5, 0, brainModel);
  const brain = add(new THREE.SphereGeometry(0.32, 16, 12), toon({ color: '#d98a9a' }), 0, 1.32, 0, brainModel);
  brain.scale.set(1, 0.85, 1.1);
  for (const [nx, ny, nz] of [[0.2, 0.15, 0.15], [-0.18, 0.2, 0.1], [0.1, -0.1, 0.25], [-0.1, 0.05, -0.28]]) {
    const n = add(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#f2c230' }), nx, 1.32 + ny, nz, brainModel, { cast: false });
    n.scale.setScalar(0.01); brainNodes.push(n);
  }
}
// Food props on a side table (the "same circuit as food" beat).
{
  add(tbox(1.2, 0.08, 0.8, 1), toon({ color: '#6a4a2e' }), 3.2, 0.78, -3.2, lab);
  for (const [x, z] of [[2.7, -3.4], [3.7, -3.4], [2.7, -3.0], [3.7, -3.0]]) add(tbox(0.08, 0.78, 0.08, 1), toon({ color: '#6a4a2e' }), x, 0.39, z, lab);
  add(new THREE.SphereGeometry(0.12, 12, 10), toon({ color: '#c03028' }), 3.0, 0.94, -3.2, lab, { cast: false });
  add(tbox(0.3, 0.12, 0.18, 1), toon({ color: '#d9a441' }), 3.45, 0.88, -3.2, lab, { cast: false });
}
// Lab desk with the two journals (diegetic text — papers lying flat, literally flat in-world).
{
  add(tbox(1.6, 0.08, 0.9, 1), toon({ color: '#6a4a2e' }), -2.5, 0.78, -1.5, lab);
  for (const [x, z] of [[-3.2, -1.85], [-1.8, -1.85], [-3.2, -1.15], [-1.8, -1.15]]) add(tbox(0.08, 0.78, 0.08, 1), toon({ color: '#6a4a2e' }), x, 0.39, z, lab);
  const journalTex = (title, sub, year, bg) => labelTex((g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f7f1de'; g.font = '900 26px Arial'; g.textAlign = 'center';
    g.fillText(title, w / 2, 52);
    g.font = '900 20px Arial'; g.fillText(sub, w / 2, 88);
    g.font = '900 44px Arial'; g.fillText(year, w / 2, h - 40);
    g.strokeStyle = '#f7f1de'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
  }, 256, 320);
  const mkJournal = (tex, x) => {
    add(tbox(0.45, 0.04, 0.62, 1), toon({ color: '#f7f1de' }), x, 0.84, -1.5, lab, { cast: false });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.58), new THREE.MeshStandardMaterial({ map: tex }));
    face.rotation.x = -Math.PI / 2; face.position.set(x, 0.865, -1.5); lab.add(face);
  };
  mkJournal(journalTex('BLOOD & ZATORRE', 'PNAS · MUSIC & CHILLS', '2001', '#1a3a5a'), -2.8);
  mkJournal(journalTex('CELL', 'THE SECOND JOB', '2020', '#a32e2e'), -2.2);
}
// Second skin model in the lab (nerve / stem-cells shots) + the glowing nerve wire
// from the brain model to the skin model (the "wiring never changed" beat).
const skinLab = buildSkinModel(lab, 3.5, -2.0);
const nerveWire = (() => {
  const pts = [new THREE.Vector3(2, 1.32, -2.5), new THREE.Vector3(2.6, 1.8, -2.2), new THREE.Vector3(3.5, 1.6, -2.0)];
  const curve = new THREE.CatmullRomCurve3(pts);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.03, 8), new THREE.MeshBasicMaterial({ color: '#f2c230' }));
  m.visible = false; lab.add(m); return m;
})();

// ---------- MUSIC (45,0,0): painted evening listening room (local coords: world x = local x + 45) ----------
const music = new THREE.Group(); music.position.set(45, 0, 0); world.add(music);
var vinylDisc;
{
  const fl = add(new THREE.PlaneGeometry(14, 12), texM(P.planks(1), 4, 4), 0, 0, -1, music, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(tbox(14, 4.2, 0.3, 2), texM(P.plaster(8), 4, 1), 0, 2.1, -6, music, { cast: false });
  add(tbox(0.3, 4.2, 12, 2), texM(P.plaster(8), 4, 1), -7, 2.1, -1, music, { cast: false });
  add(tbox(0.3, 4.2, 12, 2), texM(P.plaster(8), 4, 1), 7, 2.1, -1, music, { cast: false });
  const rug = add(new THREE.PlaneGeometry(3.2, 2.2), toon({ color: '#c89888' }), 0, 0.02, -1, music, { cast: false }); rug.rotation.x = -Math.PI / 2;
  // turntable table + platter + vinyl + tonearm + headphones
  // FIX R1: table wood + platter lightened — the old dark wood rendered near-black
  // in the B&W style and the black vinyl vanished against it.
  add(tbox(1.7, 0.09, 1.0, 1), toon({ color: '#a8845a' }), 0, 0.78, -2, music);
  for (const [x, z] of [[-0.75, -2.4], [0.75, -2.4], [-0.75, -1.6], [0.75, -1.6]]) add(tbox(0.08, 0.78, 0.08, 1), toon({ color: '#a8845a' }), x, 0.39, z, music);
  add(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 24), toon({ color: '#55555e' }), 0, 0.86, -2, music, { cast: false });
  vinylDisc = add(new THREE.CylinderGeometry(0.31, 0.31, 0.015, 24), toon({ color: '#14141a' }), 0, 0.895, -2, music, { cast: false });
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16), toon({ color: '#f2c230' }), 0, 0.905, -2, music, { cast: false });
  // tonearm on the LEFT of the platter: pivot post + arm resting on the vinyl.
  // (The old right-side arm had its pivot out of the erupts close-up frame, so
  // the bar read as a floating white block. The left-side pivot is in frame.)
  add(new THREE.CylinderGeometry(0.035, 0.045, 0.09, 12), toon({ color: '#c8ccd2' }), -0.45, 0.87, -2.32, music, { cast: false });
  const arm = add(tbox(0.05, 0.03, 0.48, 1), toon({ color: '#c8ccd2' }), -0.315, 0.915, -2.12, music, { cast: false }); arm.rotation.y = 0.59;
  add(new THREE.SphereGeometry(0.02, 8, 8), toon({ color: '#2a2a2a' }), -0.18, 0.905, -1.92, music, { cast: false }); // stylus tip on the vinyl
  // headphones resting on the table's front-left corner (was overlapping the forearm)
  const hp = add(new THREE.TorusGeometry(0.11, 0.02, 8, 20), toon({ color: '#2a2a2a' }), -0.72, 0.845, -1.62, music, { cast: false }); hp.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 10), toon({ color: '#3a3a42' }), -0.72 + s * 0.11, 0.845, -1.62, music, { cast: false });
  // wall records (framed vinyls) + floor lamp + bench + plant
  for (const [x, y] of [[-1.6, 2.4], [0, 2.6], [1.6, 2.4]]) {
    const r = add(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 20), toon({ color: '#14141a' }), x, y, -5.82, music, { cast: false }); r.rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), toon({ color: '#f2c230' }), x, y, -5.8, music, { cast: false }).rotation.x = Math.PI / 2;
  }
  add(new THREE.CylinderGeometry(0.05, 0.07, 1.7, 8), toon({ color: '#2a2a2a' }), 2.5, 0.85, -3.5, music);
  add(new THREE.ConeGeometry(0.32, 0.36, 10), toon({ color: '#e8c860' }), 2.5, 1.85, -3.5, music);
  add(tbox(2.2, 0.5, 0.9, 1), toon({ color: '#b8a8c8' }), -2.5, 0.25, -3, music);
  add(tbox(2.2, 0.7, 0.25, 1), toon({ color: '#b8a8c8' }), -2.5, 0.85, -3.4, music);
  add(new THREE.CylinderGeometry(0.18, 0.22, 0.35, 10), toon({ color: '#a34a3a' }), -3.5, 0.18, -4.5, music);
  const pl = add(new THREE.SphereGeometry(0.35, 10, 8), M.bush, -3.5, 0.7, -4.5, music); pl.scale.y = 1.1;
}
const forearmMusic = buildForearm(music, 0.0, 0.91, -1.75, -0.25); // table top 0.825 + axis 0.085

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

// ---------- helmet prop (3D) ----------
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
{
  const inGeo = new THREE.SphereGeometry(0.98, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const uv = inGeo.attributes.uv, pos = inGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 - pos.getX(i) / 2.1, 0.5 - pos.getZ(i) / 2.1);
  add(inGeo, M.helmIn, 0, 0, 0, helmet);
  add(new THREE.SphereGeometry(1.0, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), M.helmOut, 0, 0, 0, helmet);
  const band = add(new THREE.TorusGeometry(1.0, 0.07, 8, 48), toon({ color: '#a88a4a' }), 0, 0.02, 0, helmet); band.rotation.x = Math.PI / 2;
  const crest = add(new THREE.CylinderGeometry(1.3, 1.3, 0.22, 32, 1, false, 0, Math.PI), toon({ color: '#8d4b3f' }), 0, 0.95, 0, helmet);
  crest.rotation.z = Math.PI / 2; crest.rotation.y = Math.PI / 2; crest.scale.set(1, 1, 0.6);
}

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
    const p = new T.Pen(g); p.ol = cardOl; // HIGGSFIELD TRIAL: style outline width (default 12)
    fn(p); this.t.needsUpdate = true;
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
  lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 },
  grain: { value: 0 }, grainT: { value: 0 }, halftone: { value: 0 }, htSize: { value: 5 }, htMono: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, contrast, grain, grainT, halftone, htSize, htMono; uniform vec3 fogCol, lift, gain, warm, cool; varying vec2 vUv;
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
    // HIGGSFIELD TRIAL 2026-12-01: film grain (animated per frame) + halftone
    // dots. Grain is added here (ink pass) so it survives the grade; it gets
    // softened in defocused areas by DOF — acceptable at these amplitudes.
    if (grain > 0.001) { float g = fract(sin(dot(vUv*res + vec2(grainT*13.7, grainT*7.1), vec2(12.9898,78.233)))*43758.5453); c += (g-.5)*grain; }
    if (halftone > 0.001) {
      float lum = dot(c, vec3(.299,.587,.114));
      vec2 cell = fract(vUv*res/htSize);
      float d = distance(cell, vec2(.5));
      float r = sqrt(max(0., 1.-lum))*.5;   // dark areas = big dots
      float ink = step(r, d);               // FIX 2026-12-01: was step(d,r) — inverted (faces rendered black with white dots). Outside the dot radius is paper (white), inside is ink (black).
      c = mix(c, vec3(ink), halftone*htMono);        // mono: full B&W dots
      c *= mix(1., ink, halftone*(1.-htMono));       // colour: dots multiply
    }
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
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  // exactly one set group visible; RoomEnvironment only on 3D shots
  const is3d = !!S.set3d;
  home3dR.group.visible = S.set === 'home3d';
  clearing.visible = S.set === 'clearing';
  lab.visible = S.set === 'lab';
  music.visible = S.set === 'music';
  scene.environment = is3d ? (window.__envTex || null) : null;
  waterU.t.value = f / 30;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // --- forearm bumps (home + music): staggered scale-in (bumps + hairs grow) ---
  const bumpSet = (fa, k) => {
    const n = fa.bumps.length;
    fa.bumps.forEach((b, i) => {
      const kk = cl(k * 1.6 - i / n * 1.4);
      b.scale.setScalar(Math.max(0.01, kk));
    });
    (fa.hairs || []).forEach((h, i) => {
      const kk = cl(k * 1.6 - i / fa.hairs.length * 1.4);
      h.scale.set(1, Math.max(0.01, kk), 1);
    });
  };
  bumpSet(forearmHome, S.bumpK);
  bumpSet(forearmMusic, S.bumpK2);
  // --- skin models: muscle contracts, hair stands, nerve held, stem cells glow ---
  const skinAnim = (sk, muscleK, hairK, nerveK, stemK) => {
    sk.muscle.scale.y = 1 - muscleK * 0.35;
    sk.muscle.rotation.z = 0.65 + muscleK * 0.35;
    sk.hairPivot.rotation.x = 1.25 - hairK * 1.17; // flat -> upright
    sk.nerve.position.x = 0.14 - nerveK * 0.08; // the muscle pulls the nerve into place
    sk.nerve.scale.y = 0.9 + nerveK * 0.1;
    sk.stemDots.forEach((d, i) => d.scale.setScalar(Math.max(0.01, cl(stemK * 1.8 - i * 0.15))));
    sk.sproutPivot.scale.setScalar(Math.max(0.01, stemK));
  };
  skinAnim(skinHome, S.muscleK, S.hairK, 0, 0);
  skinAnim(skinLab, 0, 0, S.nerveK, S.stemK);
  // --- cat fur spikes rise ---
  catFur.forEach((sp, i) => {
    const k = cl(S.furK * 1.5 - i / 14);
    sp.scale.setScalar(Math.max(0.25, 0.25 + k));
    sp.scale.y = Math.max(0.25, 0.25 + k * 1.4);
  });
  // --- vinyl spins ---
  vinylDisc.rotation.y = S.vinylK * Math.PI * 4;
  // --- scanner bed slides the volunteer into the donut ---
  scannerBed.position.z = -1.0 - S.slideK * 2.2;
  // --- brain reward nodes light gold one by one ---
  brainNodes.forEach((n, i) => {
    const k = cl(S.rewardK * 2 - i * 0.25);
    n.scale.setScalar(Math.max(0.01, k));
  });
  // --- 10-scan row: panels light gold in sequence (77% = 8 of 10) ---
  scanPanels.forEach((p, i) => {
    p.visible = S.scanK * 1.3 - i / 10 > 0;
  });
  // --- range line grows 55 -> 86 ---
  rangeLine.visible = S.id === 'range';
  if (S.id === 'range') rangeLine.scale.x = Math.max(0.01, S.rangeK * 3.6);
  // --- nerve wire: brain model -> skin model (wiring shot only) ---
  nerveWire.visible = S.id === 'wiring';
  // --- alarm bell pulses; dusty book tosses; phone waits ---
  alarmBell.visible = S.id === 'alarm';
  if (S.id === 'alarm') alarmBell.scale.setScalar(1 + S.alarmK * 0.15);
  dustyBook.visible = S.id === 'useless';
  if (S.id === 'useless') {
    dustyBook.position.x = -0.75 + S.tossK * 0.9;
    dustyBook.position.y = 0.52 - S.tossK * S.tossK * 0.5;
    dustyBook.rotation.z = -S.tossK * 0.8;
  } else {
    dustyBook.position.x = -0.75; dustyBook.position.y = 0.52; dustyBook.rotation.z = 0;
  }
  phoneProp.visible = S.id === 'comment';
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

const helmetState = (h) => {
  helmet.visible = !!h; if (!h) return;
  helmet.position.set(h.x, h.y, h.z); helmet.rotation.set(h.rx || 0, h.ry || 0, h.rz || 0); helmet.scale.setScalar(h.s || 0.17);
};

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
  const S = shotAt(f), C = camAt(f);
  // HIGGSFIELD TRIAL 2026-12-01: per-video style — light overrides merged
  // over the shot's LIGHTS entry, fx uniforms set once per frame.
  const st = styleFor(STYLE), fx = st.fx || {};
  const L = st.light ? { ...lightFor(S, f), ...st.light } : lightFor(S, f);
  applyLight(L, f);
  cardOl = fx.outline ?? 12;
  if (T.STYLE) T.STYLE.headScale = fx.headScale ?? 1;
  inkU.px.value = fx.inkPx ?? 2.5;
  inkU.grain.value = fx.grain ?? 0; inkU.grainT.value = f;
  inkU.halftone.value = fx.halftone ?? 0; inkU.htSize.value = fx.htSize ?? 5; inkU.htMono.value = fx.htMono ?? 0;
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  helmetState(W_.helmet);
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
  // LEMO 2026-12-01 (microgame pitfall): a 100% white flash reads as a
  // blank frame — cap flash-cut at 0.6 so the picture stays faintly visible.
  inkU.flash.value = window.DEBUG_E ? -1 : Math.min(0.6, C.flash || 0);
  inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
// ---------- 3D sets: async furniture + environment (awaited before ready) ----------
// CDN-first (farm has no local assets/props/); local renders fall back to ./assets/props/.
{
  const { put } = await makePropLoader('./assets/props/');
  await layoutHome(put, home3dR);
  window.__envTex = await setupRoomLight(renderer, scene, home3dR.group, { z: 0, fy: 0 });
  scene.environment = null; // worldState() toggles it per shot
}
window.ready = true;

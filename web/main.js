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
// Three sets, one world. FIELD (0,0,0) — grassy hill under a big blue sky, trees, distant hills.
// LAB (-45,0,0) — bright lab: prism bench, easel board, book table, beakers.
// SUNSET FIELD (45,0,0) — the same hill at sunset: warm ground, orange sky, low sun.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// shared ground
const ground = add(new THREE.PlaneGeometry(220, 160), M.dirt, 0, 0, 15, world, { cast: false }); ground.rotation.x = -Math.PI / 2;

// extra materials for the new sets
const M2 = {
  labWall: texM(P.plaster(8), 1, 1, '#b8cfe8'),
  labFloor: texM(P.plaster(8), 1, 1, '#aebfd0'),
  benchTop: toon({ color: '#ece2cf' }),
  benchWood: toon({ color: '#5a6a7a' }),
  boardFrame: toon({ color: '#5a6270' }),
  boardWhite: toon({ color: '#f7f1de' }),
  beaker: toon({ color: '#9fd4c0' }),
  beaker2: toon({ color: '#e8a0c0' }),
  prismGlass: new THREE.MeshToonMaterial({ gradientMap: grad, color: '#bfe8ff', transparent: true, opacity: 0.75 }),
  fieldGrass: texM(P.grass(6), 40, 40),
  fieldGrassWarm: texM(P.grass(6), 40, 40, '#e8c98a'),
  pathDirt: texM(P.dirt(7), 6, 30),
  trunk: toon({ color: '#6a4a32' }),
  leaf: toon({ color: '#7a8a3c' }),
  leaf2: toon({ color: '#5c8a3c' }),
  leafWarm: toon({ color: '#c98a3c' }),
  leafWarm2: toon({ color: '#b86a2e' }),
  paleBand: texM(P.plaster(8), 1, 1, '#eef2f6'),
  horizonBand: texM(P.mottle(P.plaster(8), 31, 0.8), 1, 1, '#f2e8d8'),
  dotBlue: toon({ color: '#3f80d4' }),
  dotViolet: toon({ color: '#a06ae8' }),
  bookRed: toon({ color: '#a32e2e' }),
  bookBlue: toon({ color: '#4f7fb8' }),
};

// ---------- field builder (day + sunset variants) ----------
// local coords: hero (0,0,0.5), pale horizon band (0,1.6,-25), trees at the sides, hills far back.
const buildField = (gx, warm) => {
  const g = new THREE.Group(); g.position.set(gx, 0, 0); world.add(g);
  const grassMat = warm ? M2.fieldGrassWarm : M2.fieldGrass;
  const leafA = warm ? M2.leafWarm : M2.leaf, leafB = warm ? M2.leafWarm2 : M2.leaf2;
  const fg = add(new THREE.PlaneGeometry(46, 34), grassMat, 0, 0.02, -2, g, { cast: false }); fg.rotation.x = -Math.PI / 2;
  // dirt path the hero stands on
  const path = add(new THREE.PlaneGeometry(2.0, 16), M2.pathDirt, 0, 0.03, 2, g, { cast: false }); path.rotation.x = -Math.PI / 2;
  // pale horizon band: a long low wall of pale sky-haze at the back (the "almost white" horizon)
  add(tbox(34, 1.4, 0.3, 2), warm ? M2.horizonBand : M2.paleBand, 0, 1.1, -28, g);
  // distant hills
  const hr = P.rng(warm ? 55 : 44);
  for (const hx of [-16, -8, 8, 16]) {
    const h = add(new THREE.SphereGeometry(9 + hr() * 5, 16, 8), warm ? M2.leafWarm2 : M.hillFar, hx, -5, -28, g, { cast: false });
    h.scale.y = 0.32;
  }
  // trees (kept clear of the hero and the camera lane |x| < 2.5 near z 0.5)
  for (const [tx, tz, s] of [[-7.5, -8, 1.2], [7.5, -10, 1.4], [-8.5, 6, 1.0], [8, 5, 1.1]]) {
    const tr = new THREE.Group(); tr.position.set(tx, 0, tz); tr.scale.setScalar(s); g.add(tr);
    add(new THREE.CylinderGeometry(0.22, 0.35, 3.0, 8), M2.trunk, 0, 1.5, 0, tr);
    const top = add(new THREE.SphereGeometry(1.9, 14, 10), leafA, 0, 3.6, 0, tr); top.scale.set(1.3, 0.9, 1.1);
    add(new THREE.SphereGeometry(1.2, 12, 8), leafB, 0.9, 3.0, 0.4, tr);
  }
  // bushes + grass tufts (off the path)
  for (const [bx, bz] of [[-5.5, -4], [5.5, -5], [4.5, 7], [-5, 8]]) {
    const b = add(new THREE.SphereGeometry(0.9, 10, 8), leafB, bx, 0.55, bz, g, { cast: false }); b.scale.y = 0.7;
  }
  const gr = P.rng(warm ? 99 : 77);
  for (let i = 0; i < 22; i++) {
    const x = -14 + gr() * 28, z = -12 + gr() * 26;
    if (Math.abs(x) < 2.8 && z > -4 && z < 8) continue;
    add(new THREE.ConeGeometry(0.22, 0.9 + gr() * 0.5, 6), leafB, x, 0.5, z, g, { cast: false });
  }
  return g;
};
const field = buildField(0, false);
const sunsetField = buildField(45, true);

// floating molecule dots over the day field (the air molecules; they bob gently)
const moleculeDots = new THREE.Group(); field.add(moleculeDots);
{
  const dr = P.rng(123);
  for (let i = 0; i < 16; i++) {
    const a = dr() * Math.PI * 2, r = 0.8 + dr() * 2.2;
    add(new THREE.SphereGeometry(0.07 + dr() * 0.05, 8, 6), dr() < 0.7 ? M2.dotBlue : M2.dotViolet, Math.cos(a) * r, 0.4 + dr() * 1.6, 0.5 + Math.sin(a) * r * 0.7, moleculeDots, { cast: false });
  }
}

// ---------- prism lab (-45,0,0) — bright lab: prism bench, easel board, book table ----------
// local coords: scientist (0,0,0.5), prism bench (0,0,-2.0), prism (0,1.15,-2.0), board (0,1.9,-2.6), book table (2.5,0,-2.5)
const lab = new THREE.Group(); lab.position.set(-45, 0, 0); world.add(lab);
const labFloor = add(new THREE.PlaneGeometry(16, 12), M2.labFloor, 0, 0.02, 0, lab, { cast: false }); labFloor.rotation.x = -Math.PI / 2;
add(tbox(16, 5, 0.4, 2), M2.labWall, 0, 2.5, -6, lab); // back wall
add(tbox(0.4, 5, 12, 2), M2.labWall, -8, 2.5, 0, lab); // left wall
add(tbox(0.4, 5, 12, 2), M2.labWall, 8, 2.5, 0, lab); // right wall
// easel board the FX charts/diagrams sit in front of (front face z -2.56; FX at -2.45)
const easel = new THREE.Group(); easel.position.set(0, 0, -2.6); lab.add(easel);
add(tbox(3.0, 2.0, 0.08, 1), M2.boardWhite, 0, 1.9, 0, easel);
for (const sx of [-1.3, 1.3]) add(tbox(0.08, 1.0, 0.08, 1), M2.benchWood, sx, 0.5, 0, easel);
// HERO PROP: the glass prism — triangular prism on the bench (bench top y 0.95, prism centre y 1.30, bottom vertex just touches the bench)
const bench = new THREE.Group(); bench.position.set(0, 0, -2.0); lab.add(bench);
add(tbox(1.6, 0.1, 0.9, 1), M2.benchTop, 0, 0.9, 0, bench);
for (const sx of [-0.7, 0.7]) for (const sz of [-0.35, 0.35]) add(tbox(0.09, 0.9, 0.09, 1), M2.benchWood, sx, 0.45, sz, bench);
const prism = add(new THREE.CylinderGeometry(0.34, 0.34, 0.55, 3), M2.prismGlass, 0, 1.30, 0, bench);
prism.rotation.x = Math.PI / 2; // axis front-back, triangular face toward the camera
// book table with a stack of books (lab dressing)
const bookTable = new THREE.Group(); bookTable.position.set(2.5, 0, -2.5); lab.add(bookTable);
add(tbox(1.4, 0.08, 0.9, 1), M2.benchTop, 0, 0.78, 0, bookTable);
for (const sx of [-0.6, 0.6]) for (const sz of [-0.35, 0.35]) add(tbox(0.08, 0.78, 0.08, 1), M2.benchWood, sx, 0.39, sz, bookTable);
add(tbox(0.6, 0.12, 0.45, 1), M2.bookBlue, 0, 0.88, 0, bookTable);
add(tbox(0.55, 0.12, 0.42, 1), M2.bookRed, 0.05, 1.0, 0, bookTable);
// beakers on a side table (lab detail props)
const labSide = new THREE.Group(); labSide.position.set(-3.2, 0, -4); lab.add(labSide);
add(tbox(1.2, 0.08, 0.8, 1), M2.benchTop, 0, 0.78, 0, labSide);
for (const sx of [-0.5, 0.5]) for (const sz of [-0.3, 0.3]) add(tbox(0.08, 0.78, 0.08, 1), M2.benchWood, sx, 0.39, sz, labSide);
add(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 10), M2.beaker, -0.3, 1.02, 0, labSide, { cast: false });
add(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 10), M2.beaker2, 0.3, 1.02, 0, labSide, { cast: false });
// wall posters (detail props)
add(tbox(0.9, 1.2, 0.06, 1), M2.beaker, -5.5, 2.6, -5.75, lab);
add(tbox(0.9, 1.2, 0.06, 1), M2.beaker2, 5.5, 2.6, -5.75, lab);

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

function worldState(S, f) {
  // molecule dots over the day field bob gently; nothing else animates in 3D
  moleculeDots.position.y = 0.06 * Math.sin(f * 0.05);
  moleculeDots.rotation.y = 0.02 * Math.sin(f * 0.02);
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



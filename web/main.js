import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';
import * as _STORY from './story.js';
import { styleFor } from './styles.js';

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
// #28 moon-illusion: HILL (0,0,0) night hill + rooftops + giant Moon |
// SKY (90,0,0) night clearing with tall trees | ARCHIVE (-90,0,0) painted
// archive room (1962 experiment). Hero prop: the Moon itself — a 3D sphere
// with a crater canvas texture, repositioned per shot by worldState.
// Never a flat card.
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
// Stars: tiny warm dots scattered high in the sky (MeshBasic — they read
// through the saturday-hero halftone).
const addStars = (parent, n, seed) => {
  const r = P.rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = 40 + r() * 90;
    add(new THREE.SphereGeometry(0.1 + r() * 0.22, 6, 6), new THREE.MeshBasicMaterial({ color: '#fff8e0' }),
      Math.cos(a) * d, 22 + r() * 80, -30 - r() * 90, parent, { cast: false });
  }
};
// Drifting fireflies/motes: slow ambient drift so night wides never freeze.
const addMotes = (parent, n, seed) => {
  const r = P.rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const mo = add(new THREE.SphereGeometry(0.04 + r() * 0.03, 6, 6), new THREE.MeshBasicMaterial({ color: '#ffe9a8' }),
      -9 + r() * 18, 0.8 + r() * 3.5, -6 + r() * 6, parent, { cast: false });
    mo.userData.bx = mo.position.x; mo.userData.by = mo.position.y; mo.userData.bz = mo.position.z;
    out.push(mo);
  }
  return out;
};

// ---------- MOON hero prop (3D sphere, crater texture) ----------
const moonTex = (() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#ece4c8'; g.fillRect(0, 0, 1024, 512);
  const r = P.rng(7);
  for (let i = 0; i < 14; i++) { // maria: big soft grey blotches
    g.fillStyle = `rgba(150,145,125,${0.18 + r() * 0.2})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 512, 40 + r() * 90, 30 + r() * 60, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 60; i++) { // craters: darker disc + light rim arc
    const x = r() * 1024, y = r() * 512, cr = 4 + r() * 22;
    g.fillStyle = 'rgba(120,115,95,0.55)';
    g.beginPath(); g.arc(x, y, cr, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(250,245,225,0.7)'; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, cr, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const moonProp = new THREE.Group(); scene.add(moonProp); moonProp.visible = false;
const moonBall = add(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ map: moonTex }), 0, 0, 0, moonProp); // FIX R1: MeshBasic — toon shading made the Moon grey; it must read bright cream

// ---------- HILL (0,0,0): night hill, rooftops, giant Moon on the horizon ----------
const hill = new THREE.Group(); hill.position.set(0, 0, 0); world.add(hill);
var hillMotes = [];
{
  const gr = add(new THREE.PlaneGeometry(90, 70), M.grass, 0, 0, -8, hill, { cast: false }); gr.rotation.x = -Math.PI / 2;
  // rolling hill bumps at the back/sides
  for (const [x, z, r_] of [[-20, -22, 14], [22, -24, 16], [0, -34, 20], [-30, -8, 10], [30, -10, 11]]) {
    const h = add(new THREE.SphereGeometry(r_, 20, 10), M.hill, x, -r_ * 0.55, z, hill, { cast: false }); h.scale.y = 0.45;
  }
  // rooftops row: 5 houses with lit windows (warm light reads at night)
  const house = (x, z, w, d, h, rot) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; hill.add(g);
    add(tbox(w, h, d, 2), M.plaster2, 0, h / 2, 0, g);
    const rf = add(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.5, 1.8, 4), M.roof, 0, h + 0.9, 0, g); rf.rotation.y = Math.PI / 4;
    rf.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
    add(box(0.9, 1.8, 0.1), M.door, 0, 0.9, d / 2 + 0.03, g, { cast: false });
    const winM = new THREE.MeshBasicMaterial({ color: '#ffd890' });
    for (const s of [-1, 1]) {
      const win = add(new THREE.PlaneGeometry(0.7, 0.8), winM, s * w * 0.28, h * 0.6, d / 2 + 0.04, g, { cast: false });
      win.rotation.y = 0;
    }
    add(tbox(0.5, 1.2, 0.5, 1), M.stone, w * 0.3, h + 1.4, -d * 0.2, g, { cast: false }); // chimney
    return g;
  };
  house(-13, -13, 5, 4.5, 3.4, 0.15); house(-6, -16, 4.5, 4, 3.8, -0.1);
  house(1, -14, 5.5, 5, 3.2, 0.05); house(8, -17, 4.5, 4, 4.0, 0.2); house(14, -13, 5, 4.5, 3.5, -0.15);
  // trees framing the hill
  cypress(hill, -9, -8, 7); pine(hill, 11, -9, 7); cypress(hill, -17, -15, 8); pine(hill, 17, -16, 6);
  cypress(hill, -4, -20, 6); pine(hill, 5, -21, 7);
  // bushes + stones (detail props)
  const rt = P.rng(44);
  for (let i = 0; i < 8; i++) { const b = add(new THREE.SphereGeometry(0.7 + rt() * 0.7, 10, 8), M.bush, -14 + rt() * 28, 0.3, -4 - rt() * 10, hill, { cast: false }); b.scale.y = 0.7; }
  for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.25 + rt() * 0.3, 8, 6), M.stone, -10 + rt() * 20, 0.15, -2 - rt() * 8, hill, { cast: false });
  // lantern post by the hero's spot (warm practical light)
  var lanternGlow;
  {
    const lp = new THREE.Group(); lp.position.set(-2.4, 0, 1.4); hill.add(lp);
    add(new THREE.CylinderGeometry(0.07, 0.09, 2.4, 8), M.wood, 0, 1.2, 0, lp);
    add(tbox(0.7, 0.07, 0.07, 1), M.wood, 0.32, 2.35, 0, lp, { cast: false });
    lanternGlow = new THREE.MeshBasicMaterial({ color: '#ffb46c' });
    add(new THREE.SphereGeometry(0.16, 10, 8), lanternGlow, 0.62, 2.2, 0, lp, { cast: false });
    add(new THREE.ConeGeometry(0.24, 0.18, 8), toon({ color: '#3a3a44' }), 0.62, 2.42, 0, lp, { cast: false });
  }
  addStars(hill, 50, 31);
  hillMotes = addMotes(hill, 10, 55);
}

// ---------- SKY (90,0,0): night clearing, tall trees, Moon high ----------
const skySet = new THREE.Group(); skySet.position.set(90, 0, 0); world.add(skySet);
var skyMotes = [];
{
  const gr = add(new THREE.PlaneGeometry(60, 50), M.grass, 0, 0, -6, skySet, { cast: false }); gr.rotation.x = -Math.PI / 2;
  // tall pines framing the clearing (the "trees tell your brain" beat)
  pine(skySet, -7, -7, 12); pine(skySet, 8, -8, 13); pine(skySet, -11, -13, 11); pine(skySet, 12, -14, 12);
  cypress(skySet, -4, -16, 9); cypress(skySet, 5, -18, 10); pine(skySet, -14, -4, 10); pine(skySet, 14, -5, 11); pine(skySet, 3.5, -6, 9); pine(skySet, 1.2, -5, 9); pine(skySet, -1.5, -7, 10); // FIX R1/R2: near-hero pines for the retina shot
  // fallen log + bushes + stones
  const log = add(new THREE.CylinderGeometry(0.35, 0.4, 3.2, 10), M.trunk, 2.5, 0.35, -2.5, skySet); log.rotation.z = Math.PI / 2; log.rotation.y = 0.3;
  const rt = P.rng(77);
  for (let i = 0; i < 6; i++) { const b = add(new THREE.SphereGeometry(0.7 + rt() * 0.6, 10, 8), M.bush, -10 + rt() * 20, 0.3, -3 - rt() * 8, skySet, { cast: false }); b.scale.y = 0.7; }
  for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.25 + rt() * 0.3, 8, 6), M.stone, -8 + rt() * 16, 0.15, -1 - rt() * 6, skySet, { cast: false });
  addStars(skySet, 40, 33);
  skyMotes = addMotes(skySet, 8, 57);
}

// ---------- ARCHIVE (-90,0,0): painted archive room (1962 experiment) ----------
const archive = new THREE.Group(); archive.position.set(-90, 0, 0); world.add(archive);
var deskLampGlow;
{
  const fl = add(new THREE.PlaneGeometry(18, 16), texM(P.planks(1), 4, 4), 0, 0, -1, archive, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const wallM = texM(P.plaster(8), 4, 1);
  add(tbox(18, 5.5, 0.3, 2), wallM, 0, 2.75, -6, archive, { cast: false });
  add(tbox(0.3, 5.5, 16, 2), wallM, -9, 2.75, -1, archive, { cast: false });
  add(tbox(0.3, 5.5, 16, 2), wallM, 9, 2.75, -1, archive, { cast: false });
  // shelves with books + archive boxes along the back wall
  const shelfM = toon({ color: '#5a4028' });
  const bookCols = ['#b8322f', '#2a5a8a', '#3a7a4a', '#c08020', '#6a4a8a', '#8a6a3a'];
  const r = P.rng(19);
  for (const sx of [-5.5, 4.5]) {
    add(tbox(5, 0.16, 0.9, 1), shelfM, sx, 0.08, -5.4, archive, { cast: false });
    for (let sh = 0; sh < 3; sh++) {
      const sy = 0.9 + sh * 1.3;
      add(tbox(5, 0.12, 0.9, 1), shelfM, sx, sy, -5.4, archive, { cast: false });
      for (let k = 0; k < 8; k++) {
        const bw = 0.32 + r() * 0.2, bh = 0.8 + r() * 0.25;
        add(tbox(bw, bh, 0.6, 1), toon({ color: bookCols[(k + sh) % bookCols.length] }), sx - 2.1 + k * 0.55, sy + 0.06 + bh / 2, -5.4, archive, { cast: false });
      }
    }
    // archive boxes on the bottom shelf
    for (let k = 0; k < 3; k++) add(tbox(1.2, 0.7, 0.8, 1), toon({ color: '#a8845a' }), sx - 1.5 + k * 1.5, 0.43, -5.4, archive, { cast: false });
  }
  // desk with the 1962 document (diegetic paper — literally flat in-world),
  // a lamp, and a stack of papers
  const desk = new THREE.Group(); desk.position.set(-2.5, 0, -1.5); archive.add(desk);
  add(tbox(1.8, 0.08, 1.0, 1), toon({ color: '#6a4a2e' }), 0, 0.78, 0, desk);
  for (const [x, z] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]]) add(tbox(0.08, 0.78, 0.08, 1), toon({ color: '#6a4a2e' }), x, 0.39, z, desk);
  const doc1962Tex = labelTex((g, w, h) => {
    g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2b33'; g.font = '900 44px Arial'; g.textAlign = 'center';
    g.fillText('1962', w / 2, 70);
    g.font = '900 20px Arial'; g.fillText('KAUFMAN & ROCK', w / 2, 105);
    g.fillStyle = '#5a5a66';
    for (let i = 0; i < 8; i++) g.fillRect(30, 135 + i * 18, w - 60 - (i % 3) * 40, 6);
    g.strokeStyle = '#2b2b33'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
  }, 256, 320);
  const doc = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshStandardMaterial({ map: doc1962Tex }));
  doc.rotation.x = -Math.PI / 2; doc.rotation.z = 0.15; doc.position.set(-0.3, 0.83, 0); desk.add(doc);
  for (let i = 0; i < 4; i++) { // papers stack
    const pp = add(tbox(0.42, 0.012, 0.58, 1), toon({ color: '#f7f1de' }), 0.55, 0.83 + i * 0.014, -0.2, desk, { cast: false });
    pp.rotation.y = (i % 2 ? 1 : -1) * 0.06 * i;
  }
  // desk lamp: warm practical light
  add(new THREE.CylinderGeometry(0.09, 0.12, 0.05, 10), toon({ color: '#3a3a44' }), 0.65, 0.85, 0.25, desk, { cast: false });
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), toon({ color: '#3a3a44' }), 0.65, 1.05, 0.25, desk, { cast: false });
  add(new THREE.ConeGeometry(0.18, 0.16, 12, 1, true), toon({ color: '#2a6a3a' }), 0.65, 1.28, 0.25, desk, { cast: false });
  deskLampGlow = new THREE.MeshBasicMaterial({ color: '#ffb46c' });
  add(new THREE.SphereGeometry(0.07, 10, 8), deskLampGlow, 0.65, 1.2, 0.25, desk, { cast: false });
  // wall clock + framed Moon print on the back wall
  const clock = add(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 20), toon({ color: '#f0ede6' }), 0.5, 4.3, -5.82, archive, { cast: false }); clock.rotation.x = Math.PI / 2; // FIX R1: was x 4.5, hidden behind shelf2 books
  add(tbox(0.05, 0.3, 0.05, 1), toon({ color: '#222222' }), 0.5, 4.4, -5.76, archive, { cast: false });
  add(tbox(0.9, 1.1, 0.06, 1), toon({ color: '#3a2a1a' }), 0.5, 1.7, -5.82, archive, { cast: false }); // FIX R1: was x -4.5 — hidden behind shelf1 books (reach ~4.1 m); clear wall now
  const print = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), new THREE.MeshBasicMaterial({ map: moonTex })); // FIX R2: Standard made it dark olive; a Moon picture must read bright
  print.position.set(0.5, 1.7, -5.78); archive.add(print);
  // stack of archive boxes in the corner
  for (let i = 0; i < 3; i++) add(tbox(1.0 - i * 0.12, 0.6, 0.9 - i * 0.1, 1), toon({ color: '#a8845a' }), 7.2, 0.3 + i * 0.6, -3.5, archive, { cast: false });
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
  // exactly one set group visible; the Moon prop is positioned per shot
  hill.visible = S.set === 'hill';
  skySet.visible = S.set === 'sky';
  archive.visible = S.set === 'archive';
  // Moon hero prop: positioned + scaled per shot; hidden in the archive.
  // moonK (shrink shot): Moon rises (dy) and shrinks (shrink) across the shot.
  const mp = S.moon || null;
  moonProp.visible = !!mp;
  if (mp) {
    const k = S.moonK ?? 0;
    moonProp.position.set(mp.x, mp.y + (mp.dy || 0) * k, mp.z);
    moonProp.scale.setScalar(mp.r * (1 - (mp.shrink || 0) * k));
    moonBall.rotation.y = f * 0.002; // craters drift slowly — never frozen
  }
  // fireflies drift so night wides never freeze
  for (const mo of hillMotes) {
    mo.position.x = mo.userData.bx + Math.sin(f * 0.05 + mo.userData.by) * 0.5;
    mo.position.y = mo.userData.by + Math.sin(f * 0.037 + mo.userData.bz) * 0.25;
  }
  for (const mo of skyMotes) {
    mo.position.x = mo.userData.bx + Math.sin(f * 0.05 + mo.userData.by) * 0.5;
    mo.position.y = mo.userData.by + Math.sin(f * 0.037 + mo.userData.bz) * 0.25;
  }
  // lamp glows breathe gently
  const lv = 0.92 + 0.08 * Math.sin(f * 0.25);
  deskLampGlow.color.setRGB(1.0 * lv, 0.72 * lv, 0.42 * lv);
  lanternGlow.color.setRGB(1.0 * lv, 0.70 * lv, 0.40 * lv);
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
window.ready = true;

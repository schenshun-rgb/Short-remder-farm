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
// #27 baby-memories: HOME3D (0,0,0) 3D home | VAULT (90,0,0) painted memory
// vault dreamscape | LAB (-90,0,0) painted lab (Magic Shrinking Machine,
// brain model, mice cage, survey desk). Hero props are 3D geometry in the
// world, never flat cards.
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
// Birthday cake hero prop: two tiers + frosting + 2 lit candles on the low
// table. The flames shrink out (flameK) when you blow them out in the hook.
// Table top is y ~0.40 (kaykit table_low at (-1.2, -2.4), k 1.2).
const buildCake = (parent, x, y, z) => {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.34, 0.36, 0.03, 20), toon({ color: '#f0ede6' }), 0, 0.015, 0, g, { cast: false }); // plate
  add(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 20), toon({ color: '#b8707e' }), 0, 0.10, 0, g); // bottom tier (deep pink — must read mid-grey in B&W, not white)
  add(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 20), toon({ color: '#f7f1de' }), 0, 0.18, 0, g, { cast: false }); // frosting ring
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 20), toon({ color: '#f7f1de' }), 0, 0.25, 0, g); // top tier (cream)
  add(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 20), toon({ color: '#e8a8b8' }), 0, 0.32, 0, g, { cast: false });
  const flames = [];
  for (const cx of [-0.07, 0.07]) {
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.11, 8), toon({ color: '#f7f1de' }), cx, 0.38, 0, g, { cast: false }); // candle
    const fl = add(new THREE.ConeGeometry(0.022, 0.07, 8), new THREE.MeshBasicMaterial({ color: '#ff9a2a' }), cx, 0.47, 0, g, { cast: false });
    fl.userData.bx = cx; // frozen-span fix: flame sway base x
    flames.push(fl);
  }
  // sprinkles: tiny coloured dots on the frosting
  const sprCols = ['#c03028', '#2a6a3a', '#2a4a8a', '#e8a13a'];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    add(new THREE.SphereGeometry(0.012, 6, 6), new THREE.MeshBasicMaterial({ color: sprCols[i % 4] }), Math.cos(a) * 0.24, 0.19, Math.sin(a) * 0.24, g, { cast: false });
  }
  return { group: g, flames };
};
const cakeHome = buildCake(home3dR.group, -1.2, 0.40, -2.4);
// Crib in the nursery corner: wooden rails + mattress + blanket. The baby
// card (s ~0.35) stands inside it, rails occluding the lower body.
const crib = new THREE.Group(); crib.position.set(3.3, 0, -3.4); home3dR.group.add(crib);
{
  const woodM = toon({ color: '#a8845a' });
  add(tbox(1.1, 0.06, 0.6, 1), woodM, 0, 0.35, 0, crib); // mattress base
  add(tbox(1.0, 0.1, 0.5, 1), toon({ color: '#f7f1de' }), 0, 0.4, 0, crib, { cast: false }); // mattress
  add(tbox(0.9, 0.06, 0.45, 1), toon({ color: '#b8d8e8' }), 0, 0.46, 0, crib, { cast: false }); // blanket
  for (const sx of [-0.55, 0.55]) for (const sz of [-0.3, 0.3]) add(tbox(0.06, 0.85, 0.06, 1), woodM, sx, 0.42, sz, crib); // corner posts
  for (let i = 0; i < 7; i++) { // side rails (front + back)
    add(tbox(0.04, 0.5, 0.04, 1), woodM, -0.45 + i * 0.15, 0.6, 0.3, crib, { cast: false });
    add(tbox(0.04, 0.5, 0.04, 1), woodM, -0.45 + i * 0.15, 0.6, -0.3, crib, { cast: false });
  }
  add(tbox(1.1, 0.05, 0.05, 1), woodM, 0, 0.85, 0.3, crib, { cast: false });
  add(tbox(1.1, 0.05, 0.05, 1), woodM, 0, 0.85, -0.3, crib, { cast: false });
  // mobile above the crib: arm + 3 hanging stars
  add(tbox(0.04, 0.5, 0.04, 1), woodM, 0, 1.1, 0, crib, { cast: false });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    add(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: ['#f2c230', '#e8a8b8', '#7ac8e8'][i] }), Math.cos(a) * 0.25, 0.95, Math.sin(a) * 0.2, crib, { cast: false });
  }
}
// Timeline rail on the home floor: a floor line with year posts 0-3.5.
// Posts light gold one by one (railK) as the "three and a half" number lands.
const timelineRail = new THREE.Group(); timelineRail.position.set(0, 0, 0.8); home3dR.group.add(timelineRail);
var railPosts = [];
{
  add(tbox(5.2, 0.04, 0.08, 1), toon({ color: '#8a6a4a' }), 0, 0.03, 0, timelineRail, { cast: false });
  const years = [0, 1, 2, 3, 3.5];
  years.forEach((yr, i) => {
    const x = -2.4 + (yr / 3.5) * 4.8;
    add(tbox(0.06, 0.5, 0.06, 1), toon({ color: '#5a4a3a' }), x, 0.25, 0, timelineRail, { cast: false });
    const dot = add(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: '#f2c230' }), x, 0.56, 0, timelineRail, { cast: false });
    dot.scale.setScalar(0.01); railPosts.push(dot);
  });
}

// Phone on the coffee table — the comment CTA prop.
const phoneProp = new THREE.Group(); phoneProp.position.set(-1.6, 0.5, -2.2); home3dR.group.add(phoneProp); phoneProp.visible = false;
{
  add(tbox(0.16, 0.02, 0.3, 1), toon({ color: '#1a1a22' }), 0, 0, 0, phoneProp, { cast: false });
  add(new THREE.PlaneGeometry(0.13, 0.26), new THREE.MeshBasicMaterial({ color: '#7ac8e8' }), 0, 0.012, 0, phoneProp, { cast: false }).rotation.x = -Math.PI / 2;
}

// ---------- VAULT (90,0,0): painted memory vault dreamscape ----------
// Dark violet hall, tall shelves of glowing memory orbs — most dim grey,
// a few lit gold (orbK lights them). A locked gate at the back (lockK pulses
// the padlock). The twist lives here: memories locked, not lost.
const vault = new THREE.Group(); vault.position.set(90, 0, 0); world.add(vault);
var vaultOrbs = [], vaultLit = [], vaultMotes = [], orbDimM = null; // motes + dim-orb mat: frozen-span fix 2026-12-03
{
  const fl = add(new THREE.PlaneGeometry(22, 18), texM(P.plaster(18, 28), 4, 4), 0, 0, -1, vault, { cast: false }); fl.rotation.x = -Math.PI / 2;
  // back wall + side walls, deep violet plaster
  const wallM = texM(P.plaster(8), 4, 1);
  add(tbox(22, 7, 0.3, 2), wallM, 0, 3.5, -9, vault, { cast: false });
  add(tbox(0.3, 7, 18, 2), wallM, -11, 3.5, -1, vault, { cast: false });
  add(tbox(0.3, 7, 18, 2), wallM, 11, 3.5, -1, vault, { cast: false });
  // tall shelves along the back wall: 3 units, 4 shelves each, orbs on every shelf
  const shelfM = toon({ color: '#4a3560' });
  orbDimM = toon({ color: '#6a6a72' }); // hoisted var: worldState pulses it (frozen-span fix)
  const orbLitM = new THREE.MeshBasicMaterial({ color: '#f2c230' });
  const r = P.rng(27);
  for (const sx of [-6.5, 0, 6.5]) {
    add(tbox(5.5, 0.18, 0.9, 1), shelfM, sx, 0.1, -8.4, vault, { cast: false });
    for (let sh = 0; sh < 4; sh++) {
      const sy = 0.9 + sh * 1.35;
      add(tbox(5.5, 0.12, 0.9, 1), shelfM, sx, sy, -8.4, vault, { cast: false });
      for (let k = 0; k < 4; k++) {
        const ox = sx - 2 + k * 1.35 + (r() - 0.5) * 0.3;
        const lit = r() < 0.28; // ~1 in 4 orbs glows gold — most memories dim, a few lit
        const o = add(new THREE.SphereGeometry(0.22, 12, 10), lit ? orbLitM : orbDimM, ox, sy + 0.34, -8.4, vault, { cast: false });
        if (lit) { o.scale.setScalar(0.01); vaultLit.push(o); }
        vaultOrbs.push(o);
      }
    }
  }
  // floor orbs: a few dim ones scattered + two lit ones near the gate
  for (let i = 0; i < 6; i++) {
    const ox = -8 + r() * 16, oz = -6 + r() * 5;
    add(new THREE.SphereGeometry(0.16, 10, 8), orbDimM, ox, 0.16, oz, vault, { cast: false });
  }
  // locked gate: arched door at the back centre, iron bars + big gold padlock
  const gate = new THREE.Group(); gate.position.set(0, 0, -8.6); vault.add(gate);
  add(tbox(2.6, 3.6, 0.25, 1), toon({ color: '#6a5578' }), 0, 1.8, 0, gate);
  add(new THREE.CylinderGeometry(1.3, 1.3, 0.25, 20, 1, false, 0, Math.PI), toon({ color: '#6a5578' }), 0, 3.6, 0, gate);
  for (let i = 0; i < 5; i++) add(tbox(0.09, 3.4, 0.06, 1), toon({ color: '#8a7a9a' }), -0.9 + i * 0.45, 1.7, 0.16, gate, { cast: false });
  add(tbox(2.6, 0.12, 0.06, 1), toon({ color: '#8a7a9a' }), 0, 1.7, 0.16, gate, { cast: false });
  var vaultLock = add(tbox(0.34, 0.42, 0.12, 1), new THREE.MeshBasicMaterial({ color: '#f2c230' }), 0, 1.7, 0.26, gate, { cast: false });
  add(new THREE.TorusGeometry(0.14, 0.035, 8, 16, Math.PI), new THREE.MeshBasicMaterial({ color: '#f2c230' }), 0, 1.95, 0.26, gate, { cast: false });
  // side pillars for depth
  for (const sx of [-8.5, 8.5]) {
    add(tbox(0.8, 6.5, 0.8, 1), toon({ color: '#3a2a4e' }), sx, 3.25, -4, vault);
    add(tbox(1.1, 0.3, 1.1, 1), toon({ color: '#4a3560' }), sx, 0.15, -4, vault, { cast: false });
  }
  // faint stars on the vault ceiling (tiny gold dots, MeshBasic — they read through the B&W halftone)
  for (let i = 0; i < 24; i++) {
    add(new THREE.SphereGeometry(0.03, 6, 6), new THREE.MeshBasicMaterial({ color: '#f7f1de' }), -10 + r() * 20, 5.5 + r() * 1.2, -8 + r() * 7, vault, { cast: false });
  }
  // drifting dust motes: slow ambient drift so vault wides never freeze
  // (frozen-span fix 2026-12-03 — nothingbefore + threeyears tails)
  for (let i = 0; i < 14; i++) {
    const mo = add(new THREE.SphereGeometry(0.035 + r() * 0.025, 6, 6), new THREE.MeshBasicMaterial({ color: '#e8dcf5' }), -9 + r() * 18, 0.6 + r() * 4.8, -8 + r() * 7, vault, { cast: false });
    mo.userData.bx = mo.position.x; mo.userData.by = mo.position.y; mo.userData.bz = mo.position.z;
    vaultMotes.push(mo);
  }
}

// ---------- LAB (-90,0,0): painted neuroscience lab (local coords: world x = local x - 90) ----------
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
}
// Magic Shrinking Machine: box with lever, chute, lights + a toy duck that
// slides along the front track and shrinks (machineK 0..1: lever pulls,
// toy x -1.0 -> +1.0, scale 1 -> 0.35, green light lands at the end).
const machine = new THREE.Group(); machine.position.set(-5.5, 0, -3.0); lab.add(machine);
var machineLever, machineToy, machineGreen;
{
  const bodyM = toon({ color: '#c8ccd2' }), darkM = toon({ color: '#5a6a7a' });
  add(tbox(1.5, 1.6, 1.0, 1), bodyM, 0, 0.8, 0, machine); // body
  add(tbox(1.6, 0.12, 1.1, 1), darkM, 0, 1.66, 0, machine, { cast: false }); // top cap
  add(tbox(1.0, 0.8, 0.1, 1), toon({ color: '#2a2a33' }), 0, 0.95, 0.5, machine, { cast: false }); // front opening (dark)
  add(new THREE.TorusGeometry(0.5, 0.06, 8, 20, Math.PI), toon({ color: '#f2c230' }), 0, 0.95, 0.55, machine, { cast: false }); // arch trim
  // track rail the toy slides on, in front of the opening
  add(tbox(2.6, 0.06, 0.12, 1), darkM, 0, 0.52, 0.62, machine, { cast: false });
  // label plate on the front (in-world text — a machine label, allowed)
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), new THREE.MeshStandardMaterial({ map: textTex('SHRINK', '#2b2b33', '#f7f1de', 64, 256, 64) }));
  plate.position.set(0, 1.45, 0.51); machine.add(plate);
  // lever on the left side (pivot group; rotates with machineK)
  machineLever = new THREE.Group(); machineLever.position.set(-0.8, 1.15, 0.2); machine.add(machineLever);
  add(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 10), darkM, 0, 0, 0, machineLever, { cast: false });
  const leverArm = add(tbox(0.05, 0.55, 0.05, 1), toon({ color: '#c03028' }), 0, 0.28, 0, machineLever, { cast: false });
  add(new THREE.SphereGeometry(0.07, 10, 8), toon({ color: '#c03028' }), 0, 0.58, 0, machineLever, { cast: false });
  machineLever.rotation.z = 0.5;
  // lights on top: red + yellow always on, green lights when the shrink lands
  add(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff4030' }), -0.4, 1.78, 0, machine, { cast: false });
  add(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#f2c230' }), 0, 1.78, 0, machine, { cast: false });
  machineGreen = add(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#3a8a3a' }), 0.4, 1.78, 0, machine, { cast: false });
  machineGreen.scale.setScalar(0.01);
  // toy duck: yellow body + head + orange beak, slides + shrinks on the track
  machineToy = new THREE.Group(); machineToy.position.set(-1.0, 0.62, 0.62); machine.add(machineToy);
  const duckM = toon({ color: '#f2c230' });
  const db = add(new THREE.SphereGeometry(0.2, 14, 10), duckM, 0, 0, 0, machineToy, { cast: false }); db.scale.set(1.15, 0.9, 1);
  add(new THREE.SphereGeometry(0.12, 12, 10), duckM, 0.16, 0.16, 0, machineToy, { cast: false });
  const bk = add(new THREE.ConeGeometry(0.05, 0.12, 8), toon({ color: '#e8641e' }), 0.3, 0.15, 0, machineToy, { cast: false }); bk.rotation.z = -Math.PI / 2;
  add(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: '#1a1a1a' }), 0.22, 0.2, 0.07, machineToy, { cast: false });
  add(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: '#1a1a1a' }), 0.22, 0.2, -0.07, machineToy, { cast: false });
}
// Brain model on a pedestal — hippocampus nodes light gold (brainK).// Brain model on a pedestal — hippocampus nodes light gold (brainK).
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
// Lab desk: the Simcock & Hayne 2002 journal (diegetic text — a paper lying
// flat, literally flat in-world) + a stack of survey forms (the 6,313-adult
// survey; the gold "6,313" number is an FX card in story.js).
{
  add(tbox(1.6, 0.08, 0.9, 1), toon({ color: '#6a4a2e' }), -2.5, 0.78, -1.5, lab);
  for (const [x, z] of [[-3.2, -1.85], [-1.8, -1.85], [-3.2, -1.15], [-1.8, -1.15]]) add(tbox(0.08, 0.78, 0.08, 1), toon({ color: '#6a4a2e' }), x, 0.39, z, lab);
  const journalTex = (title, sub, year, bg) => labelTex((g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f7f1de'; g.font = '900 22px Arial'; g.textAlign = 'center';
    g.fillText(title, w / 2, 52);
    g.font = '900 18px Arial'; g.fillText(sub, w / 2, 86);
    g.font = '900 44px Arial'; g.fillText(year, w / 2, h - 40);
    g.strokeStyle = '#f7f1de'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
  }, 256, 320);
  add(tbox(0.45, 0.04, 0.62, 1), toon({ color: '#f7f1de' }), -2.8, 0.84, -1.5, lab, { cast: false });
  const jface = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.58), new THREE.MeshStandardMaterial({ map: journalTex('SIMCOCK & HAYNE', 'PSYCHOLOGICAL SCIENCE', '2002', '#1a3a5a') }));
  jface.rotation.x = -Math.PI / 2; jface.position.set(-2.8, 0.865, -1.5); lab.add(jface);
  // survey forms stack on the desk's right side
  for (let i = 0; i < 5; i++) {
    const f = add(tbox(0.42, 0.012, 0.58, 1), toon({ color: '#f7f1de' }), -2.2, 0.83 + i * 0.014, -1.5, lab, { cast: false });
    f.rotation.y = (i % 2 ? 1 : -1) * 0.06 * i;
  }
  add(tbox(0.46, 0.02, 0.62, 1), toon({ color: '#8a6a4a' }), -2.2, 0.82, -1.5, lab, { cast: false }); // clipboard under the stack
}
// Mice cage on the left bench (bench top y 0.9): wire bars + 2 small mice
// that scurry (miceK) when the neurogenesis beat lands.
const miceCage = new THREE.Group(); miceCage.position.set(-8.2, 0.9, -2); lab.add(miceCage);
var cageMice = [];
{
  const barM = toon({ color: '#5a6a7a' });
  add(tbox(1.1, 0.06, 0.7, 1), toon({ color: '#8a8078' }), 0, 0.03, 0, miceCage, { cast: false }); // tray
  add(tbox(1.1, 0.05, 0.7, 1), barM, 0, 0.62, 0, miceCage, { cast: false }); // top frame
  for (let i = 0; i < 6; i++) {
    const x = -0.5 + i * 0.2;
    add(tbox(0.03, 0.55, 0.03, 1), barM, x, 0.33, 0.33, miceCage, { cast: false });
    add(tbox(0.03, 0.55, 0.03, 1), barM, x, 0.33, -0.33, miceCage, { cast: false });
  }
  for (const sx of [-0.55, 0.55]) for (const sz of [-0.33, 0.33]) add(tbox(0.03, 0.55, 0.03, 1), barM, sx, 0.33, sz, miceCage, { cast: false });
  const mkMouse = (x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0.12, z); miceCage.add(g);
    const mM = toon({ color: '#9a9aa2' });
    const b = add(new THREE.SphereGeometry(0.09, 12, 10), mM, 0, 0, 0, g, { cast: false }); b.scale.set(1.3, 0.9, 1);
    add(new THREE.SphereGeometry(0.05, 10, 8), mM, 0.12, 0.03, 0, g, { cast: false });
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.025, 8, 8), mM, 0.1, 0.09, s * 0.045, g, { cast: false });
    const tail = add(new THREE.CylinderGeometry(0.008, 0.005, 0.2, 6), toon({ color: '#c9a0a0' }), -0.2, 0, 0, g, { cast: false }); tail.rotation.z = Math.PI / 2;
    cageMice.push(g); return g;
  };
  mkMouse(-0.25, 0.1); mkMouse(0.25, -0.12);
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
  // exactly one set group visible; RoomEnvironment only on 3D shots
  const is3d = !!S.set3d;
  home3dR.group.visible = S.set === 'home3d';
  vault.visible = S.set === 'vault';
  lab.visible = S.set === 'lab';
  scene.environment = is3d ? (window.__envTex || null) : null;
  waterU.t.value = f / 30;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // --- birthday cake candles: lit (1) until you blow them out (flameK -> 0),
  // with a STRONG flicker + lateral sway while lit — the old ±13% flicker on
  // 2 tiny flames was too small to register (frozen-span fix 2026-12-03, hook tail) ---
  const fk = S.flameK ?? 1;
  cakeHome.flames.forEach((fl, i) => {
    const flick = 1 + 0.25 * Math.sin(f * 0.9 + i * 2.1) + 0.15 * Math.sin(f * 2.3 + i * 1.3);
    fl.scale.setScalar(Math.max(0.01, fk * flick));
    fl.position.x = (fl.userData.bx ?? 0) + Math.sin(f * 0.55 + i * 2.4) * 0.008 * fk;
  });
  // --- timeline rail posts light gold one by one (railK 0..1 across the 5 posts) ---
  railPosts.forEach((p, i) => {
    const k = cl(S.railK * 1.6 - i / 5 * 1.2);
    p.scale.setScalar(Math.max(0.01, k));
  });
  // --- Magic Shrinking Machine: lever pulls, toy slides + shrinks, green light lands ---
  const mk = S.machineK ?? 0;
  machineLever.rotation.z = 0.5 - mk * 1.0;
  machineToy.position.x = -1.0 + mk * 2.0;
  machineToy.position.y = 0.62 - Math.sin(mk * Math.PI) * 0.06; // dips through the arch
  machineToy.scale.setScalar(Math.max(0.05, 1 - mk * 0.65));
  machineGreen.scale.setScalar(Math.max(0.01, cl((mk - 0.8) * 5)));
  // --- brain hippocampus nodes light gold one by one, then keep pulsing
  // after the ramp so the tail never freezes (frozen-span fix 2026-12-03) ---
  brainNodes.forEach((n, i) => {
    const k = cl((S.brainK ?? 0) * 2 - i * 0.25);
    const pulse = 1 + 0.20 * Math.sin(f * 0.35 + i * 1.7);
    n.scale.setScalar(Math.max(0.01, k * pulse));
  });
  // --- mice scurry in the cage (small position wiggle while miceK is on) ---
  cageMice.forEach((m, i) => {
    m.position.x = (i === 0 ? -0.25 : 0.25) + Math.sin(f * 0.35 + i * 2.1) * 0.12 * (S.miceK ?? 0);
    m.rotation.y = Math.sin(f * 0.2 + i) * 0.6 * (S.miceK ?? 0);
  });
  // --- vault orbs: lit ones grow in (orbK) on the twist; padlock pulses (lockK) ---
  vaultLit.forEach((o, i) => {
    const k = cl((S.orbK ?? 0) * 1.8 - i / vaultLit.length * 1.2);
    o.scale.setScalar(Math.max(0.01, k));
  });
  // --- vault dust motes drift + dim orbs breathe (frozen-span fix 2026-12-03:
  // nothingbefore has orbK=0, so the lit orbs are invisible — the DIM orbs
  // and the motes carry the motion in the vault wides) ---
  vaultMotes.forEach((mo, i) => {
    mo.position.x = mo.userData.bx + Math.sin(f * 0.05 + i * 1.7) * 0.35;
    mo.position.y = mo.userData.by + Math.sin(f * 0.037 + i * 2.3) * 0.18;
    mo.position.z = mo.userData.bz + Math.cos(f * 0.043 + i * 1.1) * 0.2;
  });
  if (orbDimM) { const v = 0.42 + 0.07 * Math.sin(f * 0.22); orbDimM.color.setRGB(v, v, v * 1.07); }
  vaultLock.scale.setScalar(1 + (S.lockK ?? 0) * 0.12);
  // --- phone waits for the comment CTA ---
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

import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';
import { buildRoom, layoutOffice, makePropLoader, setupRoomLight } from './sets3d.js';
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
const DECK = 0; // ground level for all five sets (blob shadows sit at y 0.02)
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
const cypress = (parent, x, z, h = 7) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), M.trunk, 0, 0.5, 0, g);
  const c = add(new THREE.SphereGeometry(1, 10, 10), M.cypress, 0, 0.9 + h / 2, 0, g); c.scale.set(0.95, h / 2, 0.95);
  return g;
};
const pine = (parent, x, z, h = 6) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const t = add(new THREE.CylinderGeometry(0.2, 0.3, h, 6), M.trunk, 0, h / 2, 0, g); t.rotation.z = 0.08;
  const c = add(new THREE.SphereGeometry(1, 12, 8), M.pine, 0.3, h + 0.3, 0, g); c.scale.set(3.2, 1.1, 3.2);
  return g;
};

// ---------- MAPROOM (0,0,0): painted war-room + 3D relief map table ----------
// Back wall z -4; the map table is the hero. Camera looks -z from z~4-7.
// Centre aisle x -0.75..+0.75 is the safe zone for the analyst.
const maproom = new THREE.Group(); maproom.position.set(0, 0, 0); world.add(maproom);
{
  const wallM = toon({ color: '#9a8870' }), floorM = texM(P.planks(1), 4, 4), woodM = toon({ color: '#6a4a2e' }); // FIX v2: wall was #8a7a62 — rendered flat dark olive, >15% of the hook frame
  const fl = add(new THREE.PlaneGeometry(16, 14), floorM, 0, 0, -1, maproom, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(tbox(16, 4.2, 0.3, 2), wallM, 0, 2.1, -4, maproom, { cast: false });
  add(tbox(0.3, 4.2, 14, 2), wallM, -8, 2.1, -1, maproom, { cast: false });
  add(tbox(0.3, 4.2, 14, 2), wallM, 8, 2.1, -1, maproom, { cast: false });
  // rug under the map table
  const rug = add(new THREE.PlaneGeometry(6.5, 4.5), toon({ color: '#5a3a3a' }), 0, 0.015, -0.5, maproom, { cast: false }); rug.rotation.x = -Math.PI / 2;
  // framed pictures + wall clock on the back wall
  for (const [x, y, c] of [[-2.6, 2.4, '#3a6a8a'], [2.6, 2.4, '#8a6a3a']]) {
    add(tbox(1.1, 1.4, 0.08, 1), toon({ color: '#2a2a2a' }), x, y, -3.82, maproom, { cast: false });
    add(tbox(0.9, 1.2, 0.05, 1), toon({ color: c }), x, y, -3.77, maproom, { cast: false });
  }
  // FIX v2: big framed wall map, centre back wall — the hook wide was ~50% flat empty wall
  add(tbox(2.0, 1.5, 0.08, 1), toon({ color: '#2a2a2a' }), 0, 2.4, -3.82, maproom, { cast: false });
  {
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.35), new THREE.MeshStandardMaterial({ map: labelTex((g, w, h) => {
      g.fillStyle = '#2a4a6a'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#c8a860'; // two landmasses + river + pins, painted, not a card of words
      g.beginPath(); g.ellipse(w * 0.32, h * 0.42, 52, 70, 0.3, 0, 7); g.fill();
      g.beginPath(); g.ellipse(w * 0.72, h * 0.55, 62, 80, -0.2, 0, 7); g.fill();
      g.strokeStyle = '#3d8ab8'; g.lineWidth = 10; g.beginPath(); g.moveTo(w * 0.48, h * 0.2); g.lineTo(w * 0.52, h * 0.8); g.stroke();
      g.fillStyle = '#c03028'; g.beginPath(); g.arc(w * 0.5, h * 0.38, 9, 0, 7); g.fill();
      g.beginPath(); g.arc(w * 0.68, h * 0.62, 9, 0, 7); g.fill();
      g.strokeStyle = '#f7f1de'; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16);
    }, 320, 240) }));
    wm.position.set(0, 2.4, -3.77); maproom.add(wm);
  }
  const clock = add(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 20), toon({ color: '#f0ede6' }), 3.6, 3.0, -3.82, maproom, { cast: false }); clock.rotation.x = Math.PI / 2;
  add(tbox(0.05, 0.3, 0.05, 1), toon({ color: '#222222' }), 3.6, 3.1, -3.76, maproom, { cast: false });
  // bookshelf (left wall) with books
  add(tbox(0.5, 3.2, 2.6, 1), woodM, -7.7, 1.6, -2.5, maproom);
  const bookCols = ['#a03030', '#3050a0', '#308040', '#c08020', '#703080'];
  for (let s = 0; s < 3; s++) for (let i = 0; i < 8; i++)
    add(tbox(0.3, 0.5, 0.22, 1), toon({ color: bookCols[(i + s) % 5] }), -7.7, 0.6 + s * 0.9, -3.5 + i * 0.28, maproom, { cast: false });
  // floor lamp (right side)
  add(new THREE.CylinderGeometry(0.06, 0.09, 1.8, 8), toon({ color: '#2a2a2a' }), 3.2, 0.9, -2.8, maproom);
  add(new THREE.ConeGeometry(0.35, 0.4, 10), toon({ color: '#e8c860' }), 3.2, 1.95, -2.8, maproom);
  // desk + papers + lamp (left side, dressing)
  add(tbox(2.6, 0.12, 1.3, 1), woodM, -0.5, 0.78, -1.6, maproom);
  for (const [x, z] of [[-1.7, -2.1], [0.7, -2.1], [-1.7, -1.1], [0.7, -1.1]])
    add(tbox(0.12, 0.78, 0.12, 1), woodM, x, 0.39, z, maproom);
  add(tbox(0.5, 0.03, 0.7, 1), toon({ color: '#f0ede6' }), -0.9, 0.86, -1.6, maproom, { cast: false });
  add(tbox(0.5, 0.03, 0.7, 1), toon({ color: '#e8e2d0' }), -0.2, 0.86, -1.4, maproom, { cast: false });
}
// wall calendar — two versions, gated by shot (APR 22 for 'april' is on the
// BORDER board; here MAY 10 for 'may10'). Texture: month grid + circled day.
// FIX v2: year is a parameter — APRIL/MAY are 2025, OCTOBER is 2026 (was hardcoded 2026).
const mapCalTex = (month, day, year) => labelTex((g, w, h) => {
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#a32e2e'; g.fillRect(0, 0, w, 52);
  g.fillStyle = '#f7f1de'; g.font = '900 30px Arial'; g.textAlign = 'center'; g.fillText(month + ' ' + year, w / 2, 36);
  g.strokeStyle = '#2b2b33'; g.lineWidth = 2;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.strokeRect(12 + c * 32, 64 + r * 40, 30, 38);
  g.fillStyle = '#2b2b33'; g.font = '900 22px Arial';
  let d = 1;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
    if (d > 31) break;
    g.fillText(String(d), 27 + c * 32, 92 + r * 40);
    if (d === day) { g.strokeStyle = '#c03028'; g.lineWidth = 5; g.beginPath(); g.arc(27 + c * 32, 84 + r * 40, 17, 0, 7); g.stroke(); g.strokeStyle = '#2b2b33'; g.lineWidth = 2; }
    d++;
  }
}, 256, 288);
var mapCalMay = new THREE.Group(); mapCalMay.position.set(-5.0, 2.4, -3.82); maproom.add(mapCalMay); mapCalMay.visible = false; // FIX v2: was x -2.6 — the framed picture at the same spot hid the calendar face (blank dark board in f0735)
{
  add(tbox(1.1, 1.4, 0.06, 1), toon({ color: '#8a6a4a' }), 0, 0, 0, mapCalMay, { cast: false });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.24), new THREE.MeshStandardMaterial({ map: mapCalTex('MAY', 10, 2025) }));
  face.position.set(0, 0, 0.04); mapCalMay.add(face);
}

// ---------- map table (hero): table + relief map + territories + river + sea ----------
const mapTable = new THREE.Group(); mapTable.position.set(0, 0, -1); maproom.add(mapTable);
var warCones = [], flashPts = [], dayBlocks = [];
var kashPin, srinFlash, declarePaper, treatyScroll, planPaper, mapPhone;
{
  const woodM = toon({ color: '#6a4a2e' });
  add(tbox(3.4, 0.1, 2.2, 1), woodM, 0, 0.78, 0, mapTable);
  for (const [x, z] of [[-1.5, -0.95], [1.5, -0.95], [-1.5, 0.95], [1.5, 0.95]])
    add(tbox(0.12, 0.78, 0.12, 1), woodM, x, 0.39, z, mapTable);
  // map board (paper-tan base)
  add(tbox(3.2, 0.06, 2.0, 1), toon({ color: '#e8dcc0' }), 0, 0.84, 0, mapTable, { cast: false });
  // India block (right/east, saffron-tan) + Pakistan block (left/west, green)
  add(tbox(1.5, 0.1, 1.8, 1), toon({ color: '#d97a2a' }), 0.8, 0.9, 0, mapTable);
  add(tbox(1.5, 0.1, 1.8, 1), toon({ color: '#4a8a4a' }), -0.8, 0.9, 0, mapTable);
  // border line (north = -z)
  add(tbox(0.06, 0.12, 1.8, 1), toon({ color: '#2b2b33' }), 0, 0.9, 0, mapTable, { cast: false });
  // mountains (north edge)
  for (const [x, h] of [[-0.9, 0.4], [0.2, 0.55], [1.0, 0.38]])
    add(new THREE.ConeGeometry(0.3, h, 8), toon({ color: '#8a8a86' }), x, 0.95 + h / 2, -0.85, mapTable);
  // river (Indus): blue ribbon from the mountains down the Pakistan side to the sea corner
  const riverPts = [[0.1, -0.8], [-0.15, -0.55], [-0.5, -0.25], [-0.75, 0.05], [-0.95, 0.35], [-1.1, 0.6]];
  for (const [x, z] of riverPts) add(tbox(0.26, 0.11, 0.26, 1), toon({ color: '#3d8ab8' }), x, 0.96, z, mapTable, { cast: false });
  // sea corner (south-west)
  add(tbox(0.7, 0.1, 0.5, 1), toon({ color: '#3d8ab8' }), -1.15, 0.96, 0.7, mapTable, { cast: false });
  // farms: green furrow strips along the river on the Pakistan side
  for (let i = 0; i < 4; i++) add(tbox(0.32, 0.1, 0.07, 1), toon({ color: '#5da83a' }), -0.95, 0.96, -0.2 + i * 0.15, mapTable, { cast: false });
  // warhead cones: 19 on India + 17 on Pakistan = 36 cones = 360 warheads
  // FIX v2: bigger (r 0.075, h 0.30) + lighter steel so they read as 36 objects (were small dark spikes)
  const coneM = toon({ color: '#8a9098' });
  for (let i = 0; i < 19; i++) { const r = Math.floor(i / 5), c = i % 5; warCones.push(add(new THREE.ConeGeometry(0.075, 0.3, 8), coneM, 0.35 + c * 0.26, 1.1, -0.65 + r * 0.32, mapTable, { cast: false })); }
  for (let i = 0; i < 17; i++) { const r = Math.floor(i / 5), c = i % 5; warCones.push(add(new THREE.ConeGeometry(0.075, 0.3, 8), coneM, -1.25 + c * 0.26, 1.1, -0.65 + r * 0.32, mapTable, { cast: false })); }
  // Kashmir pin (red, at the north end of the border) — topples in 'accident'/'mistake'
  kashPin = new THREE.Group(); kashPin.position.set(0, 0.95, -0.85); mapTable.add(kashPin);
  add(new THREE.ConeGeometry(0.08, 0.26, 8), toon({ color: '#c03028' }), 0, 0.13, 0, kashPin);
  add(new THREE.SphereGeometry(0.08, 10, 8), toon({ color: '#c03028' }), 0, 0.28, 0, kashPin);
  // Srinagar flash point (red glow sphere, gated to 'srinagar')
  srinFlash = add(new THREE.SphereGeometry(0.15, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff4030' }), 0.12, 1.05, -0.72, mapTable, { cast: false });
  srinFlash.visible = false;
  // three flashpoint markers (attack / collision2 / shooting2 + payoff): Kashmir, sea, border
  for (const [x, z] of [[0, -0.85], [-1.15, 0.7], [0, -0.2]]) {
    const g = new THREE.Group(); g.position.set(x, 0.98, z); mapTable.add(g);
    add(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff4030' }), 0, 0.09, 0, g, { cast: false });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), new THREE.MeshBasicMaterial({ color: '#ff4030', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.02; g.add(glow);
    g.visible = false; flashPts.push(g);
  }
  // 4-day strip: four blocks on the table's near edge, light gold in sequence
  for (let i = 0; i < 4; i++) dayBlocks.push(add(tbox(0.28, 0.12, 0.28, 1), toon({ color: '#f7f1de' }), -0.57 + i * 0.38, 0.9, 1.02, mapTable, { cast: false }));
  // papers on the map's south edge (flat paper on a table — literally flat in-world)
  const paperTex = (title, lines) => labelTex((g, w, h) => {
    g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2b33'; g.font = '900 24px Arial'; g.textAlign = 'center'; g.fillText(title, w / 2, 36);
    g.strokeStyle = '#8a8078'; g.lineWidth = 2;
    for (let i = 0; i < lines; i++) { g.beginPath(); g.moveTo(16, 60 + i * 20); g.lineTo(w - 16, 60 + i * 20); g.stroke(); }
  }, 256, 320);
  declarePaper = new THREE.Group(); declarePaper.position.set(0.9, 0.96, 0.55); mapTable.add(declarePaper);
  {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshStandardMaterial({ map: paperTex('DECLARATION', 8), side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; declarePaper.add(m);
  }
  treatyScroll = new THREE.Group(); treatyScroll.position.set(0.1, 0.96, 0.55); mapTable.add(treatyScroll);
  {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.7), new THREE.MeshStandardMaterial({ map: labelTex((g, w, h) => {
      g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#2b2b33'; g.font = '900 22px Arial'; g.textAlign = 'center';
      g.fillText('INDUS WATERS', w / 2, 34); g.fillText('TREATY', w / 2, 62);
      g.fillStyle = '#a32e2e'; g.font = '900 40px Arial'; g.fillText('1960', w / 2, 120);
      g.strokeStyle = '#8a8078'; g.lineWidth = 2;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(16, 150 + i * 20); g.lineTo(w - 16, 150 + i * 20); g.stroke(); }
    }, 256, 320), side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; treatyScroll.add(m);
  }
  planPaper = new THREE.Group(); planPaper.position.set(-0.7, 0.96, 0.55); mapTable.add(planPaper);
  {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshStandardMaterial({ map: paperTex('BATTLE PLAN', 8), side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; planPaper.add(m);
  }
  // phone with a comment box — the payoff CTA prop, on the table's south-east corner
  mapPhone = new THREE.Group(); mapPhone.position.set(1.35, 0.84, 1.05); mapTable.add(mapPhone); mapPhone.visible = false;
  {
    add(tbox(0.17, 0.3, 0.02, 1), toon({ color: '#2b2b33' }), 0, 0.15, 0, mapPhone, { cast: false });
    const cmTex = labelTex((g, w, h) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f2c230'; g.beginPath(); g.arc(28, 30, 14, 0, 7); g.fill();
      g.fillStyle = '#c8c0b0'; g.fillRect(52, 20, w - 70, 8); g.fillRect(52, 36, w - 110, 8);
      g.fillStyle = '#e84a6a'; g.beginPath(); g.moveTo(w / 2, h - 26); g.bezierCurveTo(w / 2 - 26, h - 52, w / 2 - 12, h - 72, w / 2, h - 56); g.bezierCurveTo(w / 2 + 12, h - 72, w / 2 + 26, h - 52, w / 2, h - 26); g.fill();
      g.fillStyle = '#8a8078'; g.fillRect(20, h - 16, w - 40, 6);
    }, 128, 224);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.27), new THREE.MeshBasicMaterial({ map: cmTex }));
    scr.position.set(0, 0.15, 0.012); mapPhone.add(scr);
    mapPhone.rotation.set(-0.15, 0.25, -0.1);
  }
}

// ---------- 3D ROOMS ----------
// OFFICE (-45,0,0) only — #25 has no home set. layoutOffice loads async below;
// worldState() shows exactly one set group per shot.
const office3dR = buildRoom(scene, 'office', { x: -45, z: 0, fy: 0 });
office3dR.group.visible = false;

// --- office hero props (local coords in office3dR.group) ---
// evidence table at local (-4.5, 0, -1.0): round table + document props.
// The analyst stands BEHIND it (local -4.5, 0, -2.2) facing the camera.
const evTable = new THREE.Group(); evTable.position.set(-4.5, 0, -1.0); office3dR.group.add(evTable);
{
  add(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 24), toon({ color: '#6a4a2e' }), 0, 0.74, 0, evTable);
  add(new THREE.CylinderGeometry(0.07, 0.1, 0.74, 10), toon({ color: '#4a3220' }), 0, 0.37, 0, evTable);
}
const docTex = (title, sub, lines) => labelTex((g, w, h) => {
  g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2b2b33'; g.font = '900 26px Arial'; g.textAlign = 'center'; g.fillText(title, w / 2, 40);
  if (sub) { g.fillStyle = '#a32e2e'; g.font = '900 20px Arial'; g.fillText(sub, w / 2, 68); }
  g.strokeStyle = '#8a8078'; g.lineWidth = 2;
  for (let i = 0; i < lines; i++) { g.beginPath(); g.moveTo(16, 92 + i * 22); g.lineTo(w - 16, 92 + i * 22); g.stroke(); }
  g.strokeStyle = '#2b2b33'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(30, h - 30); g.lineTo(110, h - 30); g.stroke();
  g.beginPath(); g.moveTo(w - 110, h - 30); g.lineTo(w - 30, h - 30); g.stroke();
}, 256, 320);
// ceasefire document + stamp (ceasefire / holds) — on the evidence table
const ceaseDocG = new THREE.Group(); ceaseDocG.position.set(-4.5, 0.8, -1.0); office3dR.group.add(ceaseDocG); ceaseDocG.visible = false;
var ceaseStamp, ceaseCheck;
{
  const doc = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.68), new THREE.MeshStandardMaterial({ map: docTex('CEASEFIRE', '10 MAY 2025', 7), side: THREE.DoubleSide }));
  doc.rotation.x = -Math.PI / 2; ceaseDocG.add(doc);
  // stamp: handle + base, drops onto the document at "ceasefire." (f776)
  ceaseStamp = new THREE.Group(); ceaseStamp.position.set(0.1, 0.5, 0.1); ceaseDocG.add(ceaseStamp);
  add(new THREE.CylinderGeometry(0.09, 0.11, 0.06, 14), toon({ color: '#a03030' }), 0, 0.03, 0, ceaseStamp);
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8), toon({ color: '#6a4a2e' }), 0, 0.13, 0, ceaseStamp);
  add(new THREE.SphereGeometry(0.045, 10, 8), toon({ color: '#a03030' }), 0, 0.22, 0, ceaseStamp);
  // green check stamp — a green check drawn on a small card, appears in 'holds'
  ceaseCheck = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: labelTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#2fa36b'; g.lineWidth = 26; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(48, 140); g.lineTo(108, 200); g.lineTo(210, 60); g.stroke();
  }, 256, 256), transparent: true, side: THREE.DoubleSide }));
  ceaseCheck.rotation.x = -Math.PI / 2; ceaseCheck.position.set(-0.15, 0.02, -0.15); ceaseDocG.add(ceaseCheck);
  ceaseCheck.visible = false;
}
// wall clock WITH hands (local 0, 2.6, -5.86) — hands spin in 'hourslater'.
// (x=0: the free wall space between the -3.2 window and the 2.2 whiteboard)
const clockG = new THREE.Group(); clockG.position.set(0, 2.6, -5.86); office3dR.group.add(clockG); clockG.visible = false;
var clockHandM, clockHandH;
{
  const face = add(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 32), toon({ color: '#f7f1de' }), 0, 0, 0, clockG, { cast: false });
  face.rotation.x = Math.PI / 2;
  const rim = add(new THREE.TorusGeometry(0.5, 0.04, 8, 32), toon({ color: '#2a2a2a' }), 0, 0, 0.04, clockG, { cast: false });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    add(tbox(0.03, 0.09, 0.02, 1), toon({ color: '#2a2a2a' }), Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0.04, clockG, { cast: false }).rotation.z = -a;
  }
  clockHandM = add(tbox(0.03, 0.38, 0.015, 1), toon({ color: '#2a2a2a' }), 0, 0.05, 0.05, clockG, { cast: false });
  clockHandH = add(tbox(0.035, 0.26, 0.015, 1), toon({ color: '#2a2a2a' }), 0.05, 0.05, 0.05, clockG, { cast: false });
  clockHandM.geometry.translate(0, 0.19, 0); clockHandH.geometry.translate(0, 0.13, 0);
  clockHandM.position.set(0, 0, 0.05); clockHandH.position.set(0, 0, 0.05);
}
// gavel + sound block + court document (hague / youcannot / saidno)
const gavelG = new THREE.Group(); gavelG.position.set(-4.5, 0.8, -1.0); office3dR.group.add(gavelG); gavelG.visible = false;
var gavelHead, courtDoc, xStamp;
{
  const doc = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.68), new THREE.MeshStandardMaterial({ map: docTex('THE HAGUE', 'COURT RULING', 7), side: THREE.DoubleSide }));
  doc.rotation.x = -Math.PI / 2; doc.position.set(-0.35, 0.01, 0); gavelG.add(doc);
  courtDoc = doc;
  // sound block + gavel head on a handle; the head rotates down to strike at "ruled" (f1322)
  add(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 16), toon({ color: '#6a4a2e' }), 0.45, 0.03, 0, gavelG);
  gavelHead = new THREE.Group(); gavelHead.position.set(0.45, 0.05, 0); gavelG.add(gavelHead);
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 10), toon({ color: '#6a4a2e' }), 0, 0.15, 0, gavelHead).rotation.z = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 12), toon({ color: '#4a3220' }), 0.18, 0.15, 0, gavelHead).rotation.z = Math.PI / 2;
  // red X stamp — two crossed red bars, drops onto the court document at "cannot." (f1352)
  xStamp = new THREE.Group(); xStamp.position.set(-0.35, 0.5, 0); gavelG.add(xStamp); xStamp.visible = false;
  for (const rz of [Math.PI / 4, -Math.PI / 4]) {
    const bar = add(tbox(0.4, 0.06, 0.02, 1), toon({ color: '#c03028' }), 0, 0, 0, xStamp, { cast: false });
    bar.rotation.z = rz;
  }
}
// warhead columns on the evidence table: 19 missiles (India) + 17 (Pakistan)
// Each missile = body cylinder + nose cone, ~0.32 m tall, in a grid on the table.
const mkMissile = (parent, x, z) => {
  const g = new THREE.Group(); g.position.set(x, 0.8, z); parent.add(g);
  add(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 10), toon({ color: '#8a8f96' }), 0, 0.12, 0, g, { cast: false });
  add(new THREE.ConeGeometry(0.045, 0.1, 10), toon({ color: '#c03028' }), 0, 0.29, 0, g, { cast: false });
  add(tbox(0.1, 0.02, 0.02, 1), toon({ color: '#5a5f66' }), 0, 0.02, 0, g, { cast: false });
  return g;
};
const warIndiaG = new THREE.Group(); warIndiaG.position.set(-4.5, 0, -1.0); office3dR.group.add(warIndiaG); warIndiaG.visible = false;
{
  for (let i = 0; i < 19; i++) { const r = Math.floor(i / 5), c = i % 5; mkMissile(warIndiaG, -0.55 + c * 0.2, -0.5 + r * 0.22); }
}
const warPakG = new THREE.Group(); warPakG.position.set(-4.5, 0, -1.0); office3dR.group.add(warPakG); warPakG.visible = false;
{
  for (let i = 0; i < 17; i++) { const r = Math.floor(i / 5), c = i % 5; mkMissile(warPakG, 0.05 + c * 0.2, -0.5 + r * 0.22); }
}
// SIPRI yearbook (sipri) — closed book, cover carries the title (in-world text)
const sipriG = new THREE.Group(); sipriG.position.set(-4.5, 0.8, -1.0); office3dR.group.add(sipriG); sipriG.visible = false;
{
  add(tbox(0.5, 0.09, 0.38, 1), toon({ color: '#2a3a5a' }), 0, 0.05, 0, sipriG);
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), new THREE.MeshBasicMaterial({ map: labelTex((g, w, h) => {
    g.fillStyle = '#2a3a5a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f2c230'; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#f7f1de'; g.font = '900 34px Arial'; g.textAlign = 'center';
    g.fillText('SIPRI', w / 2, h / 2 - 30); g.fillText('YEARBOOK', w / 2, h / 2 + 8);
    g.fillStyle = '#f2c230'; g.font = '900 30px Arial'; g.fillText('2026', w / 2, h / 2 + 48);
  }, 256, 192) }));
  cover.rotation.x = -Math.PI / 2; cover.position.set(0, 0.1, 0); sipriG.add(cover);
}

// ---------- SEA (-90,0,0): painted night sea + warship + patrol boat ----------
// Sea shader (from #23): animated noise water with glint streaks.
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
      float n = noise(p) * .6 + noise(p*2.3 + 7.) * .4;
      vec3 c = mix(deep, shal, .35 + .4*n);
      float streak = smoothstep(.80, .86, noise(vW.xz*vec2(5.0, 2.0) + vec2(0., -t*.6))); // FIX v2: was vec2(1.8,.6) + (.72,.78) — the glint rendered as giant pale landmasses
      c = mix(c, glint, streak*.35);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const sea = new THREE.Group(); sea.position.set(-90, 0, 0); world.add(sea);
var patrolBoat, splashG;
{
  const water = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(0, 0, -12);
  water.userData.nd = waterNd; water.receiveShadow = false; sea.add(water);
  const shipM = toon({ color: '#6a7078' }), shipDark = toon({ color: '#3a3f46' }), boatM = toon({ color: '#4a6a5a' }); // FIX v2: hulls were #5a5f66 — flat near-black boxes on screen
  const warship = (x, z, rot) => {
    const g = new THREE.Group(); g.position.set(x, 0.15, z); g.rotation.y = rot; g.scale.setScalar(0.8); sea.add(g); // FIX v2: 0.8 scale — 6.5 m hull overflowed the 9:16 frame
    add(tbox(6.5, 1.1, 1.9, 2), shipM, 0, 0.55, 0, g);
    add(tbox(1.6, 1.1, 1.3, 1), shipDark, -0.8, 1.6, 0, g);
    add(tbox(0.9, 0.7, 1.0, 1), shipM, 1.4, 1.45, 0, g);
    add(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 8), shipDark, 2.2, 1.9, 0, g);
    add(tbox(0.25, 0.9, 0.25, 1), shipDark, -2.6, 1.6, 0, g);
    // FIX v2: bridge windows + flag + wake — the hulls read as featureless boxes
    add(tbox(1.2, 0.25, 0.06, 1), toon({ color: '#ffd970' }), -0.8, 1.75, 0.68, g, { cast: false });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ color: '#c03028', side: THREE.DoubleSide }));
    fl.position.set(2.2, 2.7, 0); g.add(fl);
    const wk = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.6), new THREE.MeshBasicMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.35, depthWrite: false }));
    wk.rotation.x = -Math.PI / 2; wk.position.set(-4.2, -0.1, 0); g.add(wk);
    return g;
  };
  warship(-2, -12, 0.15); // INS Kolkata stand-in (generic grey destroyer, no name)
  // patrol boat (smaller, green-grey) — sails toward the destroyer and collides
  patrolBoat = new THREE.Group(); patrolBoat.position.set(3, 0.15, -16); patrolBoat.rotation.y = -0.5; patrolBoat.scale.setScalar(0.85); sea.add(patrolBoat); // FIX v2: 0.85 scale
  add(tbox(3.2, 0.8, 1.2, 1), boatM, 0, 0.4, 0, patrolBoat);
  add(tbox(1.0, 0.7, 0.9, 1), shipDark, -0.4, 1.1, 0, patrolBoat);
  add(new THREE.CylinderGeometry(0.05, 0.06, 1.0, 8), shipDark, 0.9, 1.2, 0, patrolBoat);
  // FIX v2: windows + flag + wake on the patrol boat too
  add(tbox(0.7, 0.2, 0.06, 1), toon({ color: '#ffd970' }), -0.4, 1.2, 0.48, patrolBoat, { cast: false });
  {
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshBasicMaterial({ color: '#2fa36b', side: THREE.DoubleSide }));
    fl.position.set(0.9, 1.8, 0); patrolBoat.add(fl);
    const wk = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshBasicMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.35, depthWrite: false }));
    wk.rotation.x = -Math.PI / 2; wk.position.set(-2.4, -0.1, 0); patrolBoat.add(wk);
  }
  // splash burst at the impact point (-1, -12.5) — scales in with splashK (16 frames)
  splashG = new THREE.Group(); splashG.position.set(-0.5, 0.15, -13.4); sea.add(splashG); splashG.visible = false; // FIX v3: was (-1, 0.3, -12.5) — inside the warship's hull; now just south of the hull at the waterline, where the boat's stern meets it
  const spM = new THREE.MeshBasicMaterial({ color: '#e8f4f8' });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const s = add(new THREE.SphereGeometry(0.32 + (i % 3) * 0.12, 8, 6), spM, Math.cos(a) * 0.9, 0.25 + (i % 4) * 0.3, Math.sin(a) * 0.9, splashG, { cast: false }); // FIX v4: reverted to v2 radii/spread — v3 (r 0.5–0.8, spread 1.2, scale ×2.0) filled the whole frame and hid both ships
    s.userData.a = a;
  }
  // buoys
  for (const [x, z] of [[-6, -4], [5, -6], [-3, -14]])
    add(new THREE.ConeGeometry(0.35, 0.7, 8), toon({ color: '#e8641e' }), x, 0.35, z, sea);
  // distant dark coastline silhouette — FIX v2: was #0e1420, a harsh black band
  add(tbox(60, 1.8, 2, 2), toon({ color: '#2a3648' }), 0, 0.8, -42, sea, { cast: false });
}

// ---------- BORDER (90,0,0): painted border post + valley + gate + fence ----------
// Camera looks -z from z~4. Centre aisle x -0.75..+0.75 is the safe zone.
const border = new THREE.Group(); border.position.set(90, 0, 0); world.add(border);
var borderCalApr, borderCalOct, borderCalPages = [], touristsG, touristMarker;
var truckG, planeG, jetsG, dronesG, missileG, shellG, rifleG, flashG, closedSign;
{
  const gnd = add(new THREE.PlaneGeometry(46, 30), M.dirt, 0, 0, -2, border, { cast: false }); gnd.rotation.x = -Math.PI / 2;
  const grassP = add(new THREE.PlaneGeometry(46, 10), M.grass, 0, 0.01, -14, border, { cast: false }); grassP.rotation.x = -Math.PI / 2;
  // mountains behind (north)
  const rh = P.rng(7);
  for (let i = 0; i < 7; i++) { const h = add(new THREE.SphereGeometry(14 + rh() * 10, 16, 10), i % 2 ? M.hill : M.hillFar, -36 + i * 12, -4, -24 - rh() * 4, border, { cast: false }); h.scale.y = 0.45; }
  for (const [x, h] of [[-8, 9], [2, 11], [10, 8]]) {
    const m = add(new THREE.ConeGeometry(4.5, h, 8), M.mount, x, h / 2 - 0.5, -20, border, { cast: false });
    const sn = add(new THREE.ConeGeometry(1.6, h * 0.3, 8), M.snow, x, h - 0.5 - h * 0.15, -20, border, { cast: false });
  }
  // fence along z=-2: posts + two rails + wire
  const fenceM = toon({ color: '#5a5a57' });
  for (let x = -12; x <= 12; x += 2) add(tbox(0.12, 1.6, 0.12, 1), fenceM, x, 0.8, -2, border);
  for (const y of [0.6, 1.4]) add(tbox(24.5, 0.08, 0.08, 1), fenceM, 0, y, -2, border);
  const wire = add(new THREE.PlaneGeometry(24, 1.2), new THREE.MeshBasicMaterial({ color: '#8a8a86', transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, 1.0, -2, border, { cast: false });
  // gate at x=0: two tall posts + barrier arm (DOWN — the border is closed) + signs
  for (const x of [-1.6, 1.6]) add(tbox(0.25, 2.4, 0.25, 1), toon({ color: '#8a6a4a' }), x, 1.2, -2, border);
  const arm = add(tbox(3.4, 0.12, 0.12, 1), toon({ color: '#c03028' }), 0, 1.05, -2, border);
  add(tbox(0.5, 0.12, 0.13, 1), toon({ color: '#f7f1de' }), -0.8, 1.05, -2, border, { cast: false });
  add(tbox(0.5, 0.12, 0.13, 1), toon({ color: '#f7f1de' }), 0.8, 1.05, -2, border, { cast: false });
  const wagah = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshBasicMaterial({ map: textTex('WAGAH', '#2b2b33', '#f7f1de', 64, 512, 128) }));
  wagah.position.set(0, 2.6, -1.98); border.add(wagah);
  closedSign = new THREE.Group(); closedSign.position.set(0, 1.7, -1.95); border.add(closedSign); closedSign.visible = false;
  {
    add(tbox(1.2, 0.6, 0.05, 1), toon({ color: '#a32e2e' }), 0, 0, 0, closedSign, { cast: false });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.5), new THREE.MeshBasicMaterial({ map: textTex('CLOSED', '#f7f1de', '#a32e2e', 64, 512, 128) }));
    face.position.set(0, 0, 0.03); closedSign.add(face);
  }
  // watchtower (left, -6, -6): 4 legs + cabin + roof
  const tower = new THREE.Group(); tower.position.set(-6, 0, -6); border.add(tower);
  for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]])
    add(new THREE.CylinderGeometry(0.09, 0.12, 4.5, 8), toon({ color: '#7a7a76' }), x, 2.25, z, tower);
  add(tbox(2.4, 0.25, 2.4, 1), toon({ color: '#8a8f9a' }), 0, 4.6, 0, tower);
  add(tbox(2.0, 1.4, 2.0, 1), toon({ color: '#6a7a8a' }), 0, 5.4, 0, tower);
  add(tbox(2.4, 0.2, 2.4, 1), toon({ color: '#5a3a24' }), 0, 6.2, 0, tower);
  // border post building (right, 6, -5): walls + roof + door + window
  const post = new THREE.Group(); post.position.set(6, 0, -5); border.add(post);
  add(tbox(4.2, 3.0, 0.3, 2), M.plaster, 0, 1.5, 0, post, { cast: false });
  add(tbox(4.4, 0.25, 0.5, 2), M.roof, 0, 3.1, 0, post);
  add(tbox(1.1, 2.0, 0.12, 1), M.door, 0, 1.0, 0.18, post);
  for (const x of [-1.4, 1.4]) add(tbox(0.9, 0.9, 0.08, 1), M.window, x, 1.9, 0.18, post, { cast: false });
  // calendar board on a stand (-3, -1): APR 22 + OCT versions, 4 flipping pages
  // FIX v2: board was at z -3, BEHIND the fence — the wire plane + rail crossed the
  // calendar and half-hid the circled 22 (f0310/f0580). Now on the camera side of the fence.
  const calBoard = (month, day, year) => {
    const g = new THREE.Group(); g.position.set(-3, 0, -1); border.add(g); g.visible = false;
    add(tbox(1.1, 1.4, 0.06, 1), toon({ color: '#8a6a4a' }), 0, 1.5, 0, g, { cast: false });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.24), new THREE.MeshStandardMaterial({ map: mapCalTex(month, day, year) }));
    face.position.set(0, 1.5, 0.04); g.add(face);
    for (const lx of [-0.4, 0.4]) add(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), toon({ color: '#5a5a57' }), lx, 0.5, 0, g);
    return g;
  };
  borderCalApr = calBoard('APRIL', 22, 2025); // FIX v2: was 2026 — the attack was 22 Apr 2025
  borderCalOct = calBoard('OCTOBER', 0, 2026); // Oct 2026 is correct (BSF shooting 2 Oct 2026)
  for (let i = 0; i < 4; i++) {
    const pg = new THREE.Group(); pg.position.set(-3, 2.12, -0.94); border.add(pg); pg.visible = false;
    // FIX v2: the flipping page was a DoubleSide calendar texture — its back showed
    // MIRRORED text (f0580). Now a cream page box + front-only calendar face.
    add(tbox(1.0, 1.24, 0.02, 1), toon({ color: '#f7f1de' }), 0, -0.62, 0, pg, { cast: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.22), new THREE.MeshStandardMaterial({ map: mapCalTex('APRIL', 22, 2025) }));
    m.position.set(0, -0.62, 0.012); pg.add(m); borderCalPages.push(pg);
  }
  // valley path into the mountains (Kashmir) + 26 tourist figures + red marker
  const path = add(new THREE.PlaneGeometry(2.0, 14), M.dirt, -2, 0.01, -9, border, { cast: false }); path.rotation.x = -Math.PI / 2;
  touristsG = new THREE.Group(); touristsG.position.set(-2, 0, -10); border.add(touristsG); touristsG.visible = false;
  {
    const tr = P.rng(26);
    const cols = ['#c25a7a', '#4f7fb8', '#d9a441', '#5d8a3a', '#3f6a6f', '#b8322f', '#7a6a8a'];
    const skins = ['#f5c9a0', '#c99067', '#ecd0b6'];
    for (let i = 0; i < 26; i++) {
      // FIX v2: wider stagger (was 0.45 x 0.55 — back rows hid behind front rows, ~16 heads visible)
      const x = (i % 5) * 0.55 - 1.1 + (tr() - 0.5) * 0.2, z = Math.floor(i / 5) * 0.7 - 1.6 + (tr() - 0.5) * 0.2;
      const fig = new THREE.Group(); fig.position.set(x, 0, z); touristsG.add(fig);
      add(new THREE.CylinderGeometry(0.13, 0.16, 0.62, 8), toon({ color: cols[Math.floor(tr() * cols.length)] }), 0, 0.31, 0, fig, { cast: false });
      add(new THREE.SphereGeometry(0.12, 10, 8), toon({ color: skins[Math.floor(tr() * skins.length)] }), 0, 0.74, 0, fig, { cast: false });
      const hr = add(new THREE.SphereGeometry(0.125, 10, 8), toon({ color: '#2b211c' }), 0, 0.78, 0, fig, { cast: false });
      hr.scale.set(1, 0.7, 1);
    }
  }
  // FIX v2: bushes + grass tufts on the valley sides — the hill behind the tourists was one flat green sheet
  for (const [x, z, s] of [[-5.5, -8, 0.9], [-4.2, -12.5, 1.2], [1.5, -13, 1.0], [3.0, -9, 0.8], [-6.0, -11, 0.7], [0.5, -7.5, 0.6]]) {
    add(new THREE.SphereGeometry(0.5 * s, 10, 8), toon({ color: '#3a6a2a' }), x, 0.3 * s, z, border, { cast: false }).scale.y = 0.7;
  }
  for (const [x, z] of [[-4.5, -7], [-1, -13.5], [2.5, -11], [-5, -13], [0, -8.5], [3.5, -12]]) {
    add(new THREE.ConeGeometry(0.18, 0.55, 6), toon({ color: '#4a7a2a' }), x, 0.27, z, border, { cast: false });
  }
  touristMarker = new THREE.Group(); touristMarker.position.set(-2, 0, -10); border.add(touristMarker); touristMarker.visible = false;
  {
    add(new THREE.ConeGeometry(0.22, 0.6, 8), toon({ color: '#c03028' }), 0, 1.3, 0, touristMarker);
    add(new THREE.SphereGeometry(0.2, 10, 8), toon({ color: '#c03028' }), 0, 1.7, 0, touristMarker);
  }
  // cargo truck at the gate (trade) — cab + cargo box + wheels, turned away
  // FIX v2: was at (0.5, 0, 1.5) with the camera 2.5 m from its corner — the cargo box
  // filled the frame as a flat wall (f0980). Now at the gate, camera pulled back (story.js).
  truckG = new THREE.Group(); truckG.position.set(-2.0, 0, -0.5); truckG.rotation.y = 0.3; border.add(truckG); truckG.visible = false; // FIX v3: x -0.5→-2.0 — the truck's cargo box swallowed the CLOSED sign (sign at local x 0, z -1.95 sat inside the box)
  {
    add(tbox(1.9, 1.6, 2.6, 1), toon({ color: '#8a8a86' }), 0, 1.3, -0.8, truckG);
    add(tbox(1.8, 1.0, 1.4, 1), toon({ color: '#2a6a7a' }), 0, 0.7, 1.4, truckG);
    add(tbox(1.6, 0.6, 0.1, 1), toon({ color: '#2b2430' }), 0, 1.0, 2.12, truckG, { cast: false });
    for (const [x, z] of [[-0.85, 1.8], [0.85, 1.8], [-0.85, -1.6], [0.85, -1.6]]) {
      const w = add(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 12), toon({ color: '#1a1a1a' }), x, 0.34, z, truckG); w.rotation.z = Math.PI / 2;
    }
  }
  // plane in the sky (airspace) — banks away from the border
  planeG = new THREE.Group(); planeG.position.set(0, 6, -10); border.add(planeG); planeG.visible = false;
  {
    add(new THREE.CylinderGeometry(0.25, 0.25, 3.2, 10), toon({ color: '#e8e2d0' }), 0, 0, 0, planeG).rotation.x = Math.PI / 2;
    add(tbox(4.2, 0.08, 1.0, 1), toon({ color: '#c03028' }), 0, 0, 0, planeG, { cast: false });
    add(tbox(1.2, 0.08, 0.7, 1), toon({ color: '#c03028' }), 0, 0, -1.7, planeG, { cast: false });
    add(new THREE.ConeGeometry(0.25, 0.6, 10), toon({ color: '#c03028' }), 0, 0, 1.9, planeG).rotation.x = Math.PI / 2;
    // FIX v2: cockpit windows + wing engines — the fuselage read as a blank tube
    add(tbox(0.3, 0.12, 0.25, 1), toon({ color: '#2b2b33' }), 0, 0.1, 1.55, planeG, { cast: false });
    for (const sx of [-1, 1]) {
      add(tbox(0.5, 0.1, 0.5, 1), toon({ color: '#2b2b33' }), sx * 0.9, -0.12, 0.3, planeG, { cast: false });
      const e = add(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8), toon({ color: '#8a8f96' }), sx * 0.9, -0.2, 0.3, planeG, { cast: false }); e.rotation.x = Math.PI / 2;
    }
  }
  // two jets (jets shot) — delta wings, fly across the sky above the fence
  // FIX v2: lighter grey + closer path (were dark #5a5f66 crosses, 12 m out, read as black silhouettes)
  jetsG = new THREE.Group(); border.add(jetsG); jetsG.visible = false;
  {
    for (const dz of [-1.2, 1.2]) {
      const jet = new THREE.Group(); jet.position.set(0, 4, -7 + dz); jetsG.add(jet);
      add(new THREE.ConeGeometry(0.18, 1.0, 8), toon({ color: '#7a8089' }), 0, 0, 0.5, jet).rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.16, 0.16, 1.6, 8), toon({ color: '#7a8089' }), 0, 0, -0.5, jet).rotation.x = Math.PI / 2;
      add(tbox(2.2, 0.06, 0.7, 1), toon({ color: '#7a8089' }), 0, 0, -0.6, jet, { cast: false });
    }
  }
  // missile streaks + drones + shell puffs (war shot) — gated, animated by worldState
  // FIX v2: missiles were 0.08 m white threads at 12 m (invisible; one read as a floating "!");
  // now 0.16 m with smoke trails, closer (z -6..-7). Drones 1.5x, closer. Shell puffs 1.1 m, closer, faster.
  missileG = new THREE.Group(); border.add(missileG); missileG.visible = false;
  {
    for (const [x, y, z] of [[-1.5, 4.5, -8], [0, 4.75, -9], [1.5, 4.7, -8]]) { // FIX v4: z -5/-6→-8/-9 (further — v3 missiles read as giant boxes at 10 m), y up into the sky
      const mg = new THREE.Group(); mg.position.set(x, y, z); missileG.add(mg);
      const m = add(tbox(0.16, 0.16, 1.8, 1), new THREE.MeshBasicMaterial({ color: '#2a2e33' }), 0, 0, 0, mg, { cast: false });
      m.rotation.x = 0.4;
      add(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff8c2a' }), 0, 0, 1.05, mg, { cast: false }); // orange flame at the tail
      const tr = add(tbox(0.25, 0.25, 2.0, 1), new THREE.MeshBasicMaterial({ color: '#c8c8c8', transparent: true, opacity: 0.4 }), 0, 0, 1.8, mg, { cast: false }); // FIX v4: trail 0.4→0.25 wide, opacity 0.7→0.4 — v3 trail read as a solid box
      tr.rotation.x = 0.4;
    }
  }
  dronesG = new THREE.Group(); border.add(dronesG); dronesG.visible = false;
  {
    for (const [x, y, z] of [[-1.2, 3.0, -4], [0.5, 3.4, -4], [1.2, 2.8, -4]]) { // FIX v4: z -2.5→-4 (v3 drones were huge + clipped at the frame edges), x ±1.8→±1.2
      const d = new THREE.Group(); d.position.set(x, y, z); d.scale.setScalar(1.5); dronesG.add(d);
      add(tbox(0.4, 0.1, 0.4, 1), toon({ color: '#3a3f46' }), 0, 0, 0, d, { cast: false });
      for (const [rx, rz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) {
        const r = add(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 10), toon({ color: '#8a8f96' }), rx, 0.06, rz, d, { cast: false });
      }
    }
  }
  shellG = new THREE.Group(); border.add(shellG); shellG.visible = false;
  {
    for (const [x, z] of [[-1.5, -6], [0.5, -7], [1.8, -6]]) { // FIX v3: x ±4/5→±1.8 (outside the fov), z -8/-9→-6/-7 (closer)
      const p = add(new THREE.SphereGeometry(0.75, 10, 8), new THREE.MeshBasicMaterial({ color: '#d8cbb0', transparent: true, opacity: 0.85 }), x, 1.5, z, shellG, { cast: false }); // FIX v4: r 1.1→0.75 + semi-transparent — v3 puffs read as solid tan boulders filling the jets frame
      p.scale.setScalar(0.01);
    }
  }
  // rifle + muzzle flash (shooting shot) — at the guard's position (camera side of fence now)
  rifleG = new THREE.Group(); rifleG.position.set(-1.5, 1.0, -0.6); border.add(rifleG); rifleG.visible = false; // FIX v2: was z -2.6 (behind the fence with the guard)
  {
    add(tbox(0.06, 0.06, 1.1, 1), toon({ color: '#2a2a2a' }), 0, 0, 0, rifleG, { cast: false });
    add(tbox(0.05, 0.12, 0.3, 1), toon({ color: '#6a4a2e' }), 0, -0.04, 0.25, rifleG, { cast: false });
  }
  flashG = new THREE.Group(); flashG.position.set(-1.5, 1.05, -1.2); border.add(flashG); flashG.visible = false; // FIX v2: was z -3.2
  {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe9a8' }));
    flashG.add(fl);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ color: '#ffcf4a', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
    gl.rotation.y = 0.5; flashG.add(gl);
  }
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
  maproom.visible = S.set === 'maproom';
  sea.visible = S.set === 'sea';
  border.visible = S.set === 'border';
  office3dR.group.visible = is3d && S.set === 'off3d';
  scene.environment = is3d ? (window.__envTex || null) : null;
  const night = S.set === 'sea';
  for (const c of clouds) c.material.color.set(night ? '#4a5068' : '#ffffff');
  waterU.t.value = f / 30;
  // sun shafts are wide-shot dressing only — #25's office shots are all
  // close-ups, so the shafts stay off for the whole office set.
  const shaftsOn = S.set !== 'off3d';
  (office3dR.shafts || []).forEach((m) => { m.visible = shaftsOn; });
  // --- map table ---
  // warhead cones scale in staggered in the hook (gridK) — base stays on the
  // territory surface (cone is 0.30 tall, centred at 0.95 + 0.15k). FIX v2: was 0.12 (0.24 cone).
  warCones.forEach((c, i) => {
    const k = Math.max(0, Math.min(1, S.gridK * 1.5 - i / 36));
    c.scale.setScalar(Math.max(0.01, k));
    c.position.y = 0.95 + 0.15 * Math.max(0.01, k);
  });
  // Kashmir pin: upright except in 'accident'/'mistake', where it topples.
  const pinFall = S.id === 'accident' ? S.pinK : S.id === 'mistake' ? S.pinK2 : 0;
  kashPin.rotation.x = pinFall * 1.4;
  kashPin.rotation.z = pinFall * 0.3;
  // Srinagar flash (srinagar shot): scales in on "explosions" (f829–849).
  srinFlash.visible = S.id === 'srinagar';
  srinFlash.scale.setScalar(0.01 + S.srinK * 0.99);
  // three flashpoints accumulate from their words and stay lit (attack f2260,
  // collision f2290, shooting f2335) — the map gathers the three sparks.
  const FLASH_AT = [2260, 2290, 2335];
  flashPts.forEach((g, i) => {
    g.visible = f >= FLASH_AT[i];
    if (g.visible) { const p = 1 + 0.25 * Math.sin((f - FLASH_AT[i]) * 0.25); g.scale.setScalar(Math.max(0.6, p)); }
  });
  // 4-day strip: blocks turn gold in sequence from "four days" (f2386).
  dayBlocks.forEach((b, i) => { b.material.color.set(S.dayK > i / 4 ? '#f2c230' : '#f7f1de'); });
  // declaration paper slides off the table + falls to the floor (nodeclare).
  declarePaper.visible = S.id === 'nodeclare';
  declarePaper.position.x = 0.9 + S.paperK * 0.8;
  declarePaper.position.y = 0.96 - S.paperK * 0.9;
  declarePaper.rotation.y = S.paperK * 0.8;
  // treaty scroll lifts and hangs in the air — "suspended" (treaty).
  treatyScroll.visible = S.id === 'treaty';
  treatyScroll.position.y = 0.96 + S.treatyK * 0.5;
  treatyScroll.rotation.x = S.treatyK * 0.3;
  // plan paper swept off the table at "plan." (notplan).
  planPaper.visible = S.id === 'notplan';
  planPaper.position.x = -0.7 - S.sweepK * 0.8;
  planPaper.position.y = 0.96 - S.sweepK * 0.9;
  planPaper.rotation.y = -S.sweepK * 0.8;
  mapPhone.visible = S.id === 'comment';
  mapCalMay.visible = S.id === 'may10';
  // --- office props ---
  ceaseDocG.visible = S.id === 'ceasefire' || S.id === 'holds';
  ceaseStamp.position.y = 0.5 - S.stampK * 0.45; // lands on "ceasefire." (f776)
  ceaseCheck.visible = S.id === 'holds' && S.checkK > 0;
  ceaseCheck.scale.setScalar(Math.max(0.01, S.checkK));
  clockG.visible = S.id === 'hourslater';
  if (S.id === 'hourslater') {
    clockHandM.rotation.z = -S.clockK * Math.PI * 2 * 3; // minute hand: 3 turns
    clockHandH.rotation.z = -S.clockK * Math.PI * 2 * 0.5;
  }
  gavelG.visible = S.id === 'hague' || S.id === 'youcannot' || S.id === 'saidno';
  gavelHead.rotation.z = (1 - S.gavelK) * 0.9; // strikes on "ruled:" (f1322–1326)
  xStamp.visible = S.id === 'youcannot';
  xStamp.position.y = 0.5 - S.xK * 0.45; // drops on "cannot." (f1352)
  if (S.id === 'saidno') { // court document slides off the table + falls
    courtDoc.position.x = -0.35 - S.slideK * 0.8;
    courtDoc.position.y = 0.01 - S.slideK * S.slideK * 0.75;
  } else { courtDoc.position.x = -0.35; courtDoc.position.y = 0.01; }
  warIndiaG.visible = S.id === 'india190' || S.id === 'pak170';
  warPakG.visible = S.id === 'india190' || S.id === 'pak170';
  sipriG.visible = S.id === 'sipri';
  // --- sea ---
  // patrol boat sails from (3, -16) to the destroyer (-0.5, -12.8) and touches
  // at "collided" (f1539), then drifts back 0.3 m after the impact.
  const boatK = Math.max(0, Math.min(1, (f - 1421) / (1539 - 1421)));
  patrolBoat.position.x = 3 - boatK * 3.5 + Math.max(0, S.impactK) * 0.3;
  patrolBoat.position.z = -16 + boatK * 3.2;
  patrolBoat.rotation.y = -0.5 + boatK * 0.35;
  splashG.visible = S.id === 'collision' && S.splashK > 0;
  splashG.scale.setScalar(Math.max(0.01, S.splashK * 1.0)); // FIX v4: was ×2.0 — the burst hid both ships; ×1.0 with the 9-frame ramp is ~40% of frame width at f1545
  // --- border ---
  borderCalApr.visible = S.id === 'april' || S.id === 'fourdays';
  borderCalOct.visible = S.id === 'october';
  borderCalPages.forEach((pg, i) => {
    const k = Math.max(0, Math.min(1, S.calK * 2.2 - i * 0.6)); pg.rotation.x = -k * Math.PI;
    pg.visible = S.id === 'fourdays';
  });
  touristsG.visible = S.id === 'kashmir';
  touristMarker.visible = S.id === 'kashmir' && f >= 402; // appears on "26" (f402)
  truckG.visible = S.id === 'trade';
  closedSign.visible = S.id === 'trade' || S.id === 'borderclosed';
  planeG.visible = S.id === 'airspace';
  if (S.id === 'airspace') { // plane banks away from the border
    planeG.position.x = -2 + S.planeK * 5;
    planeG.position.y = 6 - S.planeK * 0.5;
    planeG.rotation.z = -S.planeK * 0.5;
  }
  jetsG.visible = S.id === 'jets';
  if (S.id === 'jets') jetsG.children.forEach((jet, i) => { jet.position.x = -8 + S.jetK * 16; });
  missileG.visible = S.id === 'war';
  if (S.id === 'war') missileG.children.forEach((m, i) => { m.position.z = -8 - S.missileK * 1.0 - i * 0.3; m.position.y = 4.5 + i * 0.25 - S.missileK * 0.2; }); // FIX v4: base was z -5, y 3.5 — too close, too low
  dronesG.visible = S.id === 'war';
  if (S.id === 'war') dronesG.children.forEach((d, i) => { d.position.y = 2.8 + i * 0.3 + Math.sin(f * 0.3 + i * 2.1) * 0.1; }); // FIX v2: base was 3.0
  shellG.visible = S.id === 'war' || S.id === 'jets';
  shellG.children.forEach((p, i) => {
    const k = S.id === 'war' ? Math.max(0, Math.min(1, S.shellK * 3 - i * 0.4)) // FIX v2: was *2 - i*0.3 — puffs stayed tiny through the shot
      : S.id === 'jets' ? Math.max(0, Math.min(1, S.bombK * 3 - i * 0.4)) : 0;
    p.scale.setScalar(Math.max(0.01, k));
  });
  rifleG.visible = S.id === 'shooting';
  if (S.id === 'shooting') rifleG.rotation.x = (1 - S.rifleK) * 0.6; // raises to level by "shot" (f1715)
  flashG.visible = S.id === 'shooting' && S.muzzleK > 0; // muzzle flash f1715–1724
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
  await layoutOffice(put, office3dR);
  window.__envTex = await setupRoomLight(renderer, scene, office3dR.group, { z: 0, fy: 0 });
  scene.environment = null; // worldState() toggles it per shot
}
window.ready = true;

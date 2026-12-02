import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';
import { buildRoom, layoutOffice, layoutHome, makePropLoader, setupRoomLight } from './sets3d.js';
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

// ---------- PARK (0,0,0): painted summer park ----------
// Camera looks -z from z~4. Centre aisle x -0.75..+0.75 is the safe zone.
const park = new THREE.Group(); park.position.set(0, 0, 0); world.add(park);
{
  const gnd = add(new THREE.PlaneGeometry(90, 60), M.grass, 0, 0, -8, park, { cast: false }); gnd.rotation.x = -Math.PI / 2;
  const path = add(new THREE.PlaneGeometry(2.2, 40), M.dirt, -1.5, 0.01, -6, park, { cast: false }); path.rotation.x = -Math.PI / 2;
  const rh = P.rng(7);
  for (let i = 0; i < 9; i++) { const h = add(new THREE.SphereGeometry(16 + rh() * 12, 16, 10), i % 2 ? M.hill : M.hillFar, -44 + i * 11, -5, -30 - rh() * 8, park, { cast: false }); h.scale.y = 0.4; }
  cypress(park, -6, -6, 8); cypress(park, -8, -2, 6); pine(park, 6.5, -7, 7); pine(park, 8, -3, 5); cypress(park, -3.5, -10, 7);
  for (let i = 0; i < 14; i++) { const b = add(new THREE.SphereGeometry(0.7 + rh() * 0.6, 10, 8), M.bush, -12 + rh() * 24, 0.25, -14 + rh() * 16, park); b.scale.y = 0.7; }
  // flowers
  for (let i = 0; i < 24; i++) {
    const x = -9 + rh() * 18, z = -12 + rh() * 14, c = ['#e84a6a', '#f2c230', '#ffffff', '#e87ab0'][i % 4];
    add(new THREE.SphereGeometry(0.09, 8, 6), toon({ color: c }), x, 0.32, z, park, { cast: false });
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 5), toon({ color: '#3a6a2a' }), x, 0.15, z, park, { cast: false });
  }
  // bike (3D hero prop for the firsts shots): two wheels + frame tubes + bars
  const bike = new THREE.Group(); bike.position.set(-1.2, 0, -1.5); bike.rotation.y = 0.35; park.add(bike); // REV2: was (-1.8,0,-0.8) — too far left for the 9:16 firsts frame, and its wheel filled the inserts foreground
  const tyreM = toon({ color: '#1a1a1a' }), frameM = toon({ color: '#c03028' }), metalM = toon({ color: '#c8c8c8' });
  for (const z of [-0.55, 0.55]) {
    const w = add(new THREE.TorusGeometry(0.34, 0.045, 8, 20), tyreM, 0, 0.34, z, bike);
    const hub = add(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8), metalM, 0, 0.34, z, bike); hub.rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++) { const sp = add(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 5), metalM, 0, 0.34, z, bike); sp.rotation.x = Math.PI / 2; sp.rotation.z = k * Math.PI / 6; }
  }
  const tube = (x1, y1, z1, x2, y2, z2) => {
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1, len = Math.hypot(dx, dy, dz);
    const m = add(new THREE.CylinderGeometry(0.03, 0.03, len, 8), frameM, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, bike);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  };
  tube(0, 0.34, -0.55, 0, 0.72, -0.1); tube(0, 0.72, -0.1, 0, 0.34, 0.55); tube(0, 0.72, -0.1, 0, 0.68, 0.42);
  tube(0, 0.34, -0.55, 0, 0.34, 0.55); tube(0, 0.68, 0.42, 0, 0.78, 0.5);
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), metalM, 0, 0.78, 0.52, bike).rotation.x = Math.PI / 2;
  add(tbox(0.28, 0.06, 0.12, 1), toon({ color: '#5a3a24' }), 0, 0.68, 0.42, bike);
  // school facade (back right): wall + door + windows + SCHOOL sign
  const sch = new THREE.Group(); sch.position.set(4.5, 0, -3.5); park.add(sch);
  add(tbox(4.2, 3.0, 0.3, 2), M.plaster, 0, 1.5, 0, sch, { cast: false });
  add(tbox(4.4, 0.25, 0.5, 2), M.roof, 0, 3.1, 0, sch);
  add(tbox(1.1, 2.0, 0.12, 1), M.door, 0, 1.0, 0.18, sch);
  for (const x of [-1.4, 1.4]) add(tbox(0.9, 0.9, 0.08, 1), M.window, x, 1.9, 0.18, sch, { cast: false });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.5), new THREE.MeshBasicMaterial({ map: textTex('SCHOOL', '#a32e2e', '#f7f1de', 64, 512, 128) }));
  sign.position.set(0, 2.75, 0.2); sch.add(sign);
  // bench
  const bench = new THREE.Group(); bench.position.set(3.2, 0, 1.2); bench.rotation.y = -0.4; park.add(bench);
  add(tbox(1.8, 0.08, 0.5, 1), M.beam, 0, 0.45, 0, bench);
  add(tbox(1.8, 0.5, 0.08, 1), M.beam, 0, 0.75, -0.22, bench);
  for (const x of [-0.8, 0.8]) add(tbox(0.08, 0.45, 0.45, 1), M.iron, x, 0.22, 0, bench);
  // REV: new things around the kid (firsts) — ball + kite, always in the park
  // REV2: ball moved to (0.8,0.18,0.9) so it is visible right of the kid in the
  // firsts frame instead of hiding behind him / out of frame right
  add(new THREE.SphereGeometry(0.18, 14, 10), toon({ color: '#e84a6a' }), 0.8, 0.18, 0.9, park);
  add(new THREE.TorusGeometry(0.18, 0.02, 6, 16), toon({ color: '#f7f1de' }), 0.8, 0.18, 0.9, park).rotation.x = Math.PI / 2;
  const kiteTex = labelTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#e84a6a'; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, h / 2); g.lineTo(w / 2, h); g.lineTo(0, h / 2); g.closePath(); g.fill();
    g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, h / 2); g.lineTo(w / 2, h / 2); g.closePath(); g.fill();
    g.strokeStyle = '#2b2b33'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  });
  const kite = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshBasicMaterial({ map: kiteTex, transparent: true, side: THREE.DoubleSide }));
  kite.position.set(1.0, 2.2, -1.0); kite.rotation.set(-0.15, 0.3, 0.2); park.add(kite);
  const kstr = add(new THREE.CylinderGeometry(0.008, 0.008, 2.5, 5), toon({ color: '#2b2b33' }), 0.93, 1.1, -0.45, park, { cast: false });
  kstr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.15, 2.2, -1.1).normalize());
}

// ---------- 3D ROOMS ----------
// OFFICE (-45,0,0) + HOME (45,0,0). layoutOffice/layoutHome load async below;
// worldState() shows exactly one set group per shot.
const office3dR = buildRoom(scene, 'office', { x: -45, z: 0, fy: 0 });
office3dR.group.visible = false;
const home3dR = buildRoom(scene, 'home', { x: 45, z: 0, fy: 0 });
home3dR.group.visible = false;

// --- office hero props (local coords in office3dR.group) ---
// pie table at local (-4.5, 0, -1.0): round table + pie10 / pie50 / tape props
const pieTable = new THREE.Group(); pieTable.position.set(-4.5, 0, -1.0); office3dR.group.add(pieTable);
{
  add(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 24), toon({ color: '#6a4a2e' }), 0, 0.74, 0, pieTable);
  add(new THREE.CylinderGeometry(0.07, 0.1, 0.74, 10), toon({ color: '#4a3220' }), 0, 0.37, 0, pieTable);
  const pieTopTex = (n) => labelTex((g, w, h) => {
    g.fillStyle = '#e8c890'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? '#e8c890' : '#dfb878';
      g.beginPath(); g.moveTo(w / 2, h / 2);
      g.arc(w / 2, h / 2, w / 2 - 4, (i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2); g.fill();
      g.strokeStyle = '#8a6a3a'; g.lineWidth = 3; g.stroke();
    }
    g.fillStyle = '#c09050'; g.beginPath(); g.arc(w / 2, h / 2, 14, 0, 7); g.fill();
  });
  const mkPie = (n) => {
    const g = new THREE.Group(); pieTable.add(g);
    const top = new THREE.Mesh(new THREE.CircleGeometry(0.8, 32), new THREE.MeshBasicMaterial({ map: pieTopTex(n) }));
    top.rotation.x = -Math.PI / 2; top.position.y = 0.86; g.add(top);
    add(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 32), toon({ color: '#b08048' }), 0, 0.8, 0, g);
    const gold = new THREE.Mesh(new THREE.CylinderGeometry(0.79, 0.79, 0.13, 16, 1, false, -Math.PI / n, 2 * Math.PI / n),
      new THREE.MeshToonMaterial({ color: '#f2c230', gradientMap: grad }));
    gold.position.y = 0.81; g.add(gold); // REV: gold wedge is exactly 1/n of the pie — pie50 was 1/10 like pie10
    return g;
  };
  var pie10G = mkPie(10), pie50G = mkPie(50);
  pie10G.visible = pie50G.visible = false;
  // tape-measure prop: calendar-year block + yellow tape that grows with tapeK
  var tapeG = new THREE.Group(); pieTable.add(tapeG); tapeG.visible = false;
  const yearTex = labelTex((g, w, h) => {
    g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2b2b33'; g.lineWidth = 2;
    for (let r = 0; r < 12; r++) for (let c = 0; c < 7; c++) g.strokeRect(14 + c * 32, 14 + r * 19, 30, 17);
    g.fillStyle = '#a32e2e'; g.font = '900 22px Arial'; g.textAlign = 'center'; g.fillText('A YEAR', w / 2, h - 8);
  });
  const yb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.08), new THREE.MeshStandardMaterial({ map: yearTex }));
  yb.position.set(0, 1.05, 0); yb.rotation.x = -0.15; tapeG.add(yb);
  // REV: real measurement ticks + numbers on the tape (was plain yellow boxes)
  const tapeTexH = labelTex((g, w, h) => {
    g.fillStyle = '#f2cf2c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2b33';
    for (let i = 0; i <= 12; i++) { const x = 8 + i * 20; g.fillRect(x, 0, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 20 : 11); if (i % 3 === 0) { g.font = '900 15px Arial'; g.textAlign = 'center'; g.fillText(String(i), x, h - 4); } }
  }, 256, 32);
  const tapeTexV = labelTex((g, w, h) => {
    g.fillStyle = '#f2cf2c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2b33';
    for (let i = 0; i <= 8; i++) { const y = 8 + i * 28; g.fillRect(0, y, i % 2 === 0 ? 16 : 9, 2); if (i % 2 === 0) { g.font = '900 13px Arial'; g.textAlign = 'left'; g.fillText(String(i * 5), 18, y + 5); } }
  }, 32, 256);
  var tapeH = add(box(0.78, 0.05, 0.1), toon({ map: tapeTexH }), 0, 1.32, 0.02, tapeG);
  var tapeV = add(box(0.05, 0.55, 0.1), toon({ map: tapeTexV }), 0.36, 1.05, 0.02, tapeG);
}
// office wall calendar at local (-2.2, 2.2, -5.86): board + 3 flipping pages
const offCal = new THREE.Group(); offCal.position.set(-2.2, 2.2, -5.86); office3dR.group.add(offCal);
var offCalPages = [];
{
  const gridTex = labelTex((g, w, h) => {
    g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#a32e2e'; g.fillRect(0, 0, w, 44);
    g.fillStyle = '#f7f1de'; g.font = '900 28px Arial'; g.textAlign = 'center'; g.fillText('2026', w / 2, 32);
    g.strokeStyle = '#2b2b33'; g.lineWidth = 2;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.strokeRect(12 + c * 32, 56 + r * 36, 30, 34);
  });
  // REV2: the backing board carries the calendar grid too — when the pages flip up
  // it must still read as a calendar, not a bare brown slab (f0520)
  // REV2 (#24-rev2, 2026-12-02): the board is now a YEAR calendar — "365 DAYS"
  // header + 12 mini-months — so "Same three hundred sixty-five days" (f454–515)
  // has visual proof. The flipping pages keep the monthly "2026" grid.
  const yearTex = labelTex((g, w, h) => {
    g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#a32e2e'; g.fillRect(0, 0, w, 64);
    g.fillStyle = '#f7f1de'; g.font = '900 34px Arial'; g.textAlign = 'center'; g.fillText('365 DAYS', w / 2, 44);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x0 = 8 + c * 62, y0 = 76 + r * 80;
      g.fillStyle = '#a32e2e'; g.font = '900 13px Arial'; g.fillText(months[r * 4 + c], x0 + 27, y0 + 12);
      g.strokeStyle = '#8a8078'; g.lineWidth = 1;
      for (let rr = 0; rr < 4; rr++) for (let cc = 0; cc < 6; cc++) g.strokeRect(x0 + 2 + cc * 9, y0 + 18 + rr * 11, 8, 10);
    }
  }, 256, 320);
  add(box(1.1, 1.4, 0.06), toon({ map: yearTex }), 0, 0, 0, offCal, { cast: false });
  for (let i = 0; i < 3; i++) {
    const pg = new THREE.Group(); pg.position.set(0, 0.62, 0.05 + i * 0.012); offCal.add(pg);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.24), new THREE.MeshStandardMaterial({ map: gridTex, side: THREE.FrontSide }));
    m.position.y = -0.62; pg.add(m);
    // REV: blank back — the old DoubleSide page showed the '2026' texture mirrored on its back when flipped
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.24), new THREE.MeshStandardMaterial({ color: '#f0ede6', side: THREE.FrontSide }));
    back.position.set(0, -0.62, -0.008); back.rotation.y = Math.PI; pg.add(back);
    offCalPages.push(pg);
  }
  // flying calendar pages — tear off in office-flash, burst in office-vanish (REV 2026-12-02)
  var flyPages = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.24), new THREE.MeshStandardMaterial({ map: gridTex, side: THREE.DoubleSide, transparent: true }));
    m.visible = false; office3dR.group.add(m); flyPages.push(m);
  }
}
// REV 2026-12-02: photo pictures are DRAWN scenes, never word-cards.
// (SHOW-DON'T-WRITE — the old BIKE/BEACH/FRIEND/SCHOOL text cards are gone.)
const picSky = (g, w, h, top = '#8ec8e8', bot = '#f2e8c8') => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
const picSun = (g, x, y, r = 18) => { g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const picBikeFig = (g, cx, cy, s = 1) => { // simple bike: two wheels + frame
  g.strokeStyle = '#2b2b33'; g.lineWidth = 5 * s;
  for (const wx of [cx - 42 * s, cx + 42 * s]) { g.beginPath(); g.arc(wx, cy, 24 * s, 0, 7); g.stroke(); }
  g.lineWidth = 4 * s; g.beginPath();
  g.moveTo(cx - 42 * s, cy); g.lineTo(cx - 6 * s, cy - 30 * s); g.lineTo(cx + 42 * s, cy); g.lineTo(cx + 6 * s, cy - 30 * s); g.lineTo(cx - 42 * s, cy);
  g.moveTo(cx - 6 * s, cy - 30 * s); g.lineTo(cx + 2 * s, cy - 44 * s); g.stroke();
  g.strokeStyle = '#c03028'; g.lineWidth = 5 * s; g.beginPath(); g.moveTo(cx - 6 * s, cy - 30 * s); g.lineTo(cx + 42 * s, cy); g.stroke();
};
const picBike = (g, w, h) => { picSky(g, w, h); picSun(g, w - 40, 36); g.fillStyle = '#7aa64c'; g.fillRect(0, h - 52, w, 52); g.fillStyle = '#b98552'; g.fillRect(0, h - 34, w, 34); picBikeFig(g, w / 2, h - 62, 0.9); g.fillStyle = '#3a6a2a'; g.beginPath(); g.arc(36, h - 52, 26, 0, 7); g.fill(); g.fillRect(32, h - 52, 8, 52); };
const picBeach = (g, w, h) => { picSky(g, w, h, '#7ab8e8', '#f2e8c8'); picSun(g, 44, 34); g.fillStyle = '#3d8ab8'; g.fillRect(0, h * 0.45, w, h * 0.25); g.strokeStyle = '#e8f4f8'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(10 + i * 30, h * 0.52 + i * 12); g.quadraticCurveTo(60 + i * 30, h * 0.48 + i * 12, 110 + i * 30, h * 0.52 + i * 12); g.stroke(); } g.fillStyle = '#f2dfa8'; g.fillRect(0, h * 0.7, w, h * 0.3); g.fillStyle = '#e84a6a'; g.beginPath(); g.moveTo(w / 2, h * 0.42); g.lineTo(w / 2 - 34, h * 0.62); g.lineTo(w / 2 + 34, h * 0.62); g.closePath(); g.fill(); g.strokeStyle = '#6a4a2e'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h * 0.42); g.lineTo(w / 2, h * 0.68); g.stroke(); };
const picFriends = (g, w, h) => { picSky(g, w, h); picSun(g, w - 40, 36); g.fillStyle = '#7aa64c'; g.fillRect(0, h - 48, w, 48); const fig = (x, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, h - 96, 16, 0, 7); g.fill(); g.fillRect(x - 13, h - 80, 26, 34); g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 12, h - 46); g.lineTo(x - 4, h - 14); g.moveTo(x + 12, h - 46); g.lineTo(x + 4, h - 14); g.stroke(); }; fig(w / 2 - 34, '#3a6a9a'); fig(w / 2 + 34, '#d9a441'); g.strokeStyle = '#2b2b33'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2 - 22, h - 66); g.lineTo(w / 2 + 22, h - 66); g.stroke(); };
const picSummer = (g, w, h) => { picSky(g, w, h); picSun(g, 40, 36, 24); g.fillStyle = '#7aa64c'; g.fillRect(0, h - 52, w, 52); g.fillStyle = '#6a4a32'; g.fillRect(w / 2 - 8, h - 120, 16, 68); g.fillStyle = '#3a7a3a'; g.beginPath(); g.arc(w / 2, h - 130, 44, 0, 7); g.fill(); g.strokeStyle = '#e84a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(w - 70, 60); g.lineTo(w - 46, 84); g.lineTo(w - 70, 108); g.lineTo(w - 94, 84); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(w - 70, 108); g.lineTo(w - 80, 150); g.stroke(); };
const picSchool = (g, w, h) => { picSky(g, w, h); g.fillStyle = '#f2e8d8'; g.fillRect(28, h - 130, w - 56, 100); g.fillStyle = '#a32e2e'; g.beginPath(); g.moveTo(20, h - 128); g.lineTo(w / 2, h - 168); g.lineTo(w - 20, h - 128); g.closePath(); g.fill(); g.fillStyle = '#5a3a24'; g.fillRect(w / 2 - 16, h - 78, 32, 48); g.fillStyle = '#2b4a6a'; for (const x of [48, w - 72]) g.fillRect(x, h - 112, 26, 26); };
// filing folder in front of the drawer cabinet (local -7.7, -5.55)
const fileG = new THREE.Group(); fileG.position.set(-7.7, 1.0, -4.6); office3dR.group.add(fileG);
var filePhotos = [];
{
  add(tbox(0.55, 0.7, 0.04, 1), toon({ color: '#8a8a8a' }), 0, 0, 0, fileG);
  add(tbox(0.55, 0.12, 0.045, 1), toon({ color: '#6a6a6a' }), 0, 0.3, 0, fileG);
  for (let i = 0; i < 3; i++) {
    const ph = add(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshBasicMaterial({ map: labelTex([picBike, picFriends, picSchool][i], 256, 192), side: THREE.FrontSide, transparent: true }),
      -8.6 + i * 0.9, 0.4 + i * 0.25, -4.2 + i * 0.3, office3dR.group, { cast: false });
    ph.userData.base = ph.position.clone(); filePhotos.push(ph);
  }
}

// --- home hero props (local coords in home3dR.group) ---
// old book on the coffee table (local -1.2, 0.42, -2.4)
const bookG = new THREE.Group(); bookG.position.set(-1.2, 0.42, -2.4); home3dR.group.add(bookG); bookG.visible = false;
{
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.38), new THREE.MeshStandardMaterial({ color: '#5a2a20', roughness: .75 }));
  cover.position.y = 0.05; bookG.add(cover);
  // REV: '1877' small on the spine (front edge), not a giant label on the cover
  const spine = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.045), new THREE.MeshBasicMaterial({ map: textTex('1877', '#f2cf2c', '#5a2a20', 40, 256, 64) }));
  spine.position.set(0, 0.05, 0.192); bookG.add(spine);
  add(tbox(0.48, 0.05, 0.34, 1), toon({ color: '#f0ead8' }), 0, 0.0, 0, bookG, { cast: false });
  // REV: open pages on top — right page carries the "1/10" the quill is writing (diagram label, in-world)
  const pgTex = labelTex((g, w, h) => {
    g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8a8078'; g.lineWidth = 2;
    for (let y = 30; y < h - 20; y += 22) { g.beginPath(); g.moveTo(16, y); g.lineTo(w - 16, y); g.stroke(); }
    g.fillStyle = '#2b2b33'; g.font = 'italic 900 44px Georgia, serif'; g.textAlign = 'center'; g.fillText('1/10', w / 2, h / 2 + 14);
  });
  const pgL = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), new THREE.MeshStandardMaterial({ map: pgTex, side: THREE.DoubleSide }));
  pgL.rotation.x = -Math.PI / 2 + 0.12; pgL.rotation.y = 0.1; pgL.position.set(-0.11, 0.1, 0); bookG.add(pgL);
  const pgR = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), new THREE.MeshStandardMaterial({ map: pgTex, side: THREE.DoubleSide }));
  pgR.rotation.x = -Math.PI / 2 - 0.12; pgR.rotation.y = -0.1; pgR.position.set(0.11, 0.1, 0); bookG.add(pgR);
  // REV: quill resting on the right page
  const quill = add(new THREE.CylinderGeometry(0.008, 0.012, 0.3, 6), toon({ color: '#f7f1de' }), 0.3, 0.11, 0.12, bookG, { cast: false });
  quill.rotation.set(0.4, 0, 1.1);
  const feather = add(new THREE.PlaneGeometry(0.05, 0.16), new THREE.MeshBasicMaterial({ color: '#f7f1de', side: THREE.DoubleSide }), 0.38, 0.14, 0.2, bookG, { cast: false });
  feather.rotation.set(0.4, 0.3, 1.1);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), toon({ color: '#f2cf2c' }), 0.45, 0.08, 0.3, bookG, { cast: false }); // candle stub
}
// wall clock WITHOUT hands (local 3.5, 2.6, -5.86)
const wallClock = new THREE.Group(); wallClock.position.set(3.5, 2.6, -5.86); home3dR.group.add(wallClock); wallClock.visible = false;
{
  const face = add(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 32), toon({ color: '#f7f1de' }), 0, 0, 0, wallClock, { cast: false });
  face.rotation.x = Math.PI / 2;
  const rim = add(new THREE.TorusGeometry(0.7, 0.05, 8, 32), toon({ color: '#2a2a2a' }), 0, 0, 0.05, wallClock, { cast: false });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    add(tbox(0.04, 0.12, 0.02, 1), toon({ color: '#2a2a2a' }), Math.sin(a) * 0.58, Math.cos(a) * 0.58, 0.05, wallClock, { cast: false })
      .rotation.z = -a;
  }
}
// framed brain diagram (local -4.5, 2.4, -5.86) — flat picture on a wall, literally flat in-world
const brainPic = new THREE.Group(); brainPic.position.set(-4.5, 2.4, -5.86); home3dR.group.add(brainPic); brainPic.visible = false;
{
  add(tbox(1.2, 1.0, 0.06, 1), toon({ color: '#2a2a2a' }), 0, 0, 0, brainPic, { cast: false });
  const brainTex = labelTex((g, w, h) => {
    g.fillStyle = '#e8f0f8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c25a7a'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.ellipse(128, 118, 82, 62, -0.2, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(70, 110); g.bezierCurveTo(100, 70, 150, 70, 180, 105); g.stroke();
    g.beginPath(); g.moveTo(75, 140); g.bezierCurveTo(110, 110, 160, 115, 185, 140); g.stroke();
    g.beginPath(); g.moveTo(128, 60); g.lineTo(128, 180); g.stroke();
    g.fillStyle = '#2b2b33'; g.font = '900 26px Arial'; g.textAlign = 'center'; g.fillText('BRAIN', 128, 232);
  });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.85), new THREE.MeshStandardMaterial({ map: brainTex }));
  pic.position.z = 0.04; brainPic.add(pic);
}
// REV 2026-12-02: manuscript on a lectern for clock-b ("said William James in 1890") —
// the BRAIN poster was the wrong visual for that line. Closed book carries the
// title on its cover (in-world text, allowed); open pages show manuscript lines.
const msG = new THREE.Group(); msG.position.set(-4.0, 0, -4.9); home3dR.group.add(msG); msG.visible = false;
{
  add(new THREE.CylinderGeometry(0.04, 0.06, 1.15, 8), toon({ color: '#5a3a24' }), 0, 0.58, 0, msG);
  add(tbox(0.5, 0.04, 0.4, 1), toon({ color: '#6a4a2e' }), 0, 1.18, 0, msG);
  const msTex = labelTex((g, w, h) => {
    g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5a4a3a'; g.lineWidth = 2;
    for (let y = 26; y < h - 16; y += 20) { g.beginPath(); g.moveTo(14, y); g.bezierCurveTo(w * 0.3, y - 4, w * 0.6, y + 4, w - 14, y); g.stroke(); }
  });
  const mL = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), new THREE.MeshStandardMaterial({ map: msTex, side: THREE.DoubleSide }));
  mL.rotation.x = -Math.PI / 2 + 0.5; mL.rotation.y = 0.12; mL.position.set(-0.12, 1.32, -0.02); msG.add(mL);
  const mR = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), new THREE.MeshStandardMaterial({ map: msTex, side: THREE.DoubleSide }));
  mR.rotation.x = -Math.PI / 2 + 0.5; mR.rotation.y = -0.12; mR.position.set(0.12, 1.32, -0.02); msG.add(mR);
  // REV3: closed book stands UPRIGHT, leaning on the lectern's front-left, cover
  // facing the camera — the flat book on the top was directly behind 'you' from
  // the camera and unreadable (f0701 rev2: only a red sliver showed)
  const bkG = new THREE.Group(); bkG.position.set(-0.3, 0.95, 0.22); bkG.rotation.set(-0.35, 0.15, 0); msG.add(bkG);
  const closed = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.05), new THREE.MeshStandardMaterial({ color: '#a32e2e', roughness: .7 }));
  bkG.add(closed);
  const ttl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshBasicMaterial({ map: labelTex((g, w, h) => {
    g.fillStyle = '#a32e2e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f2cf2c'; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#f7f1de'; g.font = '900 28px Georgia, serif'; g.textAlign = 'center';
    g.fillText('Principles of', w / 2, h / 2 - 34); g.fillText('Psychology', w / 2, h / 2); g.fillText('1890', w / 2, h / 2 + 38);
  }, 192, 256) }));
  ttl.position.set(0, 0, 0.028); bkG.add(ttl);
  const q2 = add(new THREE.CylinderGeometry(0.008, 0.012, 0.28, 6), toon({ color: '#f7f1de' }), -0.35, 1.3, 0.05, msG, { cast: false });
  q2.rotation.set(0.5, 0, 1.2);
}
const albumG = new THREE.Group(); albumG.position.set(-1.2, 0.42, -2.4); home3dR.group.add(albumG); albumG.visible = false;
var albumPhotos = [];
{
  const pgL = add(tbox(0.3, 0.03, 0.4, 1), toon({ color: '#f7f1de' }), -0.16, 0.02, 0, albumG); pgL.rotation.z = 0.12;
  const pgR = add(tbox(0.3, 0.03, 0.4, 1), toon({ color: '#f7f1de' }), 0.16, 0.02, 0, albumG); pgR.rotation.z = -0.12;
  for (let i = 0; i < 4; i++) {
    const ph = add(new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshBasicMaterial({ map: labelTex([picSummer, picBike, picBeach, picFriends][i], 256, 192), side: THREE.DoubleSide, transparent: true }),
      -0.3 + i * 0.2, 0.08, 0, albumG, { cast: false });
    ph.userData.base = ph.position.clone(); ph.userData.ph = i; albumPhotos.push(ph);
  }
}
// alarm clock + breakfast plate on the kitchen table (local 6, -1.5)
const alarmG = new THREE.Group(); alarmG.position.set(6, 0.78, -1.5); home3dR.group.add(alarmG); alarmG.visible = false;
var alarmHandM, alarmHandH;
{
  const body = add(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 20), toon({ color: '#c03028' }), 0, 0.05, 0, alarmG); body.rotation.x = Math.PI / 2;
  const face = add(new THREE.CircleGeometry(0.14, 20), new THREE.MeshBasicMaterial({ color: '#f7f1de' }), 0, 0.05, 0.045, alarmG, { cast: false });
  alarmHandM = add(tbox(0.015, 0.1, 0.01, 1), toon({ color: '#2a2a2a' }), 0, 0.09, 0.05, alarmG, { cast: false });
  alarmHandH = add(tbox(0.015, 0.07, 0.01, 1), toon({ color: '#2a2a2a' }), 0.03, 0.07, 0.05, alarmG, { cast: false });
  alarmHandM.geometry.translate(0, 0.05, 0); alarmHandH.geometry.translate(0, 0.035, 0);
  alarmHandM.position.set(0, 0.05, 0.05); alarmHandH.position.set(0, 0.05, 0.05);
}
const plateG = new THREE.Group(); plateG.position.set(6.7, 0.78, -1.1); home3dR.group.add(plateG); plateG.visible = false;
{
  add(new THREE.CylinderGeometry(0.22, 0.18, 0.04, 20), toon({ color: '#f7f1de' }), 0, 0.02, 0, plateG, { cast: false });
  add(tbox(0.16, 0.03, 0.12, 1), toon({ color: '#c08a4a' }), -0.05, 0.05, 0, plateG, { cast: false });
  add(tbox(0.14, 0.03, 0.1, 1), toon({ color: '#d8b060' }), 0.07, 0.05, 0.02, plateG, { cast: false });
}
// home wall calendar (local -4.5, 2.2, -5.86) — blank pages for the empty-year shots
const homeCal = new THREE.Group(); homeCal.position.set(-4.5, 2.2, -5.86); home3dR.group.add(homeCal); homeCal.visible = false;
var homeCalPages = [];
{
  add(tbox(1.1, 1.4, 0.06, 1), toon({ color: '#8a6a4a' }), 0, 0, 0, homeCal, { cast: false });
  const blankTex = labelTex((g, w, h) => {
    g.fillStyle = '#f0ede6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b8b0a0'; g.lineWidth = 2;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.strokeRect(12 + c * 32, 56 + r * 36, 30, 34);
  });
  for (let i = 0; i < 3; i++) {
    const pg = new THREE.Group(); pg.position.set(0, 0.62, 0.05 + i * 0.012); homeCal.add(pg);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.24), new THREE.MeshStandardMaterial({ map: blankTex, side: THREE.DoubleSide }));
    m.position.y = -0.62; pg.add(m); homeCalPages.push(pg);
  }
}
// easel + canvas (local 0, 0, -1) for the try-it shot
const easelG = new THREE.Group(); easelG.position.set(0, 0, -1); home3dR.group.add(easelG); easelG.visible = false;
var paintStrokes = [];
{
  for (const [x, z, ry] of [[-0.35, 0.15, 0.2], [0.35, 0.15, -0.2], [0, 0.25, 0]]) {
    const leg = add(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 8), toon({ color: '#6a4a2e' }), x, 0.85, z, easelG);
    leg.rotation.x = ry;
  }
  add(tbox(0.9, 1.1, 0.05, 1), toon({ color: '#f7f1de' }), 0, 1.15, 0.05, easelG);
  const cols = ['#e84a6a', '#f2c230', '#3a7ac8', '#5da83a', '#e87ab0'];
  for (let i = 0; i < 5; i++) {
    const st = add(new THREE.PlaneGeometry(0.5 - i * 0.05, 0.12), new THREE.MeshBasicMaterial({ color: cols[i], transparent: true, opacity: 0 }),
      -0.15 + (i % 2) * 0.2, 0.85 + i * 0.14, 0.09, easelG, { cast: false });
    st.rotation.z = (i % 2 ? -1 : 1) * 0.12; paintStrokes.push(st);
  }
}
// week strip on the back wall (local 0, 1.7, -5.86) — day cells stretch in the payoff (REV: lower + bigger so it reads)
const weekG = new THREE.Group(); weekG.position.set(0, 1.7, -5.86); home3dR.group.add(weekG); weekG.visible = false;
var weekCells = [], weekBar;
{
  for (let i = 0; i < 7; i++) {
    const d = add(tbox(0.26, 0.65, 0.04, 1), toon({ color: i === 6 ? '#f2c230' : '#f7f1de' }), -0.9 + i * 0.3, 0, 0, weekG, { cast: false });
    d.userData.bx = -0.9 + i * 0.3; weekCells.push(d);
  }
  weekBar = add(tbox(2.2, 0.08, 0.05, 1), toon({ color: '#8a6a4a' }), 0, 0.38, 0, weekG, { cast: false });
}
// phone with a comment box — the payoff CTA prop, held at his left hand (REV2: was
// local x -1.55, at his right hand — the payoff push slid it out of frame left)
var phoneG = new THREE.Group(); phoneG.position.set(-0.9, 1.05, -3.35); home3dR.group.add(phoneG); phoneG.visible = false;
{
  add(tbox(0.17, 0.3, 0.02, 1), toon({ color: '#2b2b33' }), 0, 0, 0, phoneG, { cast: false });
  const cmTex = labelTex((g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2c230'; g.beginPath(); g.arc(28, 30, 14, 0, 7); g.fill();
    g.fillStyle = '#c8c0b0'; g.fillRect(52, 20, w - 70, 8); g.fillRect(52, 36, w - 110, 8);
    g.fillStyle = '#e84a6a'; g.beginPath(); g.moveTo(w / 2, h - 26); g.bezierCurveTo(w / 2 - 26, h - 52, w / 2 - 12, h - 72, w / 2, h - 56); g.bezierCurveTo(w / 2 + 12, h - 72, w / 2 + 26, h - 52, w / 2, h - 26); g.fill();
    g.fillStyle = '#8a8078'; g.fillRect(20, h - 16, w - 40, 6);
  }, 128, 224);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.27), new THREE.MeshBasicMaterial({ map: cmTex }));
  scr.position.set(0, 0, 0.012); phoneG.add(scr);
  phoneG.rotation.set(-0.15, 0.25, -0.1);
}
// side-window road view — the "same road" for the routine middle key (REV)
{
  const roadTex = labelTex((g, w, h) => {
    picSky(g, w, h, '#7ab8e8', '#f2e8c8');
    g.fillStyle = '#7aa64c'; g.fillRect(0, h * 0.55, w, h * 0.45);
    g.fillStyle = '#b98552';
    g.beginPath(); g.moveTo(w * 0.42, h); g.lineTo(w * 0.48, h * 0.55); g.lineTo(w * 0.54, h * 0.55); g.lineTo(w * 0.62, h); g.closePath(); g.fill();
    g.fillStyle = '#f2e8c8';
    for (let i = 0; i < 4; i++) { const y = h * (0.62 + i * 0.1), s = 2 + i * 2; g.fillRect(w / 2 - s / 2, y, s, 8); }
    g.fillStyle = '#3a7a3a'; for (const x of [40, w - 50]) { g.beginPath(); g.arc(x, h * 0.5, 34, 0, 7); g.fill(); g.fillRect(x - 5, h * 0.5, 10, h * 0.2); }
    picSun(g, w - 50, 44, 20);
  }, 512, 320);
  const winF = new THREE.Group(); winF.position.set(8.88, 1.6, -2); home3dR.group.add(winF);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshBasicMaterial({ map: roadTex }));
  win.rotation.y = -Math.PI / 2; winF.add(win);
  const fm = toon({ color: '#5a3a24' });
  for (const y of [-0.79, 0.79]) { const b = add(tbox(2.56, 0.09, 0.07, 1), fm, 0, y, 0, winF, { cast: false }); b.rotation.y = Math.PI / 2; }
  for (const z of [-1.24, 1.24]) { const b = add(tbox(0.09, 1.66, 0.07, 1), fm, 0, 0, z, winF, { cast: false }); b.rotation.y = Math.PI / 2; }
  const mullV = add(tbox(0.05, 1.5, 0.05, 1), fm, 0, 0, 0, winF, { cast: false }); mullV.rotation.y = Math.PI / 2;
  const mullH = add(tbox(2.4, 0.05, 0.05, 1), fm, 0, 0, 0, winF, { cast: false }); mullH.rotation.y = Math.PI / 2;
}
// twist glow: gold light-planes over the routine objects (alarm, plate, calendar)
const twistGlow = new THREE.Group(); home3dR.group.add(twistGlow); twistGlow.visible = false;
var glowMats = [];
for (const [x, y, z, w, h] of [[6, 1.0, -1.5, 1.2, 1.0], [6.7, 1.0, -1.1, 0.9, 0.8], [-4.5, 2.2, -5.7, 1.6, 1.8]]) {
  const m = new THREE.MeshBasicMaterial({ color: '#f2c230', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); pl.position.set(x, y, z); twistGlow.add(pl); glowMats.push(m);
}

// ---------- ROOF (-90,0,0): painted rooftop + tower + net + brain ----------
const roof = new THREE.Group(); roof.position.set(-90, 0, 0); world.add(roof);
{
  const slab = add(tbox(16, 0.4, 12, 2), M.plaster2, 0, -0.2, -2, roof, { cast: false });
  for (const [x, z, w, d] of [[0, -8.2, 16, 0.4], [0, 4.2, 16, 0.4], [-8.2, -2, 0.4, 12], [8.2, -2, 0.4, 12]])
    add(tbox(w, 0.9, d, 2), toon({ color: '#7a7f8a' }), x, 0.45, z, roof);
  // tower: 4 legs + platform at y 10.5 + railing
  const tower = new THREE.Group(); tower.position.set(0, 0, -8); roof.add(tower);
  for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) {
    const leg = add(new THREE.CylinderGeometry(0.09, 0.12, 10.5, 8), toon({ color: '#7a7a76' }), x, 5.25, z, tower);
  }
  // REV2: intermediate platforms — hidden once the fall starts (dropK > 0.02),
  // so the fast fall never reads as "standing on successive ledges"
  var towerMidPlats = [];
  for (const y of [2.6, 5.2, 7.8]) towerMidPlats.push(add(tbox(2.2, 0.12, 2.2, 1), toon({ color: '#8a8a86' }), 0, y, 0, tower));
  add(tbox(2.4, 0.3, 2.4, 1), toon({ color: '#8a8f9a' }), 0, 10.6, 0, tower);
  for (const [x, z, w, d] of [[0, -1.15, 2.4, 0.08], [0, 1.15, 2.4, 0.08], [-1.15, 0, 0.08, 2.4], [1.15, 0, 0.08, 2.4]])
    add(tbox(w, 0.9, d, 1), toon({ color: '#9aa0a8' }), x, 11.2, z, tower);
  // ladder
  for (let y = 0.5; y < 10.4; y += 0.5) add(tbox(0.5, 0.05, 0.05, 1), toon({ color: '#9aa0a8' }), 1.15, y, 0, tower, { cast: false });
  // safety net at y 1.0 (sags with dropK)
  var netG = new THREE.Group(); netG.position.set(0, 1.0, -8); roof.add(netG);
  const netTex = labelTex((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#f7f1de'; g.lineWidth = 4;
    for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(i * 25.6, 0); g.lineTo(i * 25.6, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 25.6); g.lineTo(w, i * 25.6); g.stroke(); }
  });
  const net = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide }));
  net.rotation.x = -Math.PI / 2; netG.add(net);
  for (const [x, z] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]])
    add(new THREE.CylinderGeometry(0.08, 0.08, 1.0, 8), toon({ color: '#5a5a57' }), x, 0.5, z, netG);
  // brain on a pedestal (local 0, 0, -4): cluster of spheres + gold dots
  const ped = new THREE.Group(); ped.position.set(4.5, 0, -4); roof.add(ped);
  add(new THREE.CylinderGeometry(0.5, 0.65, 1.2, 16), M.marble, 0, 0.6, 0, ped);
  var brainG = new THREE.Group(); brainG.position.set(0, 1.35, 0); brainG.scale.set(0.85, 0.62, 0.85); ped.add(brainG);
  const br = P.rng(31);
  const brainM = new THREE.MeshBasicMaterial({ color: '#e8a0b0' });
  for (let i = 0; i < 14; i++) {
    const a = br() * Math.PI * 2, r = 0.25 + br() * 0.35;
    add(new THREE.SphereGeometry(0.22 + br() * 0.12, 10, 8), brainM, Math.cos(a) * r, 0.1 + br() * 0.25, Math.sin(a) * r * 0.8, brainG);
  }
  // REV: gyri — darker-pink fold arcs on the brain surface so it reads as a brain, not a blob
  const foldM = new THREE.MeshBasicMaterial({ color: '#c86a80' });
  for (let i = 0; i < 8; i++) {
    const a = br() * Math.PI * 2, rr = 0.3 + br() * 0.2;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.028, 6, 20, Math.PI * (0.7 + br() * 0.5)), foldM);
    arc.position.set(Math.cos(a) * 0.12, 0.22 + br() * 0.12, Math.sin(a) * 0.1);
    arc.rotation.set(br() * 2.4 - 1.2, br() * 2.4 - 1.2, br() * Math.PI);
    brainG.add(arc);
  }
  var brainDots = [];
  const dotM = new THREE.MeshBasicMaterial({ color: '#f2c230' });
  // REV2: 40 dots, all on the camera-facing hemisphere (z >= 0) so the brain
  // visibly glitters in braindots-b — with 30 spread over the whole brain only
  // ~10 showed (f1640)
  for (let i = 0; i < 40; i++) {
    const a = br() * Math.PI * 2, r = 0.3 + br() * 0.4;
    const d = add(new THREE.SphereGeometry(0.05, 8, 6), dotM, Math.cos(a) * r, 0.15 + br() * 0.3, Math.abs(Math.sin(a)) * r * 0.8, brainG, { cast: false });
    d.scale.setScalar(0.01); d.userData.ph = i; brainDots.push(d);
  }
  // city skyline silhouettes + vents
  const sk = P.rng(5);
  for (let i = 0; i < 8; i++) {
    const h = 4 + sk() * 9;
    add(tbox(3 + sk() * 3, h, 3, 2), toon({ color: '#2a2438' }), -22 + i * 6.5, h / 2 - 0.4, -22 - sk() * 6, roof, { cast: false });
  }
  add(new THREE.CylinderGeometry(0.25, 0.3, 1.4, 10), toon({ color: '#7a7f8a' }), 5.5, 0.7, 1.5, roof);
  add(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), toon({ color: '#5a5a57' }), -5.5, 1.6, 2.5, roof);
}

// ---------- STREET (90,0,0): painted new city street ----------
const street = new THREE.Group(); street.position.set(90, 0, 0); world.add(street);
{
  const rd = add(new THREE.PlaneGeometry(46, 7), toon({ color: '#3d3d42' }), 0, 0, 0, street, { cast: false }); rd.rotation.x = -Math.PI / 2;
  for (let x = -20; x <= 20; x += 4) add(tbox(1.6, 0.02, 0.25, 1), toon({ color: '#f0ede6' }), x, 0.015, 0, street, { cast: false });
  for (const z of [-5.5, 5.5]) { const sw = add(new THREE.PlaneGeometry(46, 4), toon({ color: '#8a8a86' }), 0, 0.01, z, street, { cast: false }); sw.rotation.x = -Math.PI / 2; }
  const br = P.rng(12);
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const x = -18 + i * 7.5, h = 6 + br() * 7, w = 5 + br() * 2;
    add(tbox(w, h, 4, 2), toon({ color: ['#7a7f8a', '#8a6a5a', '#6a7a8a'][i % 3] }), x, h / 2, side * 9.5, street, { cast: false });
    for (let wy = 2; wy < h - 1; wy += 2.2) for (let wx = -w / 2 + 0.8; wx < w / 2 - 0.6; wx += 1.4)
      add(tbox(0.7, 0.9, 0.05, 1), toon({ color: br() > 0.5 ? '#f2cf2c' : '#2b2430' }), x + wx, wy, side * 9.5 - side * 2.03, street, { cast: false });
  }
  for (const x of [-9, 0, 9]) {
    add(new THREE.CylinderGeometry(0.07, 0.09, 4.4, 8), toon({ color: '#2a2a2a' }), x, 2.2, -4.2, street);
    add(tbox(1.2, 0.1, 0.1, 1), toon({ color: '#2a2a2a' }), x - 0.5, 4.35, -4.2, street);
    add(tbox(0.4, 0.2, 0.25, 1), toon({ color: '#ffe9a8' }), x - 1.0, 4.25, -4.2, street);
  }
  // age line on the ground (z -1): white line + ticks + big upright 14 / 94 boards at the ends
  // (REV: the old flat ground labels were unreadable from the camera)
  add(tbox(13, 0.03, 0.3, 1), toon({ color: '#f7f1de' }), 0, 0.03, -1, street, { cast: false });
  for (let i = 0; i <= 12; i++) add(tbox(0.06, 0.03, 0.7, 1), toon({ color: '#f7f1de' }), -6 + i, 0.03, -1, street, { cast: false });
  var ageBoards = [];
  for (const [x, txt] of [[-6.5, '14'], [6.3, '94']]) {
    const bd = new THREE.Group(); bd.position.set(x, 0, -1); street.add(bd); ageBoards.push(bd);
    add(tbox(1.0, 1.25, 0.06, 1), toon({ color: '#8a6a4a' }), 0, 0.72, 0, bd, { cast: false });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.15), new THREE.MeshBasicMaterial({ map: textTex(txt, '#2b2b33', '#f7f1de', 130, 128, 160) }));
    face.position.set(0, 0.72, 0.04); bd.add(face);
    for (const lx of [-0.4, 0.4]) add(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6), toon({ color: '#5a5a57' }), lx, 0.17, 0, bd);
  }
  // clipboard on a stand at the 94 end — the question + tick boxes (REV)
  var cbG = new THREE.Group(); cbG.position.set(5.0, 0, -0.8); street.add(cbG);
  add(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), toon({ color: '#5a5a57' }), 0, 0.6, 0, cbG);
  const cbTex = labelTex((g, w, h) => {
    g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2b33'; g.font = '900 26px Arial'; g.textAlign = 'center';
    g.fillText('How fast does', w / 2, 44); g.fillText('time pass?', w / 2, 76);
    for (let i = 0; i < 3; i++) {
      const y = 120 + i * 52;
      g.strokeStyle = '#2b2b33'; g.lineWidth = 4; g.strokeRect(24, y, 34, 34);
      g.fillStyle = '#8a8078'; g.fillRect(74, y + 12, w - 100, 8);
    }
    g.strokeStyle = '#2b2b33'; g.lineWidth = 6; g.beginPath(); g.moveTo(28, 138); g.lineTo(36, 148); g.lineTo(54, 126); g.stroke();
  }, 256, 320);
  const cbBoard = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.85), new THREE.MeshStandardMaterial({ map: cbTex }));
  cbBoard.position.set(0, 1.35, 0.03); cbG.add(cbBoard);
  add(tbox(0.16, 0.06, 0.05, 1), toon({ color: '#8a8a8a' }), 0, 1.8, 0, cbG, { cast: false });
  // crowd — the 499 people (REV2: re-packed 4 rows × 8 — the old 2 × 16 line
  // spanned 11.7 m, so a 9:16 close-up showed only ~10 figures per shot and
  // the number had no proof; the dense block fits ONE wide shot in ageline-b)
  var crowdG = new THREE.Group(); street.add(crowdG); crowdG.visible = false;
  crowdG.position.x = 0.31; // REV2f: +0.31 (half a column) so the center lamp post (x 0, z -4.2) falls between columns instead of hiding a row-1 head; risers move with the figures
  {
    const cr = P.rng(77);
    const cols = ['#4f7fb8', '#d9a441', '#5d8a3a', '#8a5d3b', '#3f6a6f', '#b8322f', '#7a6a8a', '#c2733a'];
    const skins = ['#f5c9a0', '#c99067', '#ecd0b6', '#f3d6bb'];
    // REV2e: riser per row — each row stands on a platform step +0.32 m higher
    // than the row in front (row 0 ground, row 3 +0.96), so the 4 bands read as
    // distinct steps instead of collapsing into one row; feet sit on the riser tops.
    // (Was +0.18 — back-row heads sat nearly on top of row-2 heads in screen x
    // and the ~1.9° head-row gap was too small; 0.32 roughly doubles the gap.)
    const rowZ = [-3.2, -4.8, -6.4, -7.0]; // REV2f: row 3 pulled to -7.0 (was -8.0 — INSIDE the far-side buildings, z -11.5..-7.5, so 5 of 8 back-row figures were never visible; no riser/camera fix could ever work). 0.5 m clear of the building face; figure backs reach -7.17, still clear. Riser box back pokes into the building, invisible.
    for (let r = 1; r < 4; r++) add(tbox(5.6, r * 0.32, 1.58, 1), toon({ color: '#6f6e6a' }), 0.18, r * 0.16, rowZ[r], crowdG, { cast: false });
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {
      const x = -2.17 + i * 0.62 + (r % 2) * 0.36 + (cr() - 0.5) * 0.2, z = rowZ[r], s = 0.85 + cr() * 0.2; // REV2c: re-centred 8 cols at 0.62 spacing (was -2.52/0.72, off-centre and cropped at the edges); rows 1.6 apart so the 4 bands separate from the raised camera
      const fig = new THREE.Group(); fig.position.set(x, r * 0.32, z); fig.scale.setScalar(s); crowdG.add(fig); // REV2e: figures stand on the +0.32 m riser tops
      const col = cols[Math.floor(cr() * cols.length)];
      add(new THREE.CylinderGeometry(0.13, 0.16, 0.72, 8), toon({ color: col }), 0, 0.36, 0, fig, { cast: false });
      add(new THREE.SphereGeometry(0.13, 10, 8), toon({ color: skins[Math.floor(cr() * skins.length)] }), 0, 0.86, 0, fig, { cast: false });
      const hr = add(new THREE.SphereGeometry(0.135, 10, 8), toon({ color: '#2b211c' }), 0, 0.9, 0, fig, { cast: false });
      hr.scale.set(1, 0.7, 1);
    }
  }
  // REV2: "499 PEOPLE" count board — the number proof for ageline-b's wide shot.
  // Stands in front of the crowd (z −2.0), RIGHT side (x 1.9) — clear of 'you'
  // (left, x −1.7). REV2d: shrunk to 1.1×1.4 (was 1.5×1.9) so it hides ~3–4
  // figures instead of 8; center placement hid the middle 2 columns (~8 figures).
  // Gated to ageline-b only.
  var count499G = new THREE.Group(); count499G.position.set(1.9, 0, -2.0); street.add(count499G); count499G.visible = false;
  {
    add(tbox(1.1, 1.4, 0.08, 1), toon({ color: '#8a6a4a' }), 0, 0.9, 0, count499G, { cast: false }); // REV2d: shrunk 1.5×1.9 → 1.1×1.4 so it hides ~3–4 figures instead of 8
    const face499 = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshBasicMaterial({ map: labelTex((g, w, h) => {
      g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#a32e2e'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = '#a32e2e'; g.font = '900 104px Arial'; g.textAlign = 'center';
      g.fillText('499', w / 2, h / 2 - 8);
      g.fillStyle = '#2b2b33'; g.font = '900 40px Arial';
      g.fillText('PEOPLE', w / 2, h / 2 + 64);
    }, 256, 320) }));
    face499.position.set(0, 0.9, 0.05); count499G.add(face499);
    for (const lx of [-0.4, 0.4]) add(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 6), toon({ color: '#5a5a57' }), lx, 0.17, 0, count499G);
  }
  // REV2: small "14" / "94" boards flanking the age-progression trio in ageline-c.
  // The big end boards (local −6.5 / +6.3) are 13 m apart — never both in a 9:16 frame.
  var ageMiniBoards = [];
  for (const [x, txt] of [[0.8, '14'], [4.2, '94']]) {
    const bd = new THREE.Group(); bd.position.set(x, 0, -2.2); street.add(bd); ageMiniBoards.push(bd);
    add(tbox(0.7, 0.9, 0.06, 1), toon({ color: '#8a6a4a' }), 0, 0.55, 0, bd, { cast: false });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.82), new THREE.MeshBasicMaterial({ map: textTex(txt, '#2b2b33', '#f7f1de', 90, 128, 160) }));
    face.position.set(0, 0.55, 0.04); bd.add(face);
    for (const lx of [-0.25, 0.25]) add(new THREE.CylinderGeometry(0.025, 0.025, 0.25, 6), toon({ color: '#5a5a57' }), lx, 0.12, 0, bd);
  }
  // timeline ribbon between two posts (z -2) — COMPACT 3.6 m hero (REV): earlier
  // years bunched short on the left, the last 10 years in gold stretching from the right post
  var ribbonG = new THREE.Group(); ribbonG.position.set(0, 0, -2); street.add(ribbonG); ribbonG.visible = false;
  for (const x of [-1.8, 1.8]) add(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 8), toon({ color: '#5a5a57' }), x, 0.65, 0, ribbonG);
  add(tbox(3.6, 0.14, 0.04, 1), toon({ color: '#e8e2d0' }), 0, 1.0, 0, ribbonG, { cast: false });
  for (let i = 0; i < 10; i++) add(tbox(0.04, 0.3, 0.05, 1), toon({ color: '#8a8a8a' }), -1.7 + i * 0.15, 1.0, 0.03, ribbonG, { cast: false }); // earlier years: short, bunched
  var ribbonGold = add(tbox(1.8, 0.2, 0.06, 1), toon({ color: '#f2c230' }), 1.8, 1.0, 0.04, ribbonG);
  ribbonGold.geometry.translate(-0.9, 0, 0); ribbonGold.position.x = 1.8; // grows leftward from the right post
  // tiny day/hour ticks under the gold segment (days-hours close-up)
  for (let i = 0; i < 24; i++) add(tbox(0.02, 0.1, 0.03, 1), toon({ color: '#8a8a8a' }), 0.35 + i * 0.06, 0.82, 0.03, ribbonG, { cast: false });
  for (let i = 0; i < 48; i++) add(tbox(0.012, 0.05, 0.03, 1), toon({ color: '#b0a890' }), 0.35 + i * 0.03, 0.72, 0.03, ribbonG, { cast: false });
  // street easel — painting is the new hobby in newcity-b (REV)
  var streetEaselG = new THREE.Group(); streetEaselG.position.set(0.4, 0, -1.3); street.add(streetEaselG); streetEaselG.visible = false;
  {
    for (const [x, z, ry] of [[-0.35, 0.15, 0.2], [0.35, 0.15, -0.2], [0, 0.25, 0]]) {
      const leg = add(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 8), toon({ color: '#6a4a2e' }), x, 0.85, z, streetEaselG);
      leg.rotation.x = ry;
    }
    add(tbox(0.9, 1.1, 0.05, 1), toon({ color: '#f7f1de' }), 0, 1.15, 0.05, streetEaselG);
    const cols = ['#e84a6a', '#f2c230', '#3a7ac8', '#5da83a', '#e87ab0'];
    for (let i = 0; i < 5; i++) {
      const st = add(new THREE.PlaneGeometry(0.5 - i * 0.05, 0.12), new THREE.MeshBasicMaterial({ color: cols[i] }),
        -0.15 + (i % 2) * 0.2, 0.85 + i * 0.14, 0.09, streetEaselG, { cast: false });
      st.rotation.z = (i % 2 ? -1 : 1) * 0.12;
    }
  }
  // suitcase (new city prop)
  var suitcaseG = new THREE.Group(); suitcaseG.position.set(-1, 0, 0.5); street.add(suitcaseG);
  add(tbox(0.55, 0.7, 0.22, 1), toon({ color: '#a32e2e' }), 0, 0.38, 0, suitcaseG);
  add(tbox(0.57, 0.08, 0.24, 1), toon({ color: '#7a2020' }), 0, 0.38, 0, suitcaseG);
  const hd = add(new THREE.TorusGeometry(0.14, 0.025, 6, 12, Math.PI), toon({ color: '#2a2a2a' }), 0, 0.76, 0, suitcaseG);
  for (const x of [-0.2, 0.2]) add(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 8), toon({ color: '#1a1a1a' }), x, 0.03, 0.1, suitcaseG);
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
  park.visible = S.set === 'park';
  roof.visible = S.set === 'roof';
  street.visible = S.set === 'street';
  office3dR.group.visible = is3d && S.set === 'off3d';
  home3dR.group.visible = is3d && S.set === 'home3d';
  scene.environment = is3d ? (window.__envTex || null) : null;
  const night = S.set === 'roof' || shotAt(f).light === 'nightblue' || shotAt(f).light === 'explain' || shotAt(f).light === 'dusk';
  for (const c of clouds) c.material.color.set(night ? '#4a5068' : '#ffffff');
  waterU.t.value = f / 30;
  // REV: sun shafts are wide-shot dressing only — in close-ups the camera sits
  // inside the shaft's floor end and the additive plane washes out the frame.
  const SHAFT_OFF = ['calendar', 'filing', 'tape', 'clock', 'clock-b', 'oldbook', 'album', 'empty-a', 'empty-b', 'routine', 'twist-a', 'twist-b', 'tryit-a', 'tryit-b', 'payoff'];
  const shaftsOn = !SHAFT_OFF.includes(S.id);
  (office3dR.shafts || []).forEach((m) => { m.visible = shaftsOn; });
  (home3dR.shafts || []).forEach((m) => { m.visible = shaftsOn; });
  // office pie table: exactly one prop per shot
  pie10G.visible = S.id === 'pie10';
  pie50G.visible = S.id === 'pie50';
  tapeG.visible = S.id === 'tape';
  if (S.id === 'tape') { tapeH.scale.x = Math.max(0.05, S.tapeK); tapeV.scale.y = Math.max(0.05, S.tapeK); }
  // office calendar pages flip sequentially with calK; they tear off in office-flash
  // and stay gone until the calendar shot (the year vanished)
  offCalPages.forEach((pg, i) => {
    const k = Math.max(0, Math.min(1, S.calK * 2.2 - i * 0.6)); pg.rotation.x = -k * Math.PI;
    pg.visible = S.id === 'calendar' || (S.id === 'office-flash' && S.flashK < 0.25 + i * 0.25);
  });
  // flying calendar pages — REV2 (#24-rev2, 2026-12-02): the rev1 flight path ended
  // 1 m from the lens, 60° off-axis, so ZERO pages were ever visible in
  // office-flash (audit f0193/f0210), and the vanish burst ended 0.5–1.5 m from
  // the lens as one giant blurred page (audit f0245). New paths stay inside the
  // narrow 9:16 frustum at a readable distance (z ≈ −1…0, x ≈ −44.7 world).
  // Flash end positions (local office coords; world x = local − 45, camera axis
  // local x 0.3) — the burst starts here, so the cut reads as continuous.
  const FLY_ENDS = [[-0.55, 1.55, -0.9], [0.15, 1.05, -0.3], [0.85, 1.65, -0.7], [1.15, 1.15, -0.1], [-0.25, 1.75, -0.5], [0.55, 1.35, -1.0]];
  // Burst end positions — a small rise + outward drift, still z ≈ −1…0 so the
  // pages read as pages mid-flight, then they fade out in the last ~0.3 s.
  const BURST_ENDS = [[-0.75, 2.1, -1.0], [0.05, 1.7, -0.6], [1.05, 2.2, -0.9], [1.35, 1.6, -0.4], [-0.45, 2.3, -0.7], [0.65, 1.9, -0.9]];
  flyPages.forEach((m, i) => {
    let show = false;
    if (S.id === 'office-flash') {
      const k = Math.max(0, Math.min(1, (S.flashK - i * 0.12) / 0.3));
      if (k > 0) {
        show = true;
        const e = 1 - Math.pow(1 - k, 3);
        const s = [-2.2, 2.2, -5.86], t = FLY_ENDS[i];
        m.position.set(s[0] + (t[0] - s[0]) * e, s[1] + (t[1] - s[1]) * e, s[2] + (t[2] - s[2]) * e);
        // gentle tumble only — the rev1 spin (up to 3 rad) turned pages edge-on
        m.rotation.set(e * 0.6, e * 0.5 * (i % 2 ? 1 : -1), e * 0.8 * (i % 2 ? 1 : -1));
        m.material.opacity = 1;
      }
    } else if (S.id === 'office-vanish') {
      const k = S.vanishK;
      if (k > 0) {
        show = true;
        const e = k; // linear — pages drift steadily, mid-flight at "vanishes." (f244)
        const s = FLY_ENDS[i], t = BURST_ENDS[i];
        m.position.set(s[0] + (t[0] - s[0]) * e, s[1] + (t[1] - s[1]) * e, s[2] + (t[2] - s[2]) * e);
        m.rotation.set(e * 1.0, e * 0.6 * (i % 2 ? 1 : -1), e * 1.2 * (i % 2 ? 1 : -1));
        // clear in the last ~0.3 s (vanishK 0.8 → 1.0 ≈ f252–263) to reveal the empty desk
        m.material.opacity = 1 - Math.max(0, Math.min(1, (k - 0.8) / 0.2));
        if (m.material.opacity <= 0) show = false;
      }
    }
    m.visible = show;
  });
  // filing folder slides into the drawer; photos converge into it
  fileG.position.z = -4.6 - S.fileK * 0.85;
  filePhotos.forEach((ph, i) => {
    ph.position.lerpVectors(ph.userData.base, new THREE.Vector3(-7.7, 1.0, -4.6 - S.fileK * 0.85), S.fileK);
    ph.material.opacity = 1 - S.fileK * 0.7;
  });
  // home props by shot
  bookG.visible = S.id === 'oldbook';
  wallClock.visible = S.id === 'clock';
  brainPic.visible = false; // REV: replaced by the manuscript in clock-b
  msG.visible = S.id === 'clock-b';
  albumG.visible = S.id === 'album';
  albumPhotos.forEach((ph, i) => {
    const k = Math.max(0, Math.min(1, S.albumK * 2 - i * 0.3));
    ph.position.set(ph.userData.base.x + Math.sin(i * 2.1) * 0.3 * k, ph.userData.base.y + k * (0.5 + i * 0.12), ph.userData.base.z - k * 0.3);
    ph.rotation.y = k * (i - 1.5) * 0.5; ph.rotation.x = -k * 0.2;
  });
  const routineOn = S.id === 'routine' || S.id === 'twist-a' || S.id === 'twist-b';
  alarmG.visible = routineOn; plateG.visible = routineOn;
  if (S.id === 'routine') {
    alarmHandM.rotation.z = -S.clockK * Math.PI * 2 * 3;
    alarmHandH.rotation.z = -S.clockK * Math.PI * 2 * 0.5;
  }
  homeCal.visible = S.id === 'routine' || S.id === 'empty-a' || S.id === 'empty-b' || S.id === 'twist-a' || S.id === 'twist-b' || S.id === 'payoff';
  homeCalPages.forEach((pg, i) => { pg.rotation.x = -Math.sin(f * 0.25 + i * 1.7) * 0.35 * S.emptyK; });
  easelG.visible = S.id === 'tryit-a' || S.id === 'tryit-b';
  paintStrokes.forEach((st, i) => { st.material.opacity = Math.max(0, Math.min(1, S.paintK * 2 - i * 0.25)); });
  weekG.visible = S.id === 'payoff';
  // REV: day cells widen AND spread so the week visibly stretches
  weekCells.forEach((c) => { c.scale.x = 1 + S.stretchK * 0.7; c.position.x = c.userData.bx * (1 + S.stretchK * 0.6); });
  weekBar.scale.x = 1 + S.stretchK * 0.6;
  phoneG.visible = S.id === 'payoff';
  twistGlow.visible = S.id === 'twist-b';
  // REV2: glow reaches full opacity by twistK 0.125 (was linear — near-invisible
  // during the calendar beat at the shot's start)
  glowMats.forEach((m) => { m.opacity = Math.min(1, S.twistK * 8) * 0.5; });
  // rooftop: net sags once the fall is nearly done; brain dots pop in staggered
  // REV2: hide the tower's intermediate platforms during the fall (dropK > 0.02
  // ≈ f1289) — the volunteer falls past empty air, never onto a ledge
  towerMidPlats.forEach((p) => { p.visible = S.dropK < 0.02; });
  netG.position.y = 1.0 - Math.max(0, S.dropK - 0.9) * 10 * 0.35;
  netG.rotation.x = Math.max(0, S.dropK - 0.9) * 10 * 0.06;
  // REV2: dot scale uses ph/40 now (40 dots)
  brainDots.forEach((d) => {
    const k = Math.max(0, Math.min(1, S.dotsK * 2 - d.userData.ph / 40));
    const kb = Math.max(0, Math.min(1, S.dotsKb * 2.2 - (d.userData.ph / 40) * 1.2)); // REV: rapid pop-in inside braindots-b
    d.scale.setScalar(0.01 + Math.max(k, kb) * 0.99);
  });
  // REV2: the suitcase is a new-city prop — gate it to newcity-a/b (it leaked into
  // ageline-b as a stray red box at the frame edge, f1731)
  suitcaseG.visible = S.id === 'newcity-a' || S.id === 'newcity-b';
  // street: gold 10-year ribbon segment stretches with ribbonK
  ribbonGold.scale.x = 0.1 + S.ribbonK * 0.9;
  // REV: street set pieces are gated to their shots (the compact ribbon/easel/crowd
  // sit center-frame in newcity-a otherwise)
  const isAgeline = S.id.indexOf('ageline') === 0;
  crowdG.visible = isAgeline;
  ageBoards.forEach((b) => { b.visible = isAgeline; });
  cbG.visible = isAgeline;
  count499G.visible = S.id === 'ageline-b'; // REV2: number proof, wide shot only
  ageMiniBoards.forEach((b) => { b.visible = S.id === 'ageline-c'; }); // REV2: trio markers only
  ribbonG.visible = S.id === 'ribbon' || S.id === 'days-hours';
  streetEaselG.visible = S.id === 'newcity-b';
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
  await Promise.all([layoutOffice(put, office3dR), layoutHome(put, home3dR)]);
  window.__envTex = await setupRoomLight(renderer, scene, office3dR.group, { z: 0, fy: 0 });
  await setupRoomLight(renderer, scene, home3dR.group, { z: 0, fy: 0 });
  scene.environment = null; // worldState() toggles it per shot
}
window.ready = true;

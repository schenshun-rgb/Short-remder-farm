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
const DECK = 0; // ground level for all four sets (blob shadows sit at y 0.02)
const world = new THREE.Group(); scene.add(world);
// sea shader (open water — no river-bank edge term)
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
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
      float streak = smoothstep(.72, .78, noise(vW.xz*vec2(.8,.09) + vec2(0., -t*.6)));
      c = mix(c, glint, streak*.75);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});

// ---------- GAS (0,0,0): painted gas station, day ----------
// Camera looks -z from z~4.4. Centre aisle x -0.75..+0.75 is the safe zone;
// dressing beyond ~1.5 m only shows in wides (tonight fov 38 @ 7 m).
const gas = new THREE.Group(); gas.position.set(0, 0, 0); world.add(gas);
{
  const asphalt = toon({ color: '#3d3d42' }), concrete = toon({ color: '#8a8a86' }), curbM = toon({ color: '#b8b8b0' });
  const red = toon({ color: '#c03028' }), white = toon({ color: '#f0ede6' }), steel = toon({ color: '#9aa0a8' });
  const gnd = add(new THREE.PlaneGeometry(70, 44), asphalt, 0, 0, -4, gas, { cast: false }); gnd.rotation.x = -Math.PI / 2;
  const fore = add(new THREE.PlaneGeometry(16, 10), concrete, 0, 0.01, -1, gas, { cast: false }); fore.rotation.x = -Math.PI / 2;
  // sidewalk + curb behind the camera side
  const walk = add(new THREE.PlaneGeometry(70, 3), curbM, 0, 0.02, 3.2, gas, { cast: false }); walk.rotation.x = -Math.PI / 2;
  // canopy: 4 posts + roof (red band + white top), over the pumps
  for (const [x, z] of [[-3, -1.2], [3, -1.2], [-3, -4.2], [3, -4.2]])
    add(new THREE.CylinderGeometry(0.14, 0.14, 4.2, 10), steel, x, 2.1, z, gas);
  add(tbox(8.4, 0.35, 4.6, 2), red, 0, 4.35, -2.7, gas);
  add(tbox(8.4, 0.12, 4.6, 2), white, 0, 4.58, -2.7, gas);
  // 2 pumps under the canopy
  const pump = (x) => {
    const g = new THREE.Group(); g.position.set(x, 0, -1.2); gas.add(g);
    add(tbox(0.9, 1.6, 0.6, 1), red, 0, 0.8, 0, g);
    add(tbox(0.7, 0.5, 0.62, 1), white, 0, 1.35, 0, g);
    add(tbox(0.5, 0.28, 0.05, 1), toon({ color: '#222222' }), 0, 1.15, 0.31, g, { cast: false });
    const hose = add(new THREE.TorusGeometry(0.32, 0.05, 6, 12, Math.PI), toon({ color: '#222222' }), 0.48, 0.75, 0, g); hose.rotation.z = -Math.PI / 2;
  };
  pump(-1.5); pump(1.5);
  // tall price sign (board left blank — the $93 figure comes from the fxBig card)
  add(tbox(0.25, 5.2, 0.25, 1), steel, -4.5, 2.6, -3.2, gas);
  add(tbox(2.4, 3.4, 0.18, 1), white, -4.5, 4.6, -3.2, gas);
  add(tbox(2.4, 0.7, 0.2, 1), red, -4.5, 5.9, -3.2, gas);
  add(tbox(2.0, 0.5, 0.05, 1), toon({ color: '#222222' }), -4.5, 5.0, -3.1, gas, { cast: false });
  add(tbox(2.0, 0.5, 0.05, 1), toon({ color: '#222222' }), -4.5, 4.3, -3.1, gas, { cast: false });
  // a parked car (right side)
  const car = new THREE.Group(); car.position.set(3.2, 0, 1.4); car.rotation.y = -0.25; gas.add(car);
  add(tbox(1.9, 0.55, 4.3, 2), toon({ color: '#2a6a7a' }), 0, 0.55, 0, car);
  add(tbox(1.7, 0.5, 2.3, 2), toon({ color: '#1a4a5a' }), 0, 1.05, -0.2, car);
  for (const [x, z] of [[-0.85, 1.4], [0.85, 1.4], [-0.85, -1.4], [0.85, -1.4]])
    { const w = add(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 12), toon({ color: '#1a1a1a' }), x, 0.34, z, car); w.rotation.z = Math.PI / 2; }
  // street lamp + cones + oil cans + bin
  add(new THREE.CylinderGeometry(0.08, 0.1, 5.2, 8), steel, 4.2, 2.6, -3.4, gas);
  add(tbox(1.4, 0.12, 0.12, 1), steel, 3.6, 5.1, -3.4, gas);
  add(tbox(0.5, 0.25, 0.3, 1), toon({ color: '#ffe9a8' }), 3.0, 5.0, -3.4, gas);
  const coneM = toon({ color: '#e8641e' });
  for (const [x, z] of [[-2.6, 0.8], [2.6, 0.8], [-3.4, 0.8]])
    add(new THREE.ConeGeometry(0.22, 0.55, 10), coneM, x, 0.28, z, gas);
  for (const [x, z] of [[-2.2, -0.4], [-2.5, -0.4]])
    add(tbox(0.3, 0.4, 0.2, 1), toon({ color: '#c8a028' }), x, 0.2, z, gas);
  add(new THREE.CylinderGeometry(0.35, 0.32, 0.9, 12), steel, 4.6, 0.45, 0.6, gas);
  // distant buildings + hills behind the station
  const bld = [[-9, -14, 6, 9, 5], [-3, -17, 7, 12, 6], [4, -15, 5, 8, 5], [9, -18, 8, 11, 6], [-14, -16, 5, 7, 4]];
  for (const [x, z, w, h, d] of bld) {
    add(tbox(w, h, d, 2), toon({ color: '#7a7f8a' }), x, h / 2, z, gas, { cast: false });
    for (let wy = 2; wy < h - 1; wy += 2.4) for (let wx = -w / 2 + 1; wx < w / 2 - 0.6; wx += 1.6)
      add(tbox(0.7, 0.9, 0.05, 1), toon({ color: '#2b2430' }), x + wx, wy, z + d / 2 + 0.03, gas, { cast: false });
  }
  const rh = P.rng(7);
  for (let i = 0; i < 10; i++) { const h = add(new THREE.SphereGeometry(14 + rh() * 10, 16, 10), toon({ color: '#6a8a4a' }), -40 + i * 9, -4, -26 - rh() * 6, gas, { cast: false }); h.scale.y = 0.35; }
}

// ---------- STRAIT (-45,0,0): painted map room ----------
// Back wall z -4; the Hormuz map is an FX card on it (fxMapHormuz at z -3.8).
const strait = new THREE.Group(); strait.position.set(-45, 0, 0); world.add(strait);
{
  const wallM = toon({ color: '#5a6a72' }), floorM = texM(P.planks(1), 4, 4), woodM = toon({ color: '#6a4a2e' });
  const fl = add(new THREE.PlaneGeometry(16, 14), floorM, 0, 0, -1, strait, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(tbox(16, 4.2, 0.3, 2), wallM, 0, 2.1, -4, strait, { cast: false });
  add(tbox(0.3, 4.2, 14, 2), wallM, -8, 2.1, -1, strait, { cast: false });
  add(tbox(0.3, 4.2, 14, 2), wallM, 8, 2.1, -1, strait, { cast: false });
  // desk + papers + lamp
  add(tbox(2.6, 0.12, 1.3, 1), woodM, -0.5, 0.78, -1.6, strait);
  for (const [x, z] of [[-1.7, -2.1], [0.7, -2.1], [-1.7, -1.1], [0.7, -1.1]])
    add(tbox(0.12, 0.78, 0.12, 1), woodM, x, 0.39, z, strait);
  add(tbox(0.5, 0.03, 0.7, 1), toon({ color: '#f0ede6' }), -0.9, 0.86, -1.6, strait, { cast: false });
  add(tbox(0.5, 0.03, 0.7, 1), toon({ color: '#e8e2d0' }), -0.2, 0.86, -1.4, strait, { cast: false });
  // (desk lamp removed 2026-12-01: its shade intruded into the strait-a map CU)
  // rug under the desk
  const rug = add(new THREE.PlaneGeometry(4, 3), toon({ color: '#7a3a3a' }), -0.5, 0.015, -0.5, strait, { cast: false }); rug.rotation.x = -Math.PI / 2;
  // framed pictures + wall clock on the back wall
  for (const [x, y, c] of [[-2.6, 2.4, '#3a6a8a'], [2.6, 2.4, '#8a6a3a']]) {
    add(tbox(1.1, 1.4, 0.08, 1), toon({ color: '#2a2a2a' }), x, y, -3.82, strait, { cast: false });
    add(tbox(0.9, 1.2, 0.05, 1), toon({ color: c }), x, y, -3.77, strait, { cast: false });
  }
  const clock = add(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 20), toon({ color: '#f0ede6' }), 3.6, 3.0, -3.82, strait, { cast: false }); clock.rotation.x = Math.PI / 2;
  add(tbox(0.05, 0.3, 0.05, 1), toon({ color: '#222222' }), 3.6, 3.1, -3.76, strait, { cast: false });
  // bookshelf (left wall) with books
  add(tbox(0.5, 3.2, 2.6, 1), woodM, -7.7, 1.6, -2.5, strait);
  const bookCols = ['#a03030', '#3050a0', '#308040', '#c08020', '#703080'];
  for (let s = 0; s < 3; s++) for (let i = 0; i < 8; i++)
    add(tbox(0.3, 0.5, 0.22, 1), toon({ color: bookCols[(i + s) % 5] }), -7.7, 0.6 + s * 0.9, -3.5 + i * 0.28, strait, { cast: false });
  // floor lamp (right side)
  add(new THREE.CylinderGeometry(0.06, 0.09, 1.8, 8), toon({ color: '#2a2a2a' }), 3.2, 0.9, -2.8, strait);
  add(new THREE.ConeGeometry(0.35, 0.4, 10), toon({ color: '#e8c860' }), 3.2, 1.95, -2.8, strait);
}

// ---------- SEA (-90,0,0): painted night sea + warships + tanker ----------
const sea = new THREE.Group(); sea.position.set(-90, 0, 0); world.add(sea);
{
  const water = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(0, 0, -12);
  water.userData.nd = waterNd; water.receiveShadow = false; sea.add(water);
  const shipM = toon({ color: '#5a5f66' }), shipDark = toon({ color: '#3a3f46' }), tankerM = toon({ color: '#6a3a2a' });
  const warship = (x, z, rot) => {
    const g = new THREE.Group(); g.position.set(x, 0.15, z); g.rotation.y = rot; sea.add(g);
    add(tbox(6.5, 1.1, 1.9, 2), shipM, 0, 0.55, 0, g);
    add(tbox(1.6, 1.1, 1.3, 1), shipDark, -0.8, 1.6, 0, g);
    add(tbox(0.9, 0.7, 1.0, 1), shipM, 1.4, 1.45, 0, g);
    add(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 8), shipDark, 2.2, 1.9, 0, g);
    add(tbox(0.25, 0.9, 0.25, 1), shipDark, -2.6, 1.6, 0, g);
    return g;
  };
  warship(-1.2, -7, 0.12); warship(1.2, -10, -0.1);
  // tanker
  const tank = new THREE.Group(); tank.position.set(0, 0.15, -12); tank.rotation.y = 0.05; sea.add(tank);
  add(tbox(8.5, 1.4, 2.3, 2), tankerM, 0, 0.7, 0, tank);
  add(tbox(1.8, 1.6, 2.0, 1), toon({ color: '#e8e2d0' }), 3.2, 2.2, 0, tank);
  add(new THREE.CylinderGeometry(0.35, 0.4, 1.2, 10), toon({ color: '#c03028' }), 1.6, 2.0, 0, tank);
  // buoys
  for (const [x, z] of [[-6, -4], [5, -6], [-3, -14]])
    add(new THREE.ConeGeometry(0.35, 0.7, 8), toon({ color: '#e8641e' }), x, 0.35, z, sea);
  // distant dark coastline silhouette
  add(tbox(60, 2.5, 2, 2), toon({ color: '#0e1420' }), 0, 1.0, -42, sea, { cast: false });
}

// ---------- BASE (45,0,0): painted Bahrain base, dusk ----------
const base = new THREE.Group(); base.position.set(45, 0, 0); world.add(base);
{
  const concM = toon({ color: '#6a655e' }), hangM = toon({ color: '#66755f' }), sandM = toon({ color: '#a89878' });
  const gnd = add(new THREE.PlaneGeometry(44, 34), concM, 0, 0, -2, base, { cast: false }); gnd.rotation.x = -Math.PI / 2;
  // runway strip with dashes
  const rw = add(new THREE.PlaneGeometry(22, 4), toon({ color: '#2a2a2e' }), 0, 0.01, -2, base, { cast: false }); rw.rotation.x = -Math.PI / 2;
  for (let i = -9; i <= 9; i += 3) add(tbox(1.2, 0.02, 0.3, 1), toon({ color: '#f0ede6' }), i, 0.02, -2, base, { cast: false });
  // hangar wall + door
  add(tbox(18, 6, 0.6, 2), hangM, 0, 3, -7, base, { cast: false });
  add(tbox(6, 4.4, 0.2, 1), toon({ color: '#4a5a48' }), -2, 2.2, -6.6, base, { cast: false });
  for (const wx of [-6, -4.5]) add(tbox(1.0, 1.0, 0.1, 1), toon({ color: '#2b2430' }), wx, 4.2, -6.65, base, { cast: false });
  add(tbox(18, 0.5, 0.7, 2), toon({ color: '#4a5a4a' }), 0, 6.2, -7, base, { cast: false });
  // radar tower + dish
  add(new THREE.CylinderGeometry(0.3, 0.5, 4.5, 10), toon({ color: '#7a7f8a' }), 1.5, 2.25, -5, base);
  const dish = add(new THREE.SphereGeometry(1.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: '#9aa0a8' }), 1.5, 4.5, -5, base);
  dish.rotation.x = -0.5; dish.scale.y = 0.5;
  // flag pole + flag (Bahrain: white + red)
  add(new THREE.CylinderGeometry(0.06, 0.09, 6, 8), toon({ color: '#c8c8c0' }), -1.5, 3, -4, base);
  add(tbox(1.1, 0.6, 0.04, 1), toon({ color: '#f0ede6' }), -0.9, 5.5, -4, base, { cast: false });
  add(tbox(0.5, 0.6, 0.05, 1), toon({ color: '#a03030' }), -0.55, 5.5, -4, base, { cast: false });
  // sandbags + crates + fuel drums
  const sb = P.rng(11);
  for (let i = 0; i < 5; i++) { const s = add(new THREE.SphereGeometry(0.45, 10, 8), sandM, -2 + i * 0.55, 0.18, -0.8, base); s.scale.set(1, 0.5, 0.7); }
  for (const [x, z] of [[1.2, 0.3], [4.2, 0.5], [3.8, 1.2]])
    add(tbox(0.8, 0.8, 0.8, 1), toon({ color: '#6a5a3a' }), x, 0.4, z, base);
  for (const [x, z] of [[-3, -3.5], [-3.6, -3.2], [-3.3, -2.9]])
    add(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 12), toon({ color: '#3a5a6a' }), x, 0.45, z, base);
  // fence posts + rails behind
  for (let i = -6; i <= 6; i += 3) add(tbox(0.12, 1.6, 0.12, 1), toon({ color: '#5a5a57' }), i, 0.8, -9.5, base);
  add(tbox(12.5, 0.08, 0.08, 1), toon({ color: '#5a5a57' }), 0, 1.5, -9.5, base);
  add(tbox(12.5, 0.08, 0.08, 1), toon({ color: '#5a5a57' }), 0, 0.9, -9.5, base);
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
  // clouds tint by set: dark for night sea / dusk base, white for day sets
  const night = S.set === 'sea' || S.set === 'base';
  for (const c of clouds) c.material.color.set(night ? '#4a5068' : '#ffffff');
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
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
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
  inkU.px.value = 2.5;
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

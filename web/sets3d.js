// sets3d.js — 3D sets ported from claude-3d-animated-shorts into the cartoon-audio-short kit.
// SOURCE: engine/main.js (office/home room shell, put(), RoomEnvironment lighting) and
// engine/world.js (rail world, ported separately as world3d.js).
// Characters stay 2D cards; this module only builds SETS. The kit's pipeline, shot
// language, captions, grade/DOF and ink pass are unchanged.
// Three.js stays r160 (the kit's vendored version). Addons live in ./lib/addons/.
//
// Room coordinates (same as the 3D skill): room origin (ox, oz) = centre of the
// furniture line; FY = floor height; ZB = back wall z, ZF = front edge z.
// People stand at z = Z + 2.4, facing -z (toward the back wall / furniture).
import * as THREE from './lib/three.module.js';
import { RoundedBoxGeometry } from './lib/addons/geometries/RoundedBoxGeometry.js';

// ---------- furniture loader (port of put() / kitScale() / load() from main.js) ----------
// Kits: 'polyhaven' (Poly Haven CC0 scans, fetched — see scripts/fetch-polyhaven.py),
// 'kenney' (Kenney Furniture Kit 2.0, CC0, .glb), 'kaykit' (KayKit Furniture Bits 1.0,
// CC0, .gltf + one texture atlas). One scale per kit keeps pieces in proportion:
// Kenney desk -> 0.66 m, KayKit table_medium -> 0.62 m (people are ~1.45 m).
// Props get real PBR materials, NO ink hulls — the kit's ink pass outlines world
// geometry from the normal/depth buffer instead.
// CDN-first model loading — see ~/workspace/expr-merge/kit3d-sets/CDN_URLS.md
// for the full URL map and verification notes. The farm repo cannot hold the
// 420 binary model files (github push-files rejects non-UTF-8 content), so
// farm renders load the models from public CDNs at render time and fall back
// to the local assets/props/ copy when a fetch fails. Local renders work
// unchanged (the fallback path is the same one they always used).
//  - Kenney/KayKit: jsDelivr mirror of thuann-vn/claude-3d-animated-shorts
//    (pinned commit; .glb self-contained, KayKit .bin/atlas resolve relatively
//    in the same CDN folder).
//  - Poly Haven: dl.polyhaven.org. The .bin resolves relatively from the gltf
//    folder, BUT the textures do NOT live under the gltf folder's textures/
//    subfolder — they are under Models/jpg/1k/<id>/ — so the .gltf JSON is
//    fetched, its image URIs rewritten to the absolute jpg URLs, then parsed
//    with resourcePath = the gltf folder URL.
const CDN_KENNEY = 'https://cdn.jsdelivr.net/gh/thuann-vn/claude-3d-animated-shorts@f5b4c4aebfc5eeb7acc51fac1f29bfef10389ff5/engine/assets/props/kenney/';
const CDN_KAYKIT = 'https://cdn.jsdelivr.net/gh/thuann-vn/claude-3d-animated-shorts@f5b4c4aebfc5eeb7acc51fac1f29bfef10389ff5/engine/assets/props/kaykit/';
const CDN_PH_GLTF = (id) => `https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/${id}/`;
const CDN_PH_TEX = (id) => `https://dl.polyhaven.org/file/ph-assets/Models/jpg/1k/${id}/`;
export async function makePropLoader(assetBase = './assets/props/') {
  const { GLTFLoader } = await import('./lib/addons/loaders/GLTFLoader.js');
  const GL = new GLTFLoader(), CACHE = {};
  // dl.polyhaven.org returned 404s in multi-minute windows repeatedly on
  // 2026-11-30 (~02:30, ~02:45, ~03:00 UTC) for URLs that 200 before and
  // after, both from curl and from Node fetch — transient origin flakiness
  // (possibly per-IP rate limiting on this VM's shared egress; the farm
  // runners have their own IPs). CDN loads therefore retry (3 attempts,
  // ~0.8s + ~2s backoff) before giving up to the local fallback, and every
  // CDN fetch is capped by a 25s timeout: a hung connection must fail fast
  // instead of hanging the whole render init (observed hung fetches from
  // this VM's egress). The local fallback is NOT retried (a local 404 is
  // deterministic). Worst case when the CDN is fully down: ~3s per unique
  // model, ~80s for a full office+home load — inside the render ready timeout.
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const withTimeout = (p, ms, label) => Promise.race([
    p, new Promise((_, rej) => setTimeout(() => rej(new Error(`timeout ${ms}ms ${label}`)), ms)),
  ]);
  const retryCDN = async (fn, label) => {
    let last;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try { return await fn(); }
      catch (e) {
        last = e;
        if (attempt < 3) { console.warn(`[sets3d] CDN retry ${attempt}/3 for ${label}: ${e.message}`); await sleep(attempt === 1 ? 800 : 2000); }
      }
    }
    throw last;
  };
  // load(rel) — rel is a path relative to assets/props/, e.g. 'kenney/desk.glb'
  // or 'polyhaven/metal_office_desk/metal_office_desk.gltf'. Tries the CDN
  // first, falls back to the local copy on any failure.
  const loadPolyHavenCDN = async (id) => {
    const dir = CDN_PH_GLTF(id);
    const r = await fetch(dir + id + '.gltf', { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`HTTP ${r.status} ${dir}${id}.gltf`);
    const j = await r.json();
    const texBase = CDN_PH_TEX(id);
    for (const img of j.images || [])
      if (typeof img.uri === 'string' && img.uri.startsWith('textures/'))
        img.uri = texBase + img.uri.slice('textures/'.length);
    return withTimeout(
      new Promise((res, rej) => GL.parse(JSON.stringify(j), dir, res, rej)),
      25000, `polyhaven/${id}`);
  };
  const load = async (rel) => {
    if (CACHE[rel]) return CACHE[rel];
    const p = (async () => {
      if (rel.startsWith('kenney/')) {
        try { return await retryCDN(() => withTimeout(GL.loadAsync(CDN_KENNEY + rel.slice(7)), 25000, rel), rel); }
        catch (e) { console.warn(`[sets3d] CDN failed for ${rel}, using local copy: ${e.message}`); }
      } else if (rel.startsWith('kaykit/')) {
        try { return await retryCDN(() => withTimeout(GL.loadAsync(CDN_KAYKIT + rel.slice(7)), 25000, rel), rel); }
        catch (e) { console.warn(`[sets3d] CDN failed for ${rel}, using local copy: ${e.message}`); }
      } else if (rel.startsWith('polyhaven/')) {
        try { return await retryCDN(() => loadPolyHavenCDN(rel.split('/')[1]), rel); }
        catch (e) { console.warn(`[sets3d] CDN failed for ${rel}, using local copy: ${e.message}`); }
      }
      return await GL.loadAsync(assetBase + rel);
    })();
    CACHE[rel] = p;
    return p;
  };
  const kScale = {};
  const kitScale = async (kit) => {
    if (kScale[kit]) return kScale[kit];
    const ref = kit === 'kenney' ? 'kenney/desk.glb'
      : kit === 'polyhaven' ? 'polyhaven/metal_office_desk/metal_office_desk.gltf'
      : 'kaykit/table_medium.gltf';
    const g = await load(ref);
    const b = new THREE.Box3().setFromObject(g.scene);
    return (kScale[kit] = (kit === 'kaykit' ? 0.62 : 0.66) / (b.max.y - b.min.y));
  };
  const hull = (w) => {
    const m = new THREE.MeshBasicMaterial({ color: '#2a1612', side: THREE.BackSide });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>',
        `transformed += normalize(normal) * ${w.toFixed(4)};\n#include <project_vertex>`);
    };
    m.customProgramCacheKey = () => 'fh' + w;
    return m;
  };
  // put(kit, name, x, z, ry, {k, y, noInk}) — places one furniture piece in `parent`
  // (default parent = the room group passed to buildRoom). Returns the placed object.
  const put = async (parent, kit, name, x, z, ry = 0, o = {}) => {
    const src = kit === 'polyhaven'
      ? `polyhaven/${name}/${name}.gltf`
      : `${kit}/${name}.${kit === 'kenney' ? 'glb' : 'gltf'}`;
    const g = await load(src);
    const k = (await kitScale(kit)) * (o.k || 1);
    const obj = g.scene.clone(true);
    const ms = [];
    obj.traverse((m) => { if (m.isMesh) ms.push(m); });
    ms.forEach((m) => {
      const mat = m.material;
      if (kit === 'polyhaven') {
        // Poly Haven: keep the scanned PBR materials as-is.
        m.castShadow = m.receiveShadow = true;
        if (mat.map) mat.map.anisotropy = 8;
        return;
      }
      m.material = new THREE.MeshStandardMaterial({
        color: mat.color ? mat.color.clone() : new THREE.Color('#ffffff'),
        map: mat.map || null,
        roughness: Math.max(0.45, mat.roughness ?? 0.7),
        metalness: Math.min(0.2, mat.metalness ?? 0),
      });
      m.castShadow = true; m.receiveShadow = true;
      if (!o.noInk && o.propInk) { const h = new THREE.Mesh(m.geometry, hull(0.012 / k)); m.add(h); }
    });
    const FY = o.floorY ?? 0;
    obj.name = name; obj.scale.setScalar(k); obj.rotation.y = ry;
    obj.position.set(x, o.y ?? FY, z);
    parent.add(obj);
    if (kit === 'polyhaven') {
      // footprint centred on (x, z), sitting on the floor/desk
      obj.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(obj);
      const c2 = bb.getCenter(new THREE.Vector3());
      obj.position.x += x - c2.x; obj.position.z += z - c2.z;
      obj.position.y += (o.y ?? FY) - bb.min.y;
    }
    return obj;
  };
  return { put, kitScale };
}

// put() that never throws: logs the missing piece and continues, so one absent
// model cannot kill a whole set. Returns null on failure.
export async function safePut(put, parent, kit, name, x, z, ry = 0, o = {}) {
  try { return await put(parent, kit, name, x, z, ry, o); }
  catch (e) { console.warn(`[sets3d] missing prop ${kit}/${name}: ${e.message}`); return null; }
}

// ---------- room shell (port of the office/home room in main.js) ----------
// Room: 18 m wide, back wall at ZB, front edge at ZF, 4.2 m walls, wood-plank floor,
// teal back wall + tan side walls, ceiling, skirting, strip lights, windows with
// sky + city blocks, whiteboard, wall clock, poster, water cooler, sun shafts
// (additive gradient planes + bright floor patches where the light lands).
// MeshStandardMaterial throughout (roughness 0.75) — real shading, lit by the
// sun + hemisphere + RoomEnvironment + point lights (see setupRoomLight).
export function buildRoom(scene, set = 'office', origin = { x: 0, z: 0, fy: 0 }) {
  const { x: OX, z: Z, fy: FY } = origin;
  const O = new THREE.Group();
  O.position.set(OX, 0, 0);
  scene.add(O);
  const tm = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0 });
  const ob = (w, h, d, c, x, y, z, o = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.mat || tm(c));
    m.position.set(x, y, z);
    m.castShadow = !!o.cast; m.receiveShadow = true;
    if (o.ink) {
      const k = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: '#2a1612', side: THREE.BackSide }));
      k.scale.setScalar(1 + o.ink); m.add(k);
    }
    O.add(m); return m;
  };
  const W0 = 18, ZB = Z - 6, ZF = Z + 9;
  // floor (light wood planks, canvas texture), back + side walls, ceiling, skirting
  const fc = document.createElement('canvas'); fc.width = fc.height = 256;
  { const g = fc.getContext('2d');
    for (let i = 0; i < 8; i++) {
      g.fillStyle = ['#b98552', '#a8754a', '#c08e5c', '#a36f43'][i % 4];
      g.fillRect(0, i * 32, 256, 32);
      g.fillStyle = 'rgba(90,60,30,0.25)';
      g.fillRect(0, i * 32, 256, 2); g.fillRect((i * 97) % 256, i * 32, 2, 32);
    } }
  const ft = new THREE.CanvasTexture(fc);
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(6, 5);
  ft.colorSpace = THREE.SRGBColorSpace;
  ob(W0, 0.1, ZF - ZB, '#ffffff', 0, FY - 0.05, (ZB + ZF) / 2,
    { mat: new THREE.MeshStandardMaterial({ map: ft, roughness: 0.45, metalness: 0 }) });
  ob(W0, 4.2, 0.2, '#5f9a8c', 0, FY + 2.1, ZB); // deeper teal back wall
  for (const sx of [-1, 1]) ob(0.2, 4.2, ZF - ZB, '#c9a77c', sx * W0 / 2, FY + 2.1, (ZB + ZF) / 2); // tan side walls
  ob(W0, 0.1, ZF - ZB, '#fbf8f2', 0, FY + 4.25, (ZB + ZF) / 2); // ceiling
  ob(W0, 0.18, 0.06, '#8a6a4a', 0, FY + 0.09, ZB + 0.12); // skirting
  for (const x of [-5, 0, 5]) ob(2.6, 0.06, 0.4, '#ffffff', x, FY + 4.15, Z - 1,
    { mat: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.5) }) }); // strip lights
  // windows with sky + city, whiteboard, wall clock, poster
  const gradT = (() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, 'rgba(255,236,200,0.55)'); gr.addColorStop(0.6, 'rgba(255,226,180,0.22)');
    gr.addColorStop(1, 'rgba(255,220,170,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const shaftM = new THREE.MeshBasicMaterial({
    map: gradT, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  const patchT = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,232,190,0.7)'); gr.addColorStop(0.7, 'rgba(255,225,180,0.35)');
    gr.addColorStop(1, 'rgba(255,220,170,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  // #24 REV 2026-12-02: sun shafts are set dressing for WIDE shots only — in
  // close-ups the camera sits inside the shaft's floor end and the additive
  // plane washes out the frame (calendar f0482). Collect the shaft + patch
  // meshes so main.js can hide them per shot (S.shafts === false).
  const sunShafts = [];
  for (const x of [-6.2, -3.2]) { // sunlight shaft: window -> floor, plus the bright patch where it lands
    const yT = FY + 3.2, yB = FY + 1.4, zW = ZB + 0.2, zF = ZB + 5.6;
    const g = new THREE.BufferGeometry();
    const v = [x - 1.15, yT, zW, x + 1.15, yT, zW, x + 1.5, FY + 0.02, zF, x - 1.5, FY + 0.02, zF,
      x - 1.15, yB, zW, x + 1.15, yB, zW, x + 1.5, FY + 0.02, zF - 2.6, x - 1.5, FY + 0.02, zF - 2.6];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0], 2));
    g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 0, 4, 7, 0, 7, 3, 1, 5, 6, 1, 6, 2]);
    const sh = new THREE.Mesh(g, shaftM); sh.renderOrder = 5; O.add(sh); sunShafts.push(sh);
    const pt = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.0),
      new THREE.MeshBasicMaterial({ map: patchT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    pt.rotation.x = -Math.PI / 2; pt.position.set(x, FY + 0.012, zF - 1.4); O.add(pt); sunShafts.push(pt);
    ob(2.4, 1.8, 0.05, '#ffffff', x, FY + 2.3, ZB + 0.12,
      { mat: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.75, 0.95) }) });
    ob(2.6, 0.1, 0.12, '#f7f5f0', x, FY + 3.25, ZB + 0.15);
    ob(2.6, 0.1, 0.12, '#f7f5f0', x, FY + 1.35, ZB + 0.15);
    ob(0.08, 1.9, 0.12, '#f7f5f0', x, FY + 2.3, ZB + 0.15);
    for (let k = 0; k < 4; k++) ob(0.35, 0.4 + (k * 37 % 5) * 0.12, 0.03, '#7da7c9',
      x - 0.9 + k * 0.6, FY + 1.6 + (0.2 + (k * 37 % 5) * 0.06), ZB + 0.14,
      { mat: new THREE.MeshBasicMaterial({ color: '#7da7c9' }) }); // city blocks outside
  }
  if (set === 'office') ob(3.4, 1.6, 0.06, '#ffffff', 2.2, FY + 2.4, ZB + 0.14, { ink: 0.02 }); // whiteboard
  ob(3.5, 0.08, 0.15, '#9aa3ad', 2.2, FY + 1.56, ZB + 0.2); // whiteboard tray
  if (set === 'office') {
    for (const [x, y, w, c] of [[1.2, 2.8, 1.0, '#e8442a'], [2.6, 2.5, 1.3, '#3d7be0'], [1.5, 2.2, 0.8, '#2fa36b']])
      ob(w, 0.05, 0.02, c, x, FY + y, ZB + 0.19, { mat: new THREE.MeshBasicMaterial({ color: c }) }); // whiteboard markers
  }
  { // wall clock
    const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 32), tm('#ffffff'));
    ck.rotation.x = Math.PI / 2; ck.position.set(5.6, FY + 3.2, ZB + 0.15); O.add(ck);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 32), tm('#2a1612'));
    rim.position.copy(ck.position); O.add(rim);
    for (const [l, a] of [[0.2, 0.6], [0.26, 2.2]]) {
      const hd = new THREE.Mesh(new THREE.BoxGeometry(0.025, l, 0.01), tm('#2a1612'));
      hd.geometry.translate(0, l / 2, 0);
      hd.position.set(5.6, FY + 3.2, ZB + 0.2); hd.rotation.z = -a; O.add(hd);
    }
  }
  ob(1.1, 1.5, 0.04, '#f2cf2c', 7.3, FY + 2.4, ZB + 0.14, { ink: 0.02 }); // poster
  // water cooler + jug
  ob(0.5, 1.1, 0.5, '#f2f0ea', 8.4, FY + 0.55, Z + 1.5, { ink: 0.02 });
  { const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 16),
      new THREE.MeshBasicMaterial({ color: '#9fd3f5', transparent: true, opacity: 0.85 }));
    jug.position.set(8.4, FY + 1.35, Z + 1.5); O.add(jug); }
  return { group: O, Z, ZB, ZF, FY, W0, shafts: sunShafts };
}

// ---------- room lighting (port of main.js: RoomEnvironment + point lights) ----------
// r160 has no scene.environmentIntensity (added r163), so the 0.55 level is applied
// per-material via envMapIntensity in applyEnvIntensity() below.
export async function setupRoomLight(renderer, scene, roomGroup, origin = { z: 0, fy: 0 }) {
  const { RoomEnvironment } = await import('./lib/addons/environments/RoomEnvironment.js');
  const pm = new THREE.PMREMGenerator(renderer);
  const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  applyEnvIntensity(roomGroup, 0.55);
  const { z: Z, fy: FY } = origin;
  for (const x of [-5, 0, 5]) {
    const pl = new THREE.PointLight('#ffe2b8', 6, 9, 1.6);
    pl.position.set(x, FY + 3.6, Z - 1);
    roomGroup.add(pl);
  }
  return envTex;
}
export function applyEnvIntensity(group, v = 0.55) {
  group.traverse((o) => {
    if (o.isMesh && o.material && o.material.isMeshStandardMaterial) o.material.envMapIntensity = v;
  });
}
// NOTE: the 3D skill also runs post.addAO() (n8ao ambient occlusion, npm package).
// The kit has its own ink + DOF passes and does not vendor n8ao/postprocessing,
// so AO is NOT ported. Contact shadows under furniture come from the sun shadow
// map + the kit's ink pass instead.

// ---------- furniture layouts (port of main.js SET === 'office' / 'home') ----------
// Office: Poly Haven CC0 scans (desks, chairs, lamps, plants, shelves) + Kenney
// monitors; falls back to Kenney desk/chair if a Poly Haven model is missing.
export async function layoutOffice(put, R) {
  const { Z, ZB, FY } = R, ZD = Z - 2.9; // desk line, same as the 3D skill
  const P = (kit, name, x, z, ry = 0, o = {}) => safePut(put, R.group, kit, name, x, z, ry, { floorY: FY, ...o });
  for (const [i, x] of [-6.2, -2.1, 2.1, 6.2].entries()) {
    if (!(await P('polyhaven', 'metal_office_desk', x, ZD, 0))) await P('kenney', 'desk', x, ZD, 0);
    await P('kenney', i === 1 ? 'laptop' : 'computerScreen', x, ZD, 0, { y: FY + 0.66 });
    if (i !== 1) {
      await P('kenney', 'computerKeyboard', x, ZD + 0.12, 0, { y: FY + 0.66 });
      await P('kenney', 'computerMouse', x + 0.35, ZD + 0.12, 0, { y: FY + 0.66 });
    }
    if (!(await P('polyhaven', 'modern_arm_chair_01', x + 0.1, ZD - 0.8, Math.PI))) await P('kenney', 'chairDesk', x + 0.1, ZD - 0.8, Math.PI);
    await P('polyhaven', i % 2 ? 'office_notepads' : 'clipboard', x - 0.55, ZD + 0.05, 0.4, { y: FY + 0.66 });
  }
  await P('polyhaven', 'desk_lamp_arm_01', -6.75, ZD - 0.15, 0.6, { y: FY + 0.66 });
  await P('polyhaven', 'desk_lamp_arm_01', 6.75, ZD - 0.15, -0.6, { y: FY + 0.66 });
  await P('polyhaven', 'alarm_clock_01', 2.7, ZD - 0.15, -0.3, { y: FY + 0.66 });
  await P('polyhaven', 'potted_plant_04', -1.6, ZD - 0.2, 0, { y: FY + 0.66 });
  await P('polyhaven', 'ceramic_vase_01', 6.0, ZD - 0.25, 0, { y: FY + 0.66 });
  await P('polyhaven', 'Shelf_01', 7.6, ZB + 0.35, 0);
  await P('polyhaven', 'book_encyclopedia_set_01', 7.6, ZB + 0.35, 0, { y: FY + 1.0 });
  await P('polyhaven', 'drawer_cabinet', -7.7, ZB + 0.45, 0);
  await P('polyhaven', 'painted_wooden_shelves', -4.7, ZB + 0.3, 0);
  await P('polyhaven', 'pachira_aquatica_01', -8.5, Z + 2.8, 0);
  await P('polyhaven', 'potted_plant_01', 8.5, ZB + 1.4, 0);
  await P('polyhaven', 'potted_plant_02', -8.5, Z - 1.2, 0);
  await P('polyhaven', 'CoffeeCart_01', 8.4, Z + 0.4, -Math.PI / 2);
  await P('polyhaven', 'hanging_picture_frame_01', -8.95, Z - 3.4, Math.PI / 2, { y: FY + 1.7 });
  await P('polyhaven', 'hanging_picture_frame_02', 8.95, Z - 3.6, -Math.PI / 2, { y: FY + 1.7 });
  await P('polyhaven', 'fire_alarm', 5.2, ZB + 0.12, 0, { y: FY + 2.6 });
  for (const x of [-5, 0, 5]) await P('polyhaven', 'mounted_fluorescent_lights', x, Z - 1, 0, { y: FY + 4.05 });
  await P('kaykit', 'rug_rectangle_stripes_A', 0, Z + 0.4, 0, { k: 2.2, y: FY + 0.005, noInk: true });
}

// Home: living room + kitchen corner — Kenney + KayKit only (no Poly Haven needed).
export async function layoutHome(put, R) {
  const { Z, ZB, FY } = R;
  const P = (kit, name, x, z, ry = 0, o = {}) => safePut(put, R.group, kit, name, x, z, ry, { floorY: FY, ...o });
  await P('kaykit', 'couch_pillows', -1.2, ZB + 1.1, 0, { k: 1.25 });
  await P('kaykit', 'armchair_pillows', -4.6, Z - 2.6, 0.7, { k: 1.25 });
  await P('kaykit', 'table_low', -1.2, Z - 2.4, 0, { k: 1.2 });
  await P('kaykit', 'rug_rectangle_stripes_B', -1.2, Z - 2.4, 0, { k: 2.6, y: FY + 0.005, noInk: true });
  await P('kaykit', 'lamp_standing', -3.6, ZB + 0.8, 0, { k: 1.3 });
  await P('kaykit', 'shelf_B_large_decorated', 1.9, ZB + 0.5, 0, { k: 1.2 });
  await P('kenney', 'cabinetTelevision', -8.5, Z - 2.4, Math.PI / 2);
  await P('kenney', 'televisionModern', -8.5, Z - 2.4, Math.PI / 2, { y: FY + 0.5 });
  for (const [n, x, y] of [['pictureframe_large_B', -2.6, 2.4], ['pictureframe_medium', -0.2, 2.6], ['pictureframe_small_C', 0.6, 2.2]])
    await P('kaykit', n, x, ZB + 0.15, 0, { y: FY + y });
  await P('kenney', 'kitchenFridge', 4.4, ZB + 0.55, 0);
  await P('kenney', 'kitchenCabinet', 5.4, ZB + 0.55, 0);
  await P('kenney', 'kitchenStove', 6.3, ZB + 0.55, 0);
  await P('kenney', 'kitchenSink', 7.2, ZB + 0.55, 0);
  await P('kenney', 'kitchenCabinetUpper', 5.4, ZB + 0.3, 0, { y: FY + 1.35 });
  await P('kenney', 'kitchenCoffeeMachine', 5.4, ZB + 0.55, 0, { y: FY + 0.62 });
  await P('kenney', 'tableRound', 6, Z - 1.5, 0);
  for (const a of [0, 2.1, 4.2])
    await P('kaykit', 'chair_A_wood', 6 + Math.sin(a) * 0.75, Z - 1.5 + Math.cos(a) * 0.75, a + Math.PI);
  await P('kenney', 'pottedPlant', -8.4, ZB + 1.0, 0, { k: 1.4 });
  await P('kaykit', 'cactus_medium_A', 8.4, Z + 1.5, 0, { k: 1.3 });
  await P('kenney', 'ceilingFan', -1.2, Z - 2.4, 0, { y: FY + 3.4 });
}

// ---------- generic street (outdoor 3D set — landed 2026-12-02, skill-upgrade-street trial, user-approved) ----------
// Generic city street, usable for any 'why' video that needs a street:
// asphalt road with lane dashes + zebra crossing, concrete sidewalks with
// curbs, a row of shop buildings with canvas-texture facades (window grids,
// lit windows, ground-floor shops with lettered signs + striped awnings),
// procedural street lamps + traffic light, two parked cars, sidewalk trees,
// instanced bollards (also exercises the ndMat instancing fix in a third
// context), distant skyline + clouds. Outdoor set: lit by the kit sun +
// hemisphere light (no RoomEnvironment), like the park.
// Actors stand on the near sidewalk at z ~ 0.8, facing +z (toward the
// camera); road runs along x at z -2..-9; shop facades at z ~ -11.5;
// camera wide [0,1.6,8.0] (same as park/lab).
export function buildStreet(scene, origin = { x: 0, z: 0, fy: 0 }) {
  const { x: OX, z: Z, fy: FY } = origin;
  const O = new THREE.Group();
  O.position.set(OX, 0, 0);
  scene.add(O);
  const tm = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
  const ob = (w, h, d, c, x, y, z, o = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.mat || tm(c));
    m.position.set(x, y, z);
    m.castShadow = !!o.cast; m.receiveShadow = true;
    if (o.ry) m.rotation.y = o.ry;
    if (o.rx) m.rotation.x = o.rx;
    if (o.rz) m.rotation.z = o.rz;
    O.add(m); return m;
  };
  const mesh = (geo, mat, x, y, z, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = o.cast ?? true; m.receiveShadow = true;
    if (o.ry) m.rotation.y = o.ry;
    if (o.rx) m.rotation.x = o.rx;
    if (o.rz) m.rotation.z = o.rz;
    O.add(m); return m;
  };
  let sd = 2026;
  const R = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;

  // --- base ground: dull city ground under everything (no void at frame edges) ---
  const gc = document.createElement('canvas'); gc.width = gc.height = 256;
  { const g = gc.getContext('2d');
    g.fillStyle = '#8d8f8a'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = ['#7f817c', '#9a9c97', '#868882'][i % 3];
      g.globalAlpha = 0.5;
      g.fillRect(R() * 256, R() * 256, 2 + R() * 4, 2 + R() * 3);
    }
    g.globalAlpha = 1; }
  const gt = new THREE.CanvasTexture(gc);
  gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(40, 40);
  gt.colorSpace = THREE.SRGBColorSpace;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300),
    new THREE.MeshStandardMaterial({ map: gt, roughness: 1, metalness: 0 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, FY, Z - 40);
  ground.receiveShadow = true; O.add(ground);

  // --- sidewalks: pale concrete with speckle + expansion joints ---
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  { const g = sc.getContext('2d');
    g.fillStyle = '#b9b6ae'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = ['#a9a69e', '#c6c3bb', '#b0ada5'][i % 3];
      g.globalAlpha = 0.5; g.fillRect(R() * 256, R() * 256, 2, 2);
    }
    g.globalAlpha = 1; g.fillStyle = 'rgba(90,88,80,0.55)';
    for (let i = 0; i <= 4; i++) g.fillRect(i * 64 - 1, 0, 2, 256); }
  const st = new THREE.CanvasTexture(sc);
  st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(12, 1);
  st.colorSpace = THREE.SRGBColorSpace;
  const swMat = new THREE.MeshStandardMaterial({ map: st, roughness: 0.95, metalness: 0 });
  // near sidewalk runs from the curb (z -1.8) all the way to the camera
  // (z +6.2) — R1 left the foreground as featureless base ground.
  const sw1 = new THREE.Mesh(new THREE.PlaneGeometry(60, 8), swMat);
  sw1.rotation.x = -Math.PI / 2; sw1.position.set(0, FY + 0.01, 2.2); sw1.receiveShadow = true; O.add(sw1);
  const sw2 = new THREE.Mesh(new THREE.PlaneGeometry(60, 2.2), swMat);
  sw2.rotation.x = -Math.PI / 2; sw2.position.set(0, FY + 0.01, -10); sw2.receiveShadow = true; O.add(sw2);
  // curbs: raised concrete edges between sidewalk and road
  ob(60, 0.16, 0.18, '#a3a099', 0, FY + 0.08, -1.85);
  ob(60, 0.16, 0.18, '#a3a099', 0, FY + 0.08, -9.05);

  // --- road: dark asphalt, speckle + faint patch stains ---
  const ac = document.createElement('canvas'); ac.width = ac.height = 256;
  { const g = ac.getContext('2d');
    g.fillStyle = '#4a4a4d'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2200; i++) {
      g.fillStyle = ['#3d3d40', '#565659', '#434346'][i % 3];
      g.globalAlpha = 0.6; g.fillRect(R() * 256, R() * 256, 2, 2);
    }
    g.globalAlpha = 0.16;
    for (let i = 0; i < 14; i++) {
      g.fillStyle = '#2e2e31';
      g.beginPath(); g.ellipse(R() * 256, R() * 256, 12 + R() * 26, 8 + R() * 18, R() * 3, 0, 7); g.fill();
    }
    g.globalAlpha = 1; }
  const at = new THREE.CanvasTexture(ac);
  at.wrapS = at.wrapT = THREE.RepeatWrapping; at.repeat.set(10, 1.2);
  at.colorSpace = THREE.SRGBColorSpace;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 7),
    new THREE.MeshStandardMaterial({ map: at, roughness: 0.95, metalness: 0 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, FY + 0.005, -5.5);
  road.receiveShadow = true; O.add(road);
  // centre lane dashes (yellow) + zebra crossing at x 2..6.5
  for (let x = -28; x <= 28; x += 4) ob(1.6, 0.02, 0.18, '#d8b93a', x, FY + 0.02, -5.5, { mat: tm('#d8b93a', 0.7) });
  for (let k = 0; k < 6; k++) ob(0.55, 0.02, 3.6, '#e8e6df', 2.0 + k * 0.9, FY + 0.02, -5.5, { mat: tm('#e8e6df', 0.7) });

  // --- shop buildings: plain box + canvas-texture facade plane on the front ---
  // Facade canvas: plaster base, window grid (a few warm-lit), ground-floor
  // shopfront (glass + door) and a lettered sign band — in-world text, the
  // kind the kit's show-don't-write rule explicitly allows (street sign).
  const facadeTex = (base, trim, sign, signBg, floors, cols) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.06)';
      g.fillRect(R() * 256, R() * 512, 3, 3);
    }
    // window grid (top floors)
    const ww = 256 / cols;
    for (let fl = 1; fl < floors; fl++) {
      const y = 30 + fl * ((512 - 170 - 30) / floors);
      for (let co = 0; co < cols; co++) {
        const lit = R() < 0.22;
        g.fillStyle = trim; g.fillRect(co * ww + 6, y - 6, ww - 12, 62);
        g.fillStyle = lit ? '#ffd98a' : ['#2b3542', '#33404f', '#25303c'][Math.floor(R() * 3)];
        g.fillRect(co * ww + 10, y - 2, ww - 20, 54);
        g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(co * ww + 10, y - 2, ww - 20, 8);
        g.fillStyle = trim; g.fillRect(co * ww + ww / 2 - 2, y - 2, 4, 54); // mullion
      }
    }
    // shopfront: glass band + door + sign band with the shop name
    const sy = 512 - 150;
    g.fillStyle = signBg; g.fillRect(0, sy, 256, 52);
    g.fillStyle = '#ffffff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
    g.fillText(sign, 128, sy + 37);
    g.fillStyle = '#20262e'; g.fillRect(10, sy + 62, 150, 78); // shop glass
    g.fillStyle = 'rgba(180,220,255,0.35)'; g.fillRect(16, sy + 68, 138, 66);
    g.fillStyle = '#5a3a24'; g.fillRect(172, sy + 62, 74, 78); // door
    g.fillStyle = '#d8b93a'; g.beginPath(); g.arc(226, sy + 100, 5, 0, 7); g.fill(); // door knob
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  };
  const shops = [
    // x, w, h, base, trim, sign, signBg, floors, cols
    [-16, 7, 11, '#c9a06a', '#8a6a44', 'BAKERY', '#7a3b2e', 3, 3],
    [-9, 6, 14, '#b8c4c9', '#6e7f88', 'BOOKS', '#2f4a6b', 4, 3],
    [-2.5, 6, 9, '#d8cbb2', '#a08c66', 'COFFEE', '#3d5a3a', 3, 3],
    [3.5, 6, 12, '#c98f7a', '#96584a', 'FLOWERS', '#6b3a5e', 4, 3],
    [9.5, 6, 10, '#a8b89a', '#6e8262', 'PHARMACY', '#2e6b4f', 3, 3],
    [15.5, 6, 13, '#c2b49a', '#8f7f62', 'TOYS', '#b3541e', 4, 3],
  ];
  for (const [x, w, h, base, trim, sign, signBg, floors, cols] of shops) {
    ob(w, h, 3, base, x, FY + h / 2, -12.5, { mat: tm(base, 0.95) });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: facadeTex(base, trim, sign, signBg, floors, cols), roughness: 0.9, metalness: 0 }));
    fp.position.set(x, FY + h / 2, -10.98); fp.receiveShadow = true; O.add(fp);
    ob(w + 0.3, 0.25, 3.3, trim, x, FY + h + 0.12, -12.5); // roofline trim
  }
  // striped awnings over three shopfronts (canvas stripes, rail lean-to pattern)
  const awnTex = (c1, c2) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 32;
    const g = c.getContext('2d');
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect(i * 32, 0, 32, 32); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  for (const [x, c1, c2] of [[-16, '#7a3b2e', '#f3e7cf'], [-2.5, '#3d5a3a', '#f3e7cf'], [9.5, '#2e6b4f', '#f3e7cf']]) {
    const aw = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.06, 1.2),
      new THREE.MeshStandardMaterial({ map: awnTex(c1, c2), roughness: 0.85, metalness: 0 }));
    aw.position.set(x, FY + 3.35, -10.5); aw.rotation.x = 0.4;
    aw.castShadow = true; aw.receiveShadow = true; O.add(aw);
  }

  // --- street lamps: dark pole + glowing globe (park pattern) ---
  const poleM = tm('#2e3236', 0.6);
  const globeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.6, 1.0) });
  for (const [x, z] of [[-6.5, -1.2], [-3.2, -1.2], [3.5, -1.2], [8.5, -1.2], [-3.5, -9.6], [2, -9.6], [7, -9.6]]) {
    mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.4, 8), poleM, x, FY + 1.7, z);
    mesh(new THREE.SphereGeometry(0.2, 12, 10), globeM, x, FY + 3.55, z, { cast: false });
    mesh(new THREE.ConeGeometry(0.26, 0.18, 8), poleM, x, FY + 3.75, z, { cast: false });
  }

  // --- traffic light at the crosswalk corner (green lit, facing the camera) ---
  {
    const g = new THREE.Group(); g.position.set(6.9, FY, -1.9); O.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.4, 8), poleM);
    pole.position.y = 1.7; pole.castShadow = true; g.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.3), tm('#22252b', 0.6));
    head.position.set(0, 3.3, 0); head.castShadow = true; g.add(head);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.42), tm('#22252b', 0.6));
    visor.position.set(0, 3.86, 0.02); g.add(visor);
    const lamp = (y, col, on) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16),
        new THREE.MeshBasicMaterial({ color: on ? new THREE.Color(col).multiplyScalar(2.2) : new THREE.Color(col).multiplyScalar(0.25) }));
      m.position.set(0, y, 0.16); g.add(m);
    };
    lamp(3.62, '#ff3b2e', false); lamp(3.3, '#ffb02e', false); lamp(2.98, '#2fd45a', true);
  }

  // --- parked cars (procedural toon): one red hatchback, one blue sedan ---
  const car = (x, z, ry, bodyCol) => {
    const g = new THREE.Group(); g.position.set(x, FY, z); g.rotation.y = ry; O.add(g);
    const bm = tm(bodyCol, 0.45);
    const body = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.62, 4.1, 3, 0.14), bm);
    body.position.y = 0.55; body.castShadow = body.receiveShadow = true; g.add(body);
    const cab = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.55, 2.1, 3, 0.12), bm);
    cab.position.set(0, 1.08, -0.25); cab.castShadow = cab.receiveShadow = true; g.add(cab);
    const glassM = tm('#1b2a3a', 0.25);
    for (const [wx, wz] of [[-0.76, -0.25], [0.76, -0.25]]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 1.9), glassM);
      w.position.set(wx, 1.08, -0.25); g.add(w);
    }
    const shield = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.02), glassM);
    shield.position.set(0, 1.08, 0.82); shield.rotation.x = -0.25; g.add(shield);
    const wheelM = tm('#22252b', 0.8);
    const hubM = tm('#c8ccd2', 0.4);
    for (const [wx, wz] of [[-0.82, 1.35], [0.82, 1.35], [-0.82, -1.35], [0.82, -1.35]]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16), wheelM);
      wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.34, wz); wh.castShadow = true; g.add(wh);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 12), hubM);
      hub.rotation.z = Math.PI / 2; hub.position.set(wx, 0.34, wz); g.add(hub);
    }
    const lightM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.4) });
    for (const sx of [-0.55, 0.55]) {
      const hl = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), lightM);
      hl.position.set(sx, 0.62, 2.06); g.add(hl);
    }
    const tailM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.15, 0.12) });
    for (const sx of [-0.55, 0.55]) {
      const tl = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), tailM);
      tl.position.set(sx, 0.62, -2.06); tl.rotation.y = Math.PI; g.add(tl);
    }
    return g;
  };
  car(-6, -7.4, Math.PI / 2, '#c8352f'); // parked along the far side, facing +x
  car(10.5, -7.4, Math.PI / 2, '#2f5f9e');

  // --- sidewalk trees (park pattern: trunk + blob/pine canopy) ---
  const trunkM = tm('#6b4a32', 0.95);
  const leafMs = ['#4f8a3c', '#5d9c46', '#6fae52', '#558f3e'].map((c) => tm(c, 0.95));
  const pickLeaf = () => leafMs[Math.floor(R() * leafMs.length)];
  const tree = (x, z, s = 1, pine = false) => {
    const g = new THREE.Group(); g.position.set(x, FY, z); O.add(g);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.22 * s, 1.7 * s, 7), trunkM);
    tr.position.y = 0.85 * s; tr.castShadow = tr.receiveShadow = true; g.add(tr);
    if (pine) {
      for (let k = 0; k < 3; k++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry((1.15 - k * 0.25) * s, 1.5 * s, 8), pickLeaf());
        c.position.y = (1.9 + k * 0.9) * s;
        c.castShadow = c.receiveShadow = true; g.add(c);
      }
    } else {
      const blobs = [[0, 2.5, 0, 1.25], [-0.7, 2.0, 0.3, 0.85], [0.7, 2.1, -0.3, 0.9], [0, 3.2, 0, 0.85]];
      for (const [bx, by, bz, br] of blobs) {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry(br * s, 1), pickLeaf());
        b.position.set(bx * s, by * s, bz * s);
        b.castShadow = b.receiveShadow = true; g.add(b);
      }
    }
    return g;
  };
  for (const [x, z, s, pine] of [
    [-10, -0.9, 1.0, false], [12, -0.9, 1.1, true],
    [-12, -10.3, 1.0, false], [-5, -10.3, 1.15, true], [6, -10.3, 1.0, false], [13, -10.3, 1.2, false],
  ]) tree(x, z, s, pine);

  // --- bollards along the near curb (InstancedMesh — ndMat fix, 3rd context) ---
  {
    const bg = new THREE.CylinderGeometry(0.09, 0.11, 0.75, 10);
    const bm = tm('#3a3f45', 0.6);
    const spots = [];
    for (let k = 0; k < 11; k++) { const x = -7.2 + k * 1.6; if (Math.abs(x) < 1.2) continue; spots.push(x); }
    const n = spots.length, inst = new THREE.InstancedMesh(bg, bm, n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(),
      p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
    for (let k = 0; k < n; k++) {
      e.set(0, 0, 0); q.setFromEuler(e);
      p3.set(spots[k], FY + 0.375, -1.7); s3.set(1, 1, 1);
      m4.compose(p3, q, s3); inst.setMatrixAt(k, m4);
    }
    inst.castShadow = true; inst.receiveShadow = true; O.add(inst);
    // reflective band on each bollard would need a second mesh; the dark
    // cylinders read fine at street distance — skip.
  }

  // --- distant skyline: taller grey-blue blocks beyond the shop row ---
  for (let i = 0; i < 8; i++) {
    const w = 10 + R() * 10, h = 18 + R() * 22, x = -55 + i * 16 + R() * 6, z = -48 - R() * 30;
    const b = mesh(new THREE.BoxGeometry(w, h, 8), tm(i % 2 ? '#8a97a8' : '#7d8b9c', 1), x, FY + h / 2, z, { cast: false });
    b.receiveShadow = false;
  }

  // --- clouds (park pattern: flat white puffs, y 30-42, z -150..-210) ---
  const cloudM = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false });
  for (const [x, y, z, s] of [
    [-60, 34, -160, 1.2], [40, 40, -180, 1.6], [90, 30, -150, 1.0],
    [-100, 38, -170, 1.4], [0, 42, -210, 1.8], [-30, 32, -150, 0.9],
  ]) {
    const c = new THREE.Group(); c.position.set(x, y, z); O.add(c);
    for (const [ox, oy, oz, r] of [[0, 0, 0, 9], [-8, -1, 0, 6], [8, -1, 0, 7], [0, 3, 0, 6]]) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), cloudM);
      b.position.set(ox * s, oy * s, oz * s); b.scale.y = 0.55; c.add(b);
    }
  }
  return { group: O, Z, FY };
}

// Street furniture from the CC0 pool (benches, bins, planters, coffee cart).
// The cart is the hero prop: a real street-food cart on the far sidewalk.
export async function layoutStreet(put, R) {
  const { Z, FY } = R;
  const P = (kit, name, x, z, ry = 0, o = {}) => safePut(put, R.group, kit, name, x, z, ry, { floorY: FY, ...o });
  // benches on the near sidewalk, facing the road (-z)
  await P('kenney', 'bench', -3.4, -0.6, Math.PI);
  await P('kenney', 'bench', 5.5, -0.6, Math.PI);
  // bins at both ends of the near sidewalk
  await P('kenney', 'trashcan', -7.5, -1.2, 0.3);
  await P('kenney', 'trashcan', 8.2, -1.2, -0.4);
  // coffee cart on the far sidewalk (hero prop) + stools beside it
  await P('polyhaven', 'CoffeeCart_01', -2, -10.2, 0);
  await P('kaykit', 'chair_stool', -3.4, -9.5, 0.3, { k: 1.1 });
  await P('kaykit', 'chair_stool', -0.6, -9.5, -0.3, { k: 1.1 });
  // planters + tree at the sidewalk ends
  await P('kenney', 'pottedPlant', -13.5, -10.3, 0, { k: 1.3 });
  await P('kenney', 'pottedPlant', 14.5, -10.3, 0, { k: 1.3 });
  await P('polyhaven', 'potted_plant_01', -8.8, -0.7, 0);
  await P('polyhaven', 'potted_plant_02', 11.5, -0.7, 0);
  await P('polyhaven', 'pachira_aquatica_01', -14.5, -10.2, 0);
  // cardboard boxes stacked by a shop door (delivery clutter)
  await P('kenney', 'cardboardBoxClosed', 8.6, -10.4, 0.2);
  await P('kenney', 'cardboardBoxOpen', 8.6, -10.4, -0.3, { y: FY + 0.32 });
}

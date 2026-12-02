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
  // #24 REV 2026-12-02: sun shafts are set dressing for WIDE shots only — in
  // close-ups the camera sits inside the shaft's floor end and the additive
  // plane washes out the frame (calendar f0482). Collect the shaft + patch
  // meshes so main.js can hide them per shot (S.shafts === false).
  const sunShafts = [];
  const patchT = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,232,190,0.7)'); gr.addColorStop(0.7, 'rgba(255,225,180,0.35)');
    gr.addColorStop(1, 'rgba(255,220,170,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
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

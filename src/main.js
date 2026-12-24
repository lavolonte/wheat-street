import '@fontsource/grandstander/latin-600.css';
import '@fontsource/grandstander/latin-800.css';
import './style.css';
import * as THREE from 'three';
import { GOODS, FIELDS, PADS, UPGRADES, STOCK_CAP, HELPER_CARRY, HELPER_SPEED, MILL_TIME, ANIMALS, PORT_GOODS, OUTFITS, DOG, BAKE_TIME, BOAT, LIGHT_BONUS, LEVELS, STAGES, GOOSE, PEEL, MEGA, UFO, JOKES, SOUND, WILD_GOODS, EATERS, LAKE, FAIR_BONUS, OFFLINE_PER_HELPER, OFFLINE_MAX_HOURS } from './config.js';
import { kit, canvas, texture, mat } from './kit.js';
import * as model from './models.js';
import { sfx, sound, setSound, unlock, hush, music } from './sound.js';

const $ = id => document.getElementById(id);
const TYPES = Object.keys(GOODS), isPort = t => PORT_GOODS.includes(t), isWild = t => WILD_GOODS.includes(t), MARKET = TYPES.filter(t => !isPort(t) && !isWild(t));
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const fmt = n => n >= 1e6 ? (Math.floor(n / 1e5) / 10) + 'm' : n >= 1e4 ? (Math.floor(n / 100) / 10) + 'k' : String(Math.floor(n));

// ================= saved state =================
const KEY = 'wheat-street-1';
const fresh = () => ({
  money: 0, till: 0, sold: 0, geese: 0, fairSeen: false,
  lv: Object.fromEntries(Object.keys(PADS).map(k => [k, 0])),
  paid: Object.fromEntries(Object.keys(PADS).map(k => [k, 0])),
  up: { pack: 0, blade: 0, boots: 0 },
  stock: Object.fromEntries(TYPES.map(t => [t, 0])),
  hopper: 0, bags: 0, cornTrough: 0, eggs: 0, wheatTrough: 0, milk: 0, vat: 0, juiceOut: 0, bakeFlour: 0, bakeEgg: 0, bakeMilk: 0, bread: 0, cake: 0,
  xp: 0, level: 1, outfit: 'farmer', owned: { farmer: true }, dog: false, day: { date: '', streak: 0, gift: false, goals: [] }, sound: true,
});
let S = fresh(), saved = null, wiping = false;
let stage = null, home = null, entered = false; // while a stage is played, S is the stage's farm and `home` is the player's own
try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage unavailable */ }
if (saved) for (const k in S) if (k in saved) S[k] = typeof S[k] === 'object' ? { ...S[k], ...saved[k] } : saved[k];
const levelAt = xp => { let n = 1; while (n < LEVELS.max && xp >= LEVELS.xpFor(n + 1)) n++; return n; };
if (saved && !('xp' in saved)) { S.xp = S.sold + LEVELS.xp.build * Object.values(S.lv).reduce((a, b) => a + b, 0); S.level = levelAt(S.xp); } // farm from before levels
sound.on = S.sound;
function save() {
  if (wiping) return;
  try { localStorage.setItem(KEY, JSON.stringify({ ...(home || S), at: entered || !saved?.at ? Date.now() : saved.at })); } catch { /* play on without saving */ }
}
const upVal = k => UPGRADES[k].value(S.up[k]);
const upCost = k => Math.round(UPGRADES[k].base * UPGRADES[k].grow ** S.up[k] / 5) * 5;
// A price like 2.3 becomes 2 or 3 at random, so small level bonuses still count on cheap goods.
const priceOf = t => Math.floor(Math.random() + (1 + LEVELS.priceStep * (S.level - 1)) * GOODS[t].price * (S.lv.fair ? FAIR_BONUS : 1) * (isPort(t) && S.lv.light ? LIGHT_BONUS : 1));
// Places that turn one good into another. `in` and `out` name both a spot on the map and a saved count.
const WORKS = {
  flour: { need: 'mill', src: 'wheat', in: 'hopper', out: 'bags', cap: 60, low: 12, ready: 15, at: { x: -4.6, y: 1.3, z: -4.2 }, feed: 'Feed the mill', take: 'Pick up the flour' },
  egg: { need: 'coop', src: 'corn', in: 'cornTrough', out: 'eggs', cap: 30, low: 6, ready: 12, at: { x: 20.6, y: 0.5, z: -11.9 }, feed: 'Feed the chickens', take: 'Collect the eggs' },
  milk: { need: 'cows', src: 'wheat', in: 'wheatTrough', out: 'milk', cap: 30, low: 6, ready: 8, at: { x: 13.6, y: 0.5, z: -11.9 }, feed: 'Feed the cows', take: 'Collect the milk' },
  juice: { need: 'press', src: 'grape', in: 'vat', out: 'juiceOut', cap: 60, low: 12, ready: 10, at: { x: -44, y: 1.6, z: -5 }, feed: 'Fill the juice press', take: 'Pick up the juice', port: true },
};
const NEEDS = { carrot: 'valley', lolly: 'snow', bread: 'bakery', cake: 'bakery', berry: 'harbour', grape: 'vines' };
const BAKES = { flour: 'bakeFlour', egg: 'bakeEgg', milk: 'bakeMilk' }, BAKE_CAP = 20;
const unlocked = t => t === 'wheat' || S.lv[WORKS[t]?.need ?? NEEDS[t] ?? t] > 0;
const tier = () => TYPES.filter(t => unlocked(t) && !isWild(t)).length;

// ================= scene =================
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#7cc04b');
scene.fog = new THREE.Fog('#a9d873', 60, 110);
scene.add(new THREE.HemisphereLight('#fff8ea', '#c58f86', 2.1));
const sun = new THREE.DirectionalLight('#ffe9c4', 2.3);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 70 });
scene.add(sun, sun.target);
const camera = new THREE.PerspectiveCamera(30, 1, 1, 160);
const YAW = Math.PI / 4, PITCH = 0.86;

// Pictures for pads, bubbles and buttons are photographs of the real 3D models.
const studio = new THREE.Scene(), lens = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
studio.add(new THREE.HemisphereLight('#fff', '#d9b3a6', 2.4));
{ const l = new THREE.DirectionalLight('#fff3dc', 2.2); l.position.set(2, 5, 4); studio.add(l); }
renderer.setPixelRatio(1);
function photo(obj, yaw = 0.6, pitch = 0.5, px = 160) {
  renderer.setSize(px, px, false);
  studio.add(obj);
  const s = new THREE.Box3().setFromObject(obj).getBoundingSphere(new THREE.Sphere()), r = s.radius * 0.88;
  Object.assign(lens, { left: -r, right: r, top: r, bottom: -r }); lens.updateProjectionMatrix();
  lens.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(30).add(s.center);
  lens.lookAt(s.center); renderer.render(studio, lens); studio.remove(obj);
  return canvas(px, px, c => c.drawImage(renderer.domElement, 0, 0, px, px));
}
const FARMHAND = { shirt: '#5cb8f0', pants: '#ff8a5c', hat: '#f6d98a', band: '#2f8f9d', tool: true };
const CASHIER = { shirt: '#ffd34a', pants: '#7b3f6b', hair: '#d9572b', skirt: true };
const itemMesh = (t, n = 1) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(model.itemGeo(t), mat); m.position.y = i * (t === 'cash' ? 0.1 : GOODS[t].h); m.rotation.y = i * 0.12; g.add(m); } return g; };
const pics = {
  cash: photo(itemMesh('cash', 3)), wheat: photo(itemMesh('wheat', 2)), corn: photo(itemMesh('corn', 2)),
  flour: photo(itemMesh('flour', 2)), egg: photo(itemMesh('egg', 2), 0.6, 0.7), milk: photo(itemMesh('milk')), coop: photo(model.chicken(), 0.7, 0.2), cows: photo(model.cow(), 0.7, 0.2), pumpkin: photo(itemMesh('pumpkin')),
  shed: photo(model.shed()), helper: photo(model.person(FARMHAND).g, 0.4, 0.15), cashier: photo(model.person(CASHIER).g, 0.4, 0.15),
  mill: photo(model.mill(false).g, 0.5, 0.3), spot: photo(model.lock(), 0.4, 0.3),
  pack: photo(kit().cyl(0.5, 0.38, 0.6, '#d9a35c', 0, 0.3, 0).cyl(0.53, 0.53, 0.1, '#a8683c', 0, 0.6, 0).ball(0.2, '#ffd34a', 0.15, 0.68, 0).ball(0.2, '#ffd34a', -0.2, 0.68, 0.1).mesh()),
  blade: photo(kit().cyl(0.07, 0.07, 0.6, '#a8683c', 0, -0.1, 0).add(new THREE.TorusGeometry(0.45, 0.07, 5, 16, 3.6), '#cfdbe6', -0.35, 0.55, 0, 0, 0, -0.6).mesh(), 0.2, 0.1),
  boots: photo(kit().soft(0.32, 0.6, 0.34, 0.1, '#ff6f4e', 0, 0.4, 0).soft(0.34, 0.26, 0.62, 0.1, '#ff6f4e', 0, 0.14, 0.14).box(0.36, 0.07, 0.66, '#4a2540', 0, 0.02, 0.14).mesh(), 1.1, 0.3),
  bread: photo(itemMesh('bread', 2)), cake: photo(itemMesh('cake')), berry: photo(itemMesh('berry')), grape: photo(itemMesh('grape')), juice: photo(itemMesh('juice')),
  bakery: photo(model.bakery(), 0.5, 0.3), press: photo(model.press(), 0.5, 0.35), light: photo(model.lighthouse().g.children[0], 0.5, 0.15), harbour: photo(model.boat(), 0.4, 0.3), dog: photo(model.dog(), 0.7, 0.2),
  baker: photo(model.person({ shirt: '#fff6ea', pants: '#ff8fa8', hat: '#ffffff', hatType: 'chef' }).g, 0.4, 0.15), hands: photo(model.person({ ...FARMHAND, shirt: '#f7f7ff', pants: '#2f4a8a', hat: '#ffffff', band: '#2f4a8a', hatType: 'captain' }).g, 0.4, 0.15),
};
pics.vines = pics.grape;
pics.carrot = photo(itemMesh('carrot', 2)); pics.lolly = photo(itemMesh('lolly')); pics.valley = photo(model.giant().g, 0.4, 0.15); pics.snow = photo(model.yeti().g, 0.4, 0.15);
for (const o of OUTFITS) pics['fit-' + o.id] = photo(model.person({ ...o.look, hair: '#6b3524', tool: true }).g, 0.4, 0.15);
{ const f = model.fair(); f.cabs.forEach((c, i) => c.position.set(Math.cos(i / 6 * Math.PI) * 3.1, 4.7 + Math.sin(i / 6 * Math.PI) * 3.1, 0)); pics.fair = photo(f.g, 0.4, 0.15); }

// ---- ground ----
const flat = (w, d, x, y, z, m) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); p.position.set(x, y, z); p.receiveShadow = true; scene.add(p); return p; };
function tiled(size, rx, rz, draw) { const t = texture(canvas(size, size, draw)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz); return new THREE.MeshLambertMaterial({ map: t }); }
flat(220, 220, 0, -0.08, 0, tiled(256, 26, 26, (c, w) => {
  c.fillStyle = '#7cc04b'; c.fillRect(0, 0, w, w);
  for (let i = 0; i < 46; i++) { c.fillStyle = i % 2 ? '#8acb55' : '#70b443'; c.beginPath(); c.ellipse(24 + Math.random() * 208, 14 + Math.random() * 228, 3 + Math.random() * 14, 2 + Math.random() * 6, 0, 0, 7); c.fill(); }
}));
const soil = tiled(128, 9, 9, (c, w) => {
  c.fillStyle = '#8d5442'; c.fillRect(0, 0, w, w);
  for (let i = 0; i < 4; i++) { c.fillStyle = '#7c4738'; c.fillRect(0, i * 32, w, 12); c.fillStyle = '#9b6049'; c.fillRect(0, i * 32 + 16, w, 5); }
});
flat(20.6, 19.4, 0, -0.03, -17.1, soil); flat(18, 14.6, 18.4, -0.03, 0, soil); flat(18, 14.6, -18.4, -0.03, 0, soil);
flat(17, 16, 18.85, -0.04, -15.5, new THREE.MeshLambertMaterial({ color: '#95d45c' }));
flat(17.4, 15, -38.6, 0, 0, tiled(128, 6, 5, (c, w) => {
  c.fillStyle = '#b98a62'; c.fillRect(0, 0, w, w);
  for (let i = 0; i < 4; i++) { c.fillStyle = ['#e0b98c', '#d8ae7f', '#e6c298', '#dcb486'][i]; c.fillRect(0, i * 32 + 1, w, 29); c.fillStyle = '#b98a62'; c.fillRect(i * 37 % 128, i * 32, 3, 32); }
}));
flat(4.4, 3.8, -28.8, -0.01, 0, new THREE.MeshLambertMaterial({ color: '#efcf94' }));
flat(17.4, 15, -38.6, -0.03, -15, soil); flat(15, 14.6, -55, -0.03, 0, soil);
// Giant's Valley and Snowy Peak
flat(23, 21.4, 39, -0.045, 0, new THREE.MeshLambertMaterial({ color: '#a5cf5a' })); flat(19.4, 14.4, 39.6, -0.03, 2, soil); flat(3.4, 3.8, 28.6, -0.028, 0, new THREE.MeshLambertMaterial({ color: '#efcf94' }));
const oval = (rx, rz, x, y, z, color) => { const o = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color })); o.scale.set(rx, 1, rz); o.position.set(x, y, z); o.receiveShadow = true; scene.add(o); return o; };
oval(27, 19.5, 0, -0.065, -46.4, '#b9cfe2'); flat(29, 24.2, 0, -0.045, -38.9, new THREE.MeshLambertMaterial({ color: '#c9dcec' }));
oval(LAKE.rx + 0.5, LAKE.rz + 0.5, LAKE.x, -0.03, LAKE.z, '#a9c9de'); oval(LAKE.rx, LAKE.rz, LAKE.x, -0.02, LAKE.z, '#62b6dc');
for (const [x, z, w] of [[-9.5, -38.5, 2.2], [-6, -35.6, 1.6], [-7.4, -39.6, 1.2], [-10, -35.2, 1.1]]) { const s = flat(w, 0.13, x, -0.01, z, new THREE.MeshLambertMaterial({ color: '#b4def0' })); s.rotation.y = 0.6; }
scene.add(...model.wilds());
flat(90, 4, -74.5, -0.035, 9, new THREE.MeshLambertMaterial({ color: '#f6dfae' }));
const sea = flat(100, 90, -79.8, -0.025, 53, new THREE.MeshLambertMaterial({ color: '#3fb6d3' })), foam = flat(100, 0.5, -79.8, -0.02, 8.2, new THREE.MeshLambertMaterial({ color: '#e9fbff' }));
flat(95, 5, 18, -0.05, 14, new THREE.MeshLambertMaterial({ color: '#efcf94' }));
flat(16, 6, 0, -0.045, 9.8, new THREE.MeshLambertMaterial({ color: '#efcf94' }));
flat(18.4, 14.6, 0, 0, 0, tiled(256, 5, 4, (c, w) => {
  c.fillStyle = '#e2b98d'; c.fillRect(0, 0, w, w);
  const cols = ['#f3d3a7', '#efca9b', '#f6dab2', '#ecc594'];
  for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) { c.fillStyle = cols[(x * 3 + y * 5 + 8) % 4]; c.beginPath(); c.roundRect(x * 85.33 * 1.0 + (y % 2) * 42.6 + 3, y * 64 + 3, 79, 58, 10); c.fill(); if ((x + 3) % 3 === 0) { c.beginPath(); c.roundRect(x * 85.33 + 256 + (y % 2) * 42.6 + 3, y * 64 + 3, 79, 58, 10); c.fill(); } }
}));
scene.add(model.scenery(), model.counter());
scene.add(model.fence([
  [-9.2, -7.3, -2.5, -7.3], [2.5, -7.3, 9.2, -7.3], [-9.2, -7.3, -9.2, -2.4], [-9.2, 2.4, -9.2, 7.3], [9.2, -7.3, 9.2, -2.4], [9.2, 2.4, 9.2, 7.3], [-9.2, 7.3, -7.2, 7.3], [7.2, 7.3, 9.2, 7.3],
  [-10.3, -7.5, -10.3, -26.8],   [-31, -7.5, -36, -7.5], [-41, -7.5, -47.3, -7.5], [-47.3, -7.5, -47.3, -2.4], [-47.3, 2.4, -47.3, 7.4], [-30, -7.5, -30, -2.4], [-30, 2.4, -30, 7.4],
  [-30.2, -7.5, -30.2, -22], [-47.3, -7.5, -47.3, -22], [-30.2, -22, -47.3, -22], [-47.3, -7.5, -62.5, -7.5], [-62.5, -7.5, -62.5, 7.4], [-47.3, 7.4, -62.5, 7.4],
  [10.3, -7.5, 10.3, -9.6], [10.3, -14.4, 10.3, -26.8], [-14.5, -26.8, -2.4, -26.8], [2.4, -26.8, 14.5, -26.8], [-14.5, -26.8, -14.5, -51], [14.5, -26.8, 14.5, -51], [-14.5, -51, 14.5, -51],
  [27.4, -10.5, 27.4, -7.5], [27.4, 7.5, 27.4, 10.5], [27.4, -10.5, 50.5, -10.5], [50.5, -10.5, 50.5, 10.5], [27.4, 10.5, 50.5, 10.5],
  [10.3, -7.5, 16, -7.5], [20.8, -7.5, 27.4, -7.5], [10.3, -23.6, 27.4, -23.6], [27.4, -23.6, 27.4, -7.5], [27.4, -7.5, 27.4, -2.4], [27.4, 2.4, 27.4, 7.5], [9.2, 7.5, 27.4, 7.5], [-10.3, -7.5, -27.4, -7.5], [-27.4, -7.5, -27.4, -2.4], [-27.4, 2.4, -27.4, 7.5], [-9.2, 7.5, -27.4, 7.5],
]));

// ---- goods, bills and chaff: one instanced mesh each, refilled every frame ----
const pools = {};
for (const t of [...TYPES, 'cash']) {
  const m = new THREE.InstancedMesh(model.itemGeo(t), mat, 700);
  m.castShadow = true; m.frustumCulled = false; scene.add(m); pools[t] = { m, n: 0 };
}
const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.05, 0.13), new THREE.MeshLambertMaterial(), 260);
bits.frustumCulled = false; scene.add(bits);
const m4 = new THREE.Matrix4(), quat = new THREE.Quaternion(), eul = new THREE.Euler(), vp = new THREE.Vector3(), vs = new THREE.Vector3(), colr = new THREE.Color();
function put(t, x, y, z, ry = 0, s = 1, rx = 0, rz = 0) {
  const p = pools[t]; if (p.n >= 700) return;
  p.m.setMatrixAt(p.n++, m4.compose(vp.set(x, y, z), quat.setFromEuler(eul.set(rx, ry, rz)), vs.set(s, s, s)));
}
let chaff = [], flying = [];
function burst(x, y, z, cols, n = 5, power = 1) {
  for (let i = 0; i < n && chaff.length < 260; i++) chaff.push({ x, y, z, vx: rand(-2, 2) * power, vy: rand(2, 4.5) * power, vz: rand(-2, 2) * power, r: rand(0, 6), t: 0, c: cols[i % cols.length], s: rand(0.7, 1.4) });
}
// Sends one item through the air. `to` is a function, so it can chase a moving target.
function fly(type, from, to, dur, done, arc = 1.6, size = 1) { flying.push({ size, type, from: { ...from }, to, dur, done, arc, t: 0, r: rand(0, 6) }); }

// ================= crops =================
const wind = { time: { value: 0 }, who: { value: new THREE.Vector3() } };
const cropMat = new THREE.MeshLambertMaterial({ vertexColors: true });
cropMat.onBeforeCompile = s => {
  s.uniforms.uT = wind.time; s.uniforms.uP = wind.who;
  s.vertexShader = 'uniform float uT; uniform vec3 uP;\n' + s.vertexShader.replace('#include <project_vertex>', `
    vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
    vec2 root = instanceMatrix[3].xz; float hh = max(0.0, mvPosition.y);
    mvPosition.x += sin(uT * 1.7 + root.x * 0.45 + root.y * 0.3) * 0.09 * hh * hh;
    vec2 away = root - uP.xz; float dd = length(away);
    mvPosition.xz += away / max(dd, 0.05) * smoothstep(1.5, 0.3, dd) * 0.5 * hh;
    mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`);
};
const fields = {};
for (const [type, f] of Object.entries(FIELDS)) {
  const plants = [];
  for (let x = f.x0 + f.gap / 2; x < f.x1; x += f.gap) for (let z = f.z0 + f.gap / 2; z < f.z1; z += f.gap)
    plants.push({ x: x + rand(-0.17, 0.17), z: z + rand(-0.17, 0.17), r: rand(0, 6), s: rand(0.88, 1.12), g: 1, by: null });
  const m = new THREE.InstancedMesh(model.cropGeo(type), cropMat, plants.length);
  m.boundingSphere = new THREE.Sphere(new THREE.Vector3((f.x0 + f.x1) / 2, 1, (f.z0 + f.z1) / 2), Math.hypot(f.x1 - f.x0, f.z1 - f.z0) / 2 + 2); m.receiveShadow = true; scene.add(m);
  fields[type] = { type, plants, m, ...f, dirty: true, all: true };
}
function updateField(f, dt) {
  f.plants.forEach((p, i) => {
    if (p.g >= 1 && !f.all) return;
    if (p.g < 1) p.g = Math.min(1, p.g + dt / f.regrow);
    const k = p.g >= 1 ? 1 : p.g < 0.25 ? 0.001 : 0.15 + 0.7 * (p.g - 0.25) / 0.75;
    f.m.setMatrixAt(i, m4.compose(vp.set(p.x, 0, p.z), quat.setFromEuler(eul.set(0, p.r, 0)), vs.setScalar(k * p.s)));
    f.dirty = true;
  });
  f.all = false;
  if (f.dirty) { f.m.instanceMatrix.needsUpdate = true; f.dirty = false; }
}
const CHAFF = { carrot: ['#ff8b2b', '#5fb344'], lolly: ['#ff7fa6', '#5cc8f0', '#ffffff'], berry: ['#66bb4a', '#ff3f55'], grape: ['#8a4bc4', '#77bf4a'], wheat: ['#ffd34a', '#e0a72f'], corn: ['#6cbb45', '#ffd23f'], pumpkin: ['#ff8b2b', '#5aa93e'] };
function reap(f, p, mine) { if (mine) track('cut', f.type); p.g = 0; p.by = null; burst(p.x, 0.7, p.z, CHAFF[f.type], 4); }

// ================= where you can walk =================
const GATES = { carrot: { in: { x: 26.1, z: 0 }, out: { x: 29.2, z: 0 } }, lolly: { in: { x: 0, z: -25.4 }, out: { x: 0, z: -28.4 } }, berry: { in: { x: -38.5, z: -6.2 }, out: { x: -38.5, z: -9 } }, grape: { in: { x: -46, z: 0 }, out: { x: -48.7, z: 0 } }, wheat: { in: { x: 0, z: -6.3 }, out: { x: 0, z: -9 } }, corn: { in: { x: 8.2, z: 0 }, out: { x: 10.6, z: 0 } }, pumpkin: { in: { x: -8.2, z: 0 }, out: { x: -10.6, z: 0 } } };
// Every way through a fence: zone `a` to zone `b`, with a point on each side and what opens it.
const DOORS = [
  { a: 'yard', b: 'wheat', pa: GATES.wheat.in, pb: GATES.wheat.out, side: 'x' },
  { a: 'yard', b: 'corn', pa: GATES.corn.in, pb: GATES.corn.out, side: 'z', need: 'corn' },
  { a: 'yard', b: 'pumpkin', pa: GATES.pumpkin.in, pb: GATES.pumpkin.out, side: 'z', need: 'pumpkin' },
  { a: 'pumpkin', b: 'harbour', pa: { x: -26.1, z: 0 }, pb: { x: -30.9, z: 0 }, side: 'z', need: 'harbour' },
  { a: 'harbour', b: 'berry', pa: GATES.berry.in, pb: GATES.berry.out, side: 'x' },
  { a: 'harbour', b: 'grape', pa: GATES.grape.in, pb: GATES.grape.out, side: 'z', need: 'vines' },
  { a: 'corn', b: 'carrot', pa: GATES.carrot.in, pb: GATES.carrot.out, side: 'z', need: 'valley' },
  { a: 'wheat', b: 'lolly', pa: GATES.lolly.in, pb: GATES.lolly.out, side: 'x', need: 'snow' },
  { a: 'corn', b: 'meadow', pa: { x: 18.4, z: -6.2 }, pb: { x: 18.4, z: -8.9 }, side: 'x', need: 'coop' },
  { a: 'wheat', b: 'meadow', pa: { x: 9, z: -12 }, pb: { x: 11.7, z: -12 }, side: 'z', need: 'cows' },
];
const PORT = ['harbour', 'berry', 'grape'];
const zoneOf = p => p.x < -28.6 ? (p.x < -47.3 ? 'grape' : p.z < -7.5 ? 'berry' : 'harbour') : p.x > 27.4 ? 'carrot' : p.z < -26.8 ? 'lolly' : p.z < -7.5 ? (p.x > 10.3 ? 'meadow' : 'wheat') : p.x > 9.3 ? 'corn' : p.x < -9.3 ? 'pumpkin' : 'yard';
const RECTS = [[-8.6, -6.7, 8.6, 5.85], [-2.05, -9.4, 2.05, -6], [-9.8, -26.3, 9.8, -8]];
const SIDE = { corn: [[8, -1.9, 11, 1.9], [9.8, -7, 26.9, 7]], pumpkin: [[-11, -1.9, -8, 1.9], [-26.9, -7, -9.8, 7]] };
function walkable(x, z) {
  if (x > -7.9 && x < -4.1 && z < -3 && z > -7.2) return false;           // mill
  if (S.lv.shed && x > 4.1 && x < 7.9 && z < -3.3 && z > -7.2) return false; // shed
  if (S.lv.bakery && x < -6.5 && x > -9 && z > 3.1) return false;
  if (S.lv.press && x > -46.2 && x < -41.9 && z < -3 && z > -7.2) return false;
  const inside = r => x >= r[0] && z >= r[1] && x <= r[2] && z <= r[3];
  if (S.lv.valley && (inside([25, -1.9, 30, 1.9]) || inside([28, -9.9, 49.9, 9.9]))) return true;
  if (S.lv.snow && (inside([-1.9, -29, 1.9, -25]) || inside([-13.9, -50.4, 13.9, -27.4]))) return true;
  if (S.lv.coop && (inside([11, -18.6, 26.9, -8]) || inside([16.6, -9.5, 20.2, -6]))) return true;
  if (S.lv.cows && inside([9, -13.8, 12, -10.2])) return true;
  if (S.lv.harbour && S.lv.pumpkin && inside([-31.5, -1.9, -26.5, 1.9])) return true;
  if (S.lv.harbour && [[-46.7, -6.9, -30.6, 5.85], [-40.5, -9.5, -36.5, -6], [-46.7, -21.4, -30.8, -8]].some(inside)) return true;
  if (S.lv.vines && (inside([-49.5, -1.9, -46, 1.9]) || inside([-62, -7, -47.9, 7]))) return true;
  return RECTS.some(inside) || (S.lv.corn && SIDE.corn.some(inside)) || (S.lv.pumpkin && SIDE.pumpkin.some(inside));
}
// Next point to head for, going through gates rather than fences, by the shortest open way.
function route(from, to) {
  const goalZone = zoneOf(to), here = zoneOf(from);
  if (here === goalZone) return to;
  let best = Infinity, first = null;
  const seek = (zone, at, len, start, seen) => {
    if (zone === goalZone) { len += dist(at, to); if (len < best) { best = len; first = start; } return; }
    for (const d of DOORS) {
      if (d.need && !S.lv[d.need] || d.a !== zone && d.b !== zone) continue;
      const [near, far, next] = d.a === zone ? [d.pa, d.pb, d.b] : [d.pb, d.pa, d.a];
      if (!seen.includes(next)) seek(next, far, len + dist(at, near) + 2.7, start || { near, far, side: d.side }, [...seen, next]);
    }
  };
  seek(here, from, 0, null, [here]);
  if (!first) return to;
  return Math.abs(from[first.side] - first.near[first.side]) < 1.5 ? first.far : first.near;
}

// ================= pads =================
const FONT = 'Grandstander, sans-serif';
function decal(size) {
  const c = canvas(256, 256, () => {}), t = texture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.y = YAW; m.position.y = 0.03; m.renderOrder = 1; scene.add(m);
  return { m, t, c, x: c.getContext('2d') };
}
function diamond(x, fill, line, frac = 0) {
  const path = r => { x.beginPath(); x.moveTo(128, 128 - r); x.lineTo(128 + r, 128); x.lineTo(128, 128 + r); x.lineTo(128 - r, 128); x.closePath(); };
  x.clearRect(0, 0, 256, 256); x.lineJoin = 'round';
  path(108); x.fillStyle = fill; x.fill();
  if (frac > 0) { x.save(); path(108); x.clip(); x.fillStyle = '#2fb58c'; x.fillRect(0, 256 - 256 * frac, 256, 256); x.restore(); }
  path(108); x.lineWidth = 11; x.strokeStyle = line; x.stroke();
}
function label(x, s, px, py, size, col = '#fff') {
  x.font = `800 ${size}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = size * 0.22; x.strokeStyle = '#4a2540'; x.strokeText(s, px, py); x.fillStyle = col; x.fillText(s, px, py);
}
const pads = {};
for (const id in PADS) { const d = decal(2.95); d.m.position.x = PADS[id].x; d.m.position.z = PADS[id].z; d.m.visible = false; pads[id] = { id, ...PADS[id], d, drawn: null, pop: 0 }; }
const padOpen = id => stage ? S.lv[id] < (stage.pads?.[id] || 0) && PADS[id].after.every(a => S.lv[a] > 0 || !(a in stage.pads)) : S.lv[id] < PADS[id].cost.length && PADS[id].after.every(a => S.lv[a] > 0) && (PADS[id].full || []).every(a => S.lv[a] >= PADS[a].cost.length);
const padCost = id => PADS[id].cost[S.lv[id]];
const padLeft = id => padCost(id) - S.paid[id];
function drawPad(p) {
  const open = padOpen(p.id);
  if (open && !p.d.m.visible) p.pop = 0;
  p.d.m.visible = open; if (!open) return;
  const key = S.lv[p.id] + ':' + S.paid[p.id];
  if (p.drawn === key) return; p.drawn = key;
  diamond(p.d.x, '#4a2540d0', '#fff4dc', S.paid[p.id] / padCost(p.id));
  p.d.x.drawImage(pics[p.id], 73, 42, 110, 110);
  label(p.d.x, fmt(padLeft(p.id)), 128, 174, 42);
  if (p.cost.length > 1) label(p.d.x, `${S.lv[p.id] + 1}/${p.cost.length}`, 190, 108, 25, '#ffd34a');
  p.d.t.needsUpdate = true;
}
// Permanent spots: till, tool bench, mill hopper, flour pile
const SPOTS = { till: { x: 7.2, z: 4.85, pic: 'cash' }, bench: { x: 6, z: -2.2, pic: 'blade' }, hopper: { x: -6, z: -1.9, pic: 'wheat' }, bags: { x: -3, z: -4.9, pic: 'flour' },
  cornTrough: { x: 20.6, z: -10.5, pic: 'corn' }, eggs: { x: 24.6, z: -10.5, pic: 'egg' }, wheatTrough: { x: 13.6, z: -10.5, pic: 'wheat' }, milk: { x: 16.9, z: -10.5, pic: 'milk' },
  bake: { x: -5.6, z: 2.7, pic: 'flour' }, bread: { x: -5.5, z: 0.4, pic: 'bread' }, cake: { x: -3.1, z: 1.5, pic: 'cake' }, vat: { x: -44, z: -2.1, pic: 'grape' }, juiceOut: { x: -40.9, z: -4.9, pic: 'juice' },
  valley: { x: EATERS.valley.x, z: EATERS.valley.z, pic: 'carrot' }, snow: { x: EATERS.snow.x, z: EATERS.snow.z, pic: 'lolly' } };
for (const k in SPOTS) {
  const s = SPOTS[k]; s.d = decal(k === 'bench' ? 2.6 : 2.3); s.d.m.position.x = s.x; s.d.m.position.z = s.z;
  diamond(s.d.x, '#2f8f9d99', '#b8f1ea'); s.d.x.globalAlpha = 0.95; s.d.x.drawImage(pics[s.pic], 68, 66, 120, 120); s.d.t.needsUpdate = true;
}
const over = (p, s, r = 1.05) => Math.abs(p.x - s.x) < r && Math.abs(p.z - s.z) < r;

// ================= buildings that change =================
const shedM = model.shed(); shedM.position.set(6, 0, -5.1); scene.add(shedM);
const ruin = model.mill(true).g, mill = model.mill(false);
for (const g of [ruin, mill.g]) { g.position.set(-6, 0, -4.9); g.rotation.y = 0.5; scene.add(g); }
const fair = model.fair(); fair.g.position.set(-19, 0, -17); fair.g.rotation.y = YAW; scene.add(fair.g);
const gates = { corn: model.gate(), pumpkin: model.gate() };
gates.corn.position.x = 9.2; gates.pumpkin.position.x = -9.2; scene.add(gates.corn, gates.pumpkin);
gates.coop = model.gate(); gates.coop.rotation.y = Math.PI / 2; gates.coop.position.set(18.4, 0, -7.5);
gates.cows = model.gate(); gates.cows.position.set(10.3, 0, -12); scene.add(gates.coop, gates.cows);
const homes = { coop: model.coop(), cows: model.byre() }, troughs = { coop: model.trough(), cows: model.trough() };
homes.coop.position.set(23.6, 0, -21); homes.cows.position.set(14.4, 0, -21); troughs.coop.position.set(20.6, 0, -11.9); troughs.cows.position.set(13.6, 0, -11.9);
scene.add(homes.coop, homes.cows, troughs.coop, troughs.cows);
const bakeryM = model.bakery(); bakeryM.position.set(-7.75, 0, 4.7); bakeryM.rotation.y = Math.PI / 2;
const pressM = model.press(); pressM.position.set(-44, 0, -5);
const light = model.lighthouse(); light.g.position.set(-51.5, 0, -12);
scene.add(bakeryM, pressM, light.g, Object.assign(model.dock(), { name: 'dock' })); scene.getObjectByName('dock').position.x = -38.5;
gates.harbour = model.gate(); gates.harbour.position.set(-27.4, 0, 0); gates.vines = model.gate(); gates.vines.position.set(-47.3, 0, 0); scene.add(gates.harbour, gates.vines);
gates.valley = model.gate(); gates.valley.position.set(27.4, 0, 0); gates.snow = model.gate(); gates.snow.rotation.y = Math.PI / 2; gates.snow.position.set(0, 0, -26.8); scene.add(gates.valley, gates.snow);
const baker = model.person({ shirt: '#fff6ea', pants: '#ff8fa8', hair: '#3a2a28', skin: '#c98a5e', hat: '#ffffff', hatType: 'chef' }); baker.g.position.set(-6.7, 0, 4.3); baker.g.rotation.y = 1.2; scene.add(baker.g);
const cashier = model.person(CASHIER); cashier.g.position.set(6.3, 0, 5.6); scene.add(cashier.g);
const LANES = [-4.6, -1.5, 1.6, 4.7], ORDER = [1, 2, 0, 3];
const lanes = LANES.map((x, i) => { const l = model.lock(); l.position.set(x, 0.1, 7.4); l.rotation.y = 0.35; l.scale.setScalar(1.3); scene.add(l); return { x, i, lock: l, q: [], wait: rand(0, 1) }; });
const laneOpen = l => ORDER.indexOf(l.i) < 2 + S.lv.spot;
const pops = new Map(); // model -> age, for the springy build animation
function refresh(id) {
  shedM.visible = !!S.lv.shed; SPOTS.bench.d.m.visible = !!S.lv.shed;
  ruin.visible = !S.lv.mill; mill.g.visible = !!S.lv.mill; 
  for (const w of Object.values(WORKS)) SPOTS[w.in].d.m.visible = SPOTS[w.out].d.m.visible = S.lv[w.need] > 0;
  for (const k of ['coop', 'cows']) { homes[k].visible = troughs[k].visible = S.lv[k] > 0; gates[k].visible = !S.lv[k]; }
  for (const k in ANIMALS) while (herd.filter(a => a.k === k).length < S.lv[WORKS[k].need] * ANIMALS[k].each) addAnimal(k);
  fair.g.visible = !!S.lv.fair; cashier.g.visible = !!S.lv.cashier;
  gates.corn.visible = !S.lv.corn; gates.pumpkin.visible = !S.lv.pumpkin;
  lanes.forEach(l => l.lock.visible = !laneOpen(l));
  bakeryM.visible = S.lv.bakery > 0; baker.g.visible = S.lv.baker > 0; pressM.visible = S.lv.press > 0; light.g.visible = S.lv.light > 0;
  for (const k of ['bake', 'bread', 'cake']) SPOTS[k].d.m.visible = S.lv.bakery > 0;
  for (const k in EATERS) { gates[k].visible = !S.lv[k]; SPOTS[k].d.m.visible = S.lv[k] > 0; }
  $('map').hidden = !!stage;
  gates.harbour.visible = !(S.lv.harbour && S.lv.pumpkin); gates.vines.visible = !S.lv.vines;
  while (helpers.filter(h => !h.port).length < S.lv.helper) addHelper();
  while (helpers.filter(h => h.port).length < S.lv.hands) addHelper(true);
  $('goals').hidden = !!stage || !S.lv.helper; if (id === 'helper') rollDay();
  const m = { bakery: bakeryM, baker: baker.g, press: pressM, light: light.g, hands: helpers.filter(h => h.port).at(-1)?.p.g, coop: homes.coop, cows: homes.cows, shed: shedM, mill: mill.g, fair: fair.g, cashier: cashier.g, helper: helpers.filter(h => !h.port).at(-1)?.p.g }[id];
  if (m) pops.set(m, 0);
}

// ================= people =================
const hero = { p: model.person({ shirt: '#ff6f4e', pants: '#22808e', hair: '#6b3524', hat: '#ffe08a', band: '#ff6f4e', tool: true }), x: 0, z: 1, vx: 0, vz: 0, dir: 0, carry: [], coming: 0, cutting: 0, still: 0, lean: { x: 0, z: 0 } };
scene.add(hero.p.g);
function dress(id) {
  const o = OUTFITS.find(f => f.id === id) || OUTFITS[0]; S.outfit = o.id;
  scene.remove(hero.p.g); hero.p = model.person({ ...o.look, hair: '#6b3524', tool: true }); scene.add(hero.p.g);
}
if (S.outfit !== 'farmer') dress(S.outfit);
const helpers = [];
const SHIRTS = ['#5cb8f0', '#c77de0', '#43c59e', '#ffb03a', '#ff8fa8', '#fff1d6'];
function addHelper(port = false) {
  const i = helpers.filter(h => !!h.port === port).length, p = model.person({ ...FARMHAND, ...(port ? { pants: '#2f4a8a', hat: '#ffffff', band: '#2f4a8a', hatType: 'captain' } : {}), shirt: port ? '#f7f7ff' : SHIRTS[i], hair: ['#3a2a28', '#d9a03c', '#5b3426', '#222', '#b5532c', '#8a8088'][i], skin: ['#c98a5e', '#f2bd93', '#8d5a3c', '#f6cda8', '#f2bd93', '#a86c48'][i] });
  scene.add(p.g);
  helpers.push({ i, p, port, x: (port ? -37 : 1) + i * 0.7, z: -1, dir: 0, carry: [], coming: 0, cutting: 0, plant: null, act: 0, lean: { x: 0, z: 0 }, dropping: false });
}
function walk(a, to, speed, dt) {
  const dx = to.x - a.x, dz = to.z - a.z, d = Math.hypot(dx, dz), step = speed * dt;
  if (d < 0.05) return true;
  a.dir = turn(a.dir, Math.atan2(dx, dz), dt * 12);
  const k = Math.min(1, step / d); a.x += dx * k; a.z += dz * k;
  return d <= step + 0.05;
}
const turn = (a, b, k) => a + (((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * Math.min(1, k);
const stackH = c => c.reduce((h, t) => h + GOODS[t].h, 0);
function backOf(a) { return () => ({ x: a.x - Math.sin(a.dir) * 0.55, y: 0.75 + (a.columns ? stackH(a.carry) / 2 : stackH(a.carry)), z: a.z - Math.cos(a.dir) * 0.55 }); }
function gather(a, type, from) {
  a.coming++;
  fly(type, from, backOf(a), 0.28, () => { a.coming--; a.carry.push(type); if (a === hero) sfx.pop(a.carry.length); });
}
function drawStack(a) {
  const two = a.columns, y = [0.75, 0.75], sx = Math.sin(a.dir), cz = Math.cos(a.dir);
  a.carry.forEach((t, i) => {
    const c = two ? i % 2 : 0, h = GOODS[t].h, k = (y[c] - 0.75) ** 1.5 * 0.055, off = two ? (c ? 0.34 : -0.34) : 0;
    put(t, a.x - sx * 0.55 + cz * off + a.lean.x * k, y[c] + h / 2, a.z - cz * 0.55 - sx * off + a.lean.z * k, a.dir + (i % 3 - 1) * 0.07);
    y[c] += h;
  });
}

// ---- helpers ----
function helperStep(h, dt) {
  const jobs = h.port ? ['berry', S.lv.vines && 'grape', S.lv.press && 'juice'].filter(Boolean) : ['wheat', S.lv.corn && 'corn', S.lv.mill && 'flour', S.lv.pumpkin && 'pumpkin', S.lv.coop && 'egg', S.lv.cows && 'milk'].filter(Boolean);
  const job = jobs[h.i % jobs.length], w = WORKS[job];
  h.act -= dt; h.cutting = Math.max(0, h.cutting - dt);
  let to = null; const top = h.carry.at(-1);
  if (h.coming) { /* wait for the last sheaf to land */ }
  else if (h.carry.length >= HELPER_CARRY || h.dropping) {
    h.dropping = h.carry.length > 0;
    const mills = w && top === w.src;
    to = mills ? { x: SPOTS[w.in].x + 0.4, z: SPOTS[w.in].z + 0.3 } : { x: h.port ? -41 + h.i * 2.4 : -4.2 + h.i * 1.7, z: 4.9 };
    if (h.dropping && dist(h, to) < 0.3) {
      to = null;
      if (h.act <= 0 && (mills ? S[w.in] < w.cap : S.stock[top] < STOCK_CAP)) { h.act = 0.07; h.carry.pop(); mills ? toWork(h, w) : toCounter(h, top); }
    }
  } else if (w && (S[w.out] >= 6 || top === job)) {
    to = { x: SPOTS[w.out].x + 0.3, z: SPOTS[w.out].z + 0.6 };
    if (dist(h, to) < 0.3) { to = null; if (h.act <= 0) { if (S[w.out] > 0) { h.act = 0.1; S[w.out]--; gather(h, job, { x: SPOTS[w.out].x, y: 0.5, z: SPOTS[w.out].z }); } else h.dropping = true; } }
  } else {
    const f = fields[w ? w.src : job];
    if (!h.plant || h.plant.g < 1) {
      let best = null, bd = 1e9; const src = zoneOf(h) === f.type ? h : GATES[f.type].out;
      for (const p of f.plants) if (p.g >= 1 && (!p.by || p.by === h)) { const d = dist(p, src) + (p.x * 7 + p.z * 13 + h.i * 5 & 3); if (d < bd) { bd = d; best = p; } }
      if (h.plant) h.plant.by = null;
      h.plant = best; if (best) best.by = h;
    }
    if (h.plant) {
      to = h.plant;
      if (dist(h, to) < 0.75) { h.cutting = 0.3; to = null; if (h.act <= 0) { h.act = 0.28; reap(f, h.plant); gather(h, f.type, { x: h.plant.x, y: 0.6, z: h.plant.z }); h.plant = null; } }
    }
  }
  if (to) walk(h, route(h, to), HELPER_SPEED, dt);
  model.animate(h.p, dt, !!to, 0.85, h.carry.length > 0, h.cutting);
}

// ---- counter, mill ----
const pileX = t => isPort(t) ? { berry: -41.5, grape: -38.5, juice: -35.5 }[t] : -5.6 + MARKET.indexOf(t) * 1.6;
const incoming = Object.fromEntries(TYPES.map(t => [t, 0]));
const landing = { vat: 0, hopper: 0, cornTrough: 0, wheatTrough: 0 };
function toCounter(a, t) { incoming[t]++; S.stock[t]++; fly(t, backOf(a)(), () => ({ x: pileX(t), y: 1.1 + Math.min(S.stock[t], 24) * 0.05, z: 6.55 }), 0.3, () => { incoming[t]--; if (a === hero) sfx.pop(12); }); }
function toWork(a, w) { landing[w.in]++; S[w.in]++; fly(w.src, backOf(a)(), () => w.at, 0.35, () => { landing[w.in]--; if (a === hero) sfx.pop(6); }); }

// ---- animals: walk to the trough, eat, potter about, then produce ----
const herd = [];
function addAnimal(k) {
  const n = herd.length, h = ANIMALS[k].home, m = k === 'egg' ? model.chicken(n % 3 === 1 ? '#c9744a' : '#fffaf0') : model.cow(n % 2 ? '#4a3a4a' : '#a8623c');
  if (k === 'egg') m.scale.setScalar(1.25);
  scene.add(m); herd.push({ k, m, x: rand(h[0], h[2]), z: rand(h[1], h[3]), dir: rand(0, 6), mode: 'roam', t: rand(0, 2), to: null, hop: 0, full: false, lane: rand(-0.75, 0.75) });
}
function animalStep(a, dt) {
  const A = ANIMALS[a.k], w = WORKS[a.k], feed = S[w.in] - landing[w.in]; a.t -= dt; a.moving = false;
  if (a.mode === 'ufo') return;
  if (a.mode === 'eat') { if (a.t <= 0) { a.mode = 'roam'; a.full = true; a.make = A.time * rand(0.85, 1.15); a.to = null; } return; }
  if (a.full) {
    a.make -= dt;
    if (a.make <= 0 && S[w.out] < 40) {
      a.full = false; const s = SPOTS[w.out];
      fly(a.k, { x: a.x, y: 0.6, z: a.z }, () => ({ x: s.x, y: 0.4, z: s.z }), 0.6, () => { S[w.out]++; }, 2.4);
      burst(a.x, 0.9, a.z, ['#fff', '#ffd34a'], 5, 0.6); if (zoneOf(hero) === 'meadow') a.k === 'egg' ? sfx.cluck() : sfx.moo();
    }
  } else if (feed >= A.eats) {
    const at = { x: w.at.x + a.lane, z: w.at.z - (a.k === 'egg' ? 0.65 : 1.5) };
    if (walk(a, at, A.speed * 1.5, dt)) { S[w.in] = Math.max(0, S[w.in] - A.eats); a.mode = 'eat'; a.t = 1; a.dir = 0; } else a.moving = true;
    return;
  }
  if (a.to) { a.moving = true; if (walk(a, a.to, A.speed, dt)) { a.to = null; a.t = rand(0.8, 3); } }
  else if (a.t <= 0) { const h = A.home; a.to = { x: rand(h[0], h[2]), z: rand(h[1], h[3]) }; }
}
function drawAnimal(a, dt) {
  a.m.visible = !a.gone; if (a.moving) a.hop += dt * (a.big > 1 ? 7 : a.k === 'egg' ? 16 : 8);
  if (a.k === 'egg') a.m.scale.setScalar(1.25 * (1 + (a.big || 0)));
  a.m.position.set(a.x, a.moving ? Math.abs(Math.sin(a.hop)) * (a.k === 'egg' ? 0.1 + (a.big || 0) * 0.2 : 0.05) : 0, a.z);
  a.m.rotation.set(a.mode === 'eat' ? (a.k === 'egg' ? 0.35 + Math.sin(a.t * 16) * 0.25 : 0.16 + Math.sin(a.t * 9) * 0.05) : 0, a.dir, a.moving ? Math.sin(a.hop) * 0.05 : 0);
  if (a.lift > 0) { a.m.position.y = a.lift; a.m.rotation.set(Math.sin(clock * 3) * 0.25, a.dir + clock * 2.5, 0.2); }
}

// ---- customers ----
const bubbleCache = {};
function bubbleTex(t, n) {
  return bubbleCache[t + n] ||= texture(canvas(192, 160, x => {
    x.fillStyle = '#4a254050'; x.beginPath(); x.roundRect(8, 14, 176, 118, 34); x.fill();
    x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(8, 6, 176, 118, 34); x.fill();
    x.beginPath(); x.moveTo(76, 120); x.lineTo(116, 120); x.lineTo(96, 152); x.fill();
    x.drawImage(pics[t], 8, 12, 108, 108); x.font = `800 72px ${FONT}`; x.fillStyle = '#4a2540'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 142, 72);
  }));
}
const LOOKS = [
  { shirt: '#fff1d6', pants: '#c84b5e', hair: '#e0672f', skirt: true }, { shirt: '#c77de0', pants: '#4b3a78', hair: '#f2e2b8', skirt: true },
  { shirt: '#43c59e', pants: '#4b5a78', hair: '#3a2a28' }, { shirt: '#ffb03a', pants: '#6a4a3a', hair: '#8a4a2a', skin: '#a86c48' },
  { shirt: '#5cb8f0', pants: '#e9d7b0', hair: '#1f1b22', skin: '#8d5a3c', skirt: true }, { shirt: '#ff8fa8', pants: '#3f6f8a', hair: '#c9c1c4', hat: '#8fd0c8', band: '#fff' },
];
// Nobody here is suspicious.
LOOKS.splice(2, 0, { shirt: '#9fb2d8', pants: '#4b5a78', hair: '#7ddb5a', skin: '#7ddb5a', hat: '#ffe08a', band: '#7b3f6b' });
LOOKS.splice(5, 0, { ...OUTFITS.find(o => o.id === 'chicken').look });
LOOKS.splice(8, 0, { ...OUTFITS.find(o => o.id === 'banana').look });
LOOKS.splice(10, 0, { ...OUTFITS.find(o => o.id === 'pumpkin').look });
const people = [], spare = [];
const oneOf = a => a[Math.random() * a.length | 0];
function wants() {
  const all = MARKET.filter(unlocked), have = all.filter(t => S.stock[t] > 0);
  const piled = have.sort((a, b) => S.stock[b] - S.stock[a]).slice(0, 2); // people like a good display
  const t = have.length && Math.random() < 0.8 ? oneOf(Math.random() < 0.5 ? piled : have) : all[Math.random() * all.length | 0];
  return { t, n: 1 + (Math.random() * (2 + Math.min(4, S.sold / 45 | 0)) | 0) };
}
function newCustomer(l) {
  let c = spare.pop();
  if (!c) {
    c = { p: model.person(LOOKS[people.length % LOOKS.length]), lean: { x: 0, z: 0 } };
    c.b = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false })); c.b.scale.set(1.5, 1.25, 1); c.b.position.y = 2.75; c.b.renderOrder = 5; c.p.g.add(c.b);
    scene.add(c.p.g); people.push(c);
  }
  const s = l.x < 0 ? -1 : 1;
  Object.assign(c, { x: s * 21 + rand(-1, 1), z: 14 + rand(-1.4, 1.4), dir: 0, carry: [], coming: 0, want: wants(), got: 0, leaving: 0, wait: 0, act: 0, live: true, l, vary: rand(0.9, 1.15), via: false });
  c.p.g.visible = true; l.q.push(c);
}
function customerStep(c, dt) {
  let to; const place = c.l.q.indexOf(c);
  if (c.leaving) {
    to = c.leaving === 1 ? { x: c.l.x + 1.45, z: 12.6 } : { x: c.l.x < 0 ? -24 : 24, z: 14.6 };
    if (dist(c, to) < 0.3) { if (c.leaving++ === 2) { c.live = false; c.p.g.visible = false; spare.push(c); return; } }
  } else {
    to = { x: c.l.x, z: 8.15 + place * 1.35 };
    if (!c.via && Math.abs(c.x - c.l.x) > 0.6) to = { x: c.l.x, z: 13 }; else c.via = true;
  }
  const there = walk(c, to, 3.1 * c.vary, dt), front = place === 0 && there;
  if (there && !c.leaving) c.dir = turn(c.dir, Math.PI, dt * 10);
  c.b.visible = front && c.want.n > c.got;
  if (front) {
    if (c.shown !== c.want.t + (c.want.n - c.got)) { c.shown = c.want.t + (c.want.n - c.got); c.b.material.map = bubbleTex(c.want.t, c.want.n - c.got); c.b.material.needsUpdate = true; }
    c.act -= dt; c.wait += dt; const { t, n } = c.want;
    if (c.got < n && c.act <= 0 && S.stock[t] - incoming[t] > 0) {
      c.act = 0.13; c.got++; c.wait = 0; S.stock[t]--; S.sold++;
      c.coming++; fly(t, { x: pileX(t), y: 1.4, z: 6.6 }, backOf(c), 0.3, () => { c.coming--; c.carry.push(t); });
      sale(c, priceOf(t), t);
    } else if (c.got < n && c.wait > 8) { const o = MARKET.find(k => S.stock[k] > 0); if (o) { c.want = { t: o, n: c.want.n }; } c.wait = 0; }
    if (c.got >= n && !c.coming) { c.leaving = 1; c.l.q.shift(); burst(c.x, 2, c.z, ['#ff8fa8', '#ffd34a', '#fff'], 6, 0.7); }
  }
  model.animate(c.p, dt, !there, 0.8, c.carry.length > 0);
}
function sale(c, v, t) {
  track('sell', t); track('earn', '', v);
  if (S.lv.cashier) { S.money += v; fly('cash', { x: c.x, y: 1.2, z: c.z }, () => ({ x: cashier.g.position.x, y: 1.1, z: 5.6 }), 0.45, () => { hud(); sfx.coin(); float('+' + v, cashier.g.position); }); }
  else fly('cash', { x: c.x, y: 1.2, z: c.z }, () => ({ x: SPOTS.till.x, y: 0.3 + bills() * 0.01, z: SPOTS.till.z }), 0.45, () => { S.till += v; sfx.coin(); });
}
// ---- bakery ----
const landed = { bakeFlour: 0, bakeEgg: 0, bakeMilk: 0 }; // still in the air
let bakeT = 0, fetchT = 0;
function toBake(t, from, quiet) { const k = BAKES[t]; landed[k]++; S[k]++; fly(t, from, () => ({ x: -7.2, y: 1, z: 4.4 }), 0.4, () => { landed[k]--; if (!quiet) sfx.pop(8); }); }
function bakeStep(dt) {
  if (!S.lv.bakery) return;
  const has = k => S[k] - landed[k];
  if (S.lv.baker && (fetchT -= dt) <= 0) { // the baker helps themself to goods on the counter
    fetchT = 0.35;
    for (const t in BAKES) if (S[BAKES[t]] < 6 && S.stock[t] - incoming[t] > 3) { S.stock[t]--; toBake(t, { x: pileX(t), y: 1.4, z: 6.6 }, true); break; }
  }
  const cake = has('bakeFlour') > 0 && has('bakeEgg') > 0 && has('bakeMilk') > 0, t = cake ? 'cake' : 'bread';
  if (has('bakeFlour') < 1 || !cake && S.lv.baker && S.stock.bread >= 20 || S[t] >= 30) return;
  if ((bakeT += dt) < BAKE_TIME) return;
  bakeT = 0; S.bakeFlour--; if (cake) { S.bakeEgg--; S.bakeMilk--; }
  const from = { x: -7, y: 1.2, z: 4.2 };
  if (S.lv.baker && S.stock[t] < STOCK_CAP) { incoming[t]++; S.stock[t]++; fly(t, from, () => ({ x: pileX(t), y: 1.4, z: 6.55 }), 0.6, () => { incoming[t]--; }, 2); }
  else fly(t, from, () => ({ x: SPOTS[t].x, y: 0.4, z: SPOTS[t].z }), 0.5, () => { S[t]++; }, 2);
}

// ---- harbour boat ----
const DOCK_X = -38.5, ship = { m: model.boat(), x: -95, mode: 'in', want: null, got: 0, act: 0, wait: 0, shown: '', paid: 0 };
ship.b = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false })); ship.b.scale.set(2.1, 1.75, 1); ship.b.position.set(-0.6, 3.6, 0); ship.b.renderOrder = 5; ship.m.add(ship.b); scene.add(ship.m);
function boatOrder() {
  const all = PORT_GOODS.filter(unlocked), have = all.filter(t => S.stock[t] >= 8), from = have.length ? have : all;
  return { t: from[Math.random() * from.length | 0], n: Math.round(rand(BOAT.min, BOAT.max) * (S.lv.hands ? 1 : 0.6)) };
}
function boatStep(dt) {
  const s = ship; s.m.visible = S.lv.harbour > 0; if (!S.lv.harbour) return;
  s.wait += dt;
  if (s.mode === 'in') { s.x += Math.min(BOAT.speed, Math.max(0.6, (DOCK_X - s.x) * 1.4)) * dt; if (s.x > DOCK_X - 0.15) { s.mode = 'load'; s.want = boatOrder(); s.got = s.paid = s.wait = 0; if (PORT.includes(zoneOf(hero))) sfx.horn(); } }
  else if (s.mode === 'load') {
    const { t, n } = s.want; s.act -= dt;
    if (s.got < n && s.act <= 0 && S.stock[t] - incoming[t] > 0) {
      const v = priceOf(t); s.act = 0.08; s.got++; s.wait = 0; S.stock[t]--; S.sold++; s.paid += v; S.money += v; track('sell', t); track('earn', '', v);
      fly(t, { x: pileX(t), y: 1.3, z: 6.6 }, () => ({ x: s.x + 1, y: 0.9, z: 10.9 }), 0.4, () => { hud(true); if (PORT.includes(zoneOf(hero))) { sfx.coin(); float('+' + v, { x: s.x, z: 9 }); } });
    } else if (s.got < n && s.wait > 9) { const o = PORT_GOODS.find(k => S.stock[k] > 0); if (o && o !== t) s.want = { t: o, n }; s.wait = 0; }
    if (s.got >= n) { const tip = Math.round(s.paid * BOAT.bonus); S.money += tip; track('earn', '', tip); s.mode = 'out'; s.wait = 0; hud(true); if (PORT.includes(zoneOf(hero))) { floats.length < 9 && float(`Full boat bonus $${fmt(tip)}`, { x: s.x, z: 7 }); sfx.horn(); burst(s.x, 2, 10.6, party, 20, 1.4); } }
  } else { s.x += Math.min(BOAT.speed, 0.8 + s.wait * 4) * dt; if (s.x > -8) { s.x = -80; s.mode = 'in'; } }
}

// ---- the dog: fetches cash from the till, or digs some up ----
const pup = { m: model.dog(), x: 1, z: 2, dir: 0, hop: 0, mode: 'follow', t: 6, to: null, bag: 0 };
pup.m.scale.setScalar(1.15); scene.add(pup.m);
function dogStep(dt) {
  const d = pup; d.m.visible = S.dog; if (!S.dog) return;
  d.t -= dt; let to = null; const away = dist(d, hero);
  if (d.mode === 'follow') {
    if (!S.lv.cashier && S.till >= 6 && zoneOf(hero) === 'yard') d.mode = 'till';
    else if (d.t <= 0 && away < 4) { d.mode = 'dig'; d.to = { x: d.x + rand(-1, 1), z: d.z + rand(-1, 1) }; if (!walkable(d.to.x, d.to.z)) d.to = { x: d.x, z: d.z }; d.t = 1.5; }
    else if (away > 1.7) to = hero;
  } else if (d.mode === 'till') {
    to = SPOTS.till; if (dist(d, to) < 0.6) { d.bag = S.till; S.till = 0; d.mode = 'bring'; to = null; sfx.bark(); }
  } else if (d.mode === 'bring') {
    to = hero; if (away < 1.4) { S.money += d.bag; float('+' + d.bag, hero); d.bag = 0; hud(true); sfx.coin(); d.mode = 'follow'; to = null; }
  } else if (d.mode === 'dig') {
    if (dist(d, d.to) > 0.1 && d.t > 1) to = d.to;
    else { d.hop += dt * 22; if (Math.random() < dt * 14) burst(d.x, 0.2, d.z, ['#8d5442', '#c98d55'], 2, 0.7); }
    if (d.t <= 0) { const v = 6 * tier() ** 2; S.money += v; track('earn', '', v); burst(d.x, 0.5, d.z, ['#43c59e', '#ffd34a'], 12, 1); float('+' + v, d); hud(true); sfx.bark(); sfx.coin(); d.mode = 'follow'; d.t = rand(...DOG.digEvery); }
  }
  d.moving = !!to; if (to) { if (away > 45) { d.x = hero.x + 1; d.z = hero.z; } else walk(d, route(d, to), DOG.speed * (away > 6 ? 1.5 : 1), dt); }
}

// ---- the goose: sneaks up, grabs the top of your stack and runs for it ----
const goose = { m: model.goose(), x: 0, z: 0, dir: 0, hop: 0, mode: 'away', t: 45, carry: [], to: null, moving: false };
goose.m.scale.setScalar(1.35); goose.m.visible = false; scene.add(goose.m);
function gooseStep(dt) {
  const g = goose; if (stage || !playing) { g.m.visible = false; return; }
  g.t -= dt; const near = dist(g, hero); g.moving = g.mode !== 'away';
  if (g.mode === 'away') {
    g.m.visible = false;
    if (g.t <= 0 && S.lv.helper && hero.carry.length >= 8 && !look && $('shop').hidden) {
      const a = hero.dir + Math.PI + rand(-0.8, 0.8); g.x = hero.x + Math.sin(a) * 9; g.z = hero.z + Math.cos(a) * 9; g.dir = a + Math.PI; g.mode = 'sneak'; g.t = 14; g.m.visible = true;
    }
  } else if (g.mode === 'sneak') {
    walk(g, hero, upVal('boots') * (near > 5 ? 1.15 : 0.95) + 0.6, dt);
    if (near < 1.1 && hero.carry.length) {
      g.carry = hero.carry.splice(-Math.min(GOOSE.steal, Math.ceil(hero.carry.length / 2))); g.mode = 'flee'; g.t = GOOSE.time; g.to = null; g.dash = 1.6; g.dodges = 1;
      sfx.honk(); setTimeout(() => sfx.honk(), 380); say(g, oneOf(JOKES.steal)); burst(g.x, 0.9, g.z, ['#fff', '#f1ece0'], 12, 1);
    } else if (g.t <= 0 || !hero.carry.length) gooseOff();
  } else if (g.mode === 'flee') {
    if (!g.to || dist(g, g.to) < 0.5) { // run to whichever nearby spot is furthest from the farmer
      let bd = -1; const zone = zoneOf(g);
      for (let i = 0; i < 14; i++) { const a = rand(0, 6.3), r = rand(2.5, 7), p = { x: g.x + Math.sin(a) * r, z: g.z + Math.cos(a) * r }; if (!walkable(p.x, p.z) || zoneOf(p) !== zone) continue; const d = dist(p, hero); if (d > bd) { bd = d; g.to = p; } }
      if (bd < 0) g.to = { x: hero.x + rand(-3, 3), z: hero.z + rand(-3, 3) };
    }
    walk(g, g.to, upVal('boots') * (g.dash > 0 ? 1.55 : GOOSE.speed), dt); g.dash -= dt; if (Math.random() < dt * 0.5) sfx.honk();
    if (near < 1.35 && g.dash <= 0 && g.dodges > 0) { g.dodges--; g.dash = 1.1; g.to = null; sfx.honk(); say(g, oneOf(JOKES.dodge)); burst(g.x, 0.8, g.z, ['#fff', '#f1ece0'], 10, 1); }
    else if (near < 1.35 && g.dash <= 0) {
      for (const t of g.carry.splice(0)) gather(hero, t, { x: g.x, y: 0.9, z: g.z });
      const v = nice(6 * tier() ** 1.7); S.money += v; S.geese++; track('earn', '', v); hud(true); sfx.coin(); sfx.honk(); float('+' + v, hero);
      say(g, oneOf(JOKES.caught)); burst(g.x, 0.8, g.z, ['#fff', '#f1ece0', '#ffd34a'], 26, 1.3); gooseOff();
    } else if (g.t <= 0) { nag(oneOf(JOKES.escaped)); sfx.honk(); g.carry = []; gooseOff(); }
  } else { // flap away over the fence
    const a = g.dir; g.x += Math.sin(a) * 9 * dt; g.z += Math.cos(a) * 9 * dt;
    if (g.t <= 0) { g.mode = 'away'; g.t = rand(...GOOSE.every); }
  }
}
function gooseOff() { goose.mode = 'off'; goose.t = 2.4; goose.dir = Math.atan2(goose.x - hero.x, goose.z - hero.z); }
function drawGoose(dt) {
  const g = goose; if (!g.m.visible) return;
  g.hop += dt * 17; const fly_ = g.mode === 'off' ? (2.4 - g.t) * 2.6 : 0;
  g.m.position.set(g.x, fly_ + Math.abs(Math.sin(g.hop)) * 0.14, g.z); g.m.rotation.set(fly_ ? -0.35 : 0.12, g.dir, Math.sin(g.hop) * 0.16);
  let y = 0.95; for (const t of g.carry) { put(t, g.x - Math.sin(g.dir) * 0.2, y + GOODS[t].h / 2 + Math.abs(Math.sin(g.hop)) * 0.14, g.z - Math.cos(g.dir) * 0.2, g.dir, 0.85); y += GOODS[t].h * 0.85; }
}

// ---- banana peel: somebody keeps dropping them in the yard ----
const peel = { m: model.peel(), x: 0, z: 0, on: false, t: 25 };
peel.m.visible = false; peel.m.scale.setScalar(1.3); scene.add(peel.m);
function peelStep(dt) {
  const p = peel; if (stage || !playing) { p.m.visible = p.on = false; return; }
  if (!p.on) {
    if ((p.t -= dt) > 0 || !S.lv.helper || look) return;
    for (let i = 0; i < 12 && !p.on; i++) {
      const q = { x: rand(-5, 5), z: rand(-4, 3.6) };
      if (!walkable(q.x, q.z) || dist(q, hero) < 2.5 || Object.keys(PADS).some(id => padOpen(id) && over(q, PADS[id], 1.9)) || Object.values(SPOTS).some(s => over(q, s, 1.7))) continue;
      Object.assign(p, q, { on: true }); p.m.visible = true; p.m.position.set(p.x, 0.02, p.z); pops.set(p.m, 0);
    }
    if (!p.on) p.t = 2;
  } else if (dist(p, hero) < 0.75 && Math.hypot(hero.vx, hero.vz) > 2.5) {
    p.on = p.m.visible = false; p.t = rand(...PEEL.every);
    const v = Math.hypot(hero.vx, hero.vz); hero.slip = 1.25; hero.slideX = hero.vx / v * 1.25; hero.slideZ = hero.vz / v * 1.25;
    sfx.slip(); burst(p.x, 0.4, p.z, ['#ffe04a', '#f7cf32'], 12, 1);
    // the whole stack goes up, and (somehow) lands back on your head
    hero.carry.splice(0).forEach((t, i) => { hero.coming++; fly(t, { x: hero.x, y: 1 + i * 0.12, z: hero.z }, backOf(hero), 1 + i * 0.022, () => { hero.coming--; hero.carry.push(t); sfx.pop(hero.carry.length); }, 4 + rand(0, 2)); });
  }
}

// ---- the mega chicken: too much corn ----
const mega = { t: 70, a: null, age: 0, step: 0 };
let shake = 0;
function megaStep(dt) {
  const g = mega; shake = Math.max(0, shake - dt * 1.6); if (stage || !playing) return;
  if (!g.a) {
    if ((g.t -= dt) > 0 || !S.lv.coop || look) return;
    g.a = herd.filter(a => a.k === 'egg' && dist(a, hero) < 6).sort((a, b) => dist(a, hero) - dist(b, hero))[0] || null; if (!g.a) { g.t = 1; return; }
    g.age = 0; g.laid = false; sfx.grow(); return;
  }
  const a = g.a, A = MEGA; g.age += dt;
  if (g.age < 1 && g.age + dt >= 1) { say(a, oneOf(JOKES.mega)); sfx.cluck(); shake = 0.6; }
  a.big = g.age < 1 ? spring(g.age) * (A.size - 1) : g.age < A.time ? A.size - 1 : Math.max(0, (A.size - 1) * (1 - (g.age - A.time) / 0.7));
  if (a.mode === 'roam' && !a.to) a.t = Math.min(a.t, 0.2);
  const n = Math.floor(a.hop / Math.PI); if (a.moving && a.big > 1 && n !== g.step) { g.step = n; sfx.stomp(); shake = 0.45; burst(a.x, 0.1, a.z, ['#b9e07a', '#8cc04b'], 6, 1); }
  if (!g.laid && g.age > A.time) {
    g.laid = true; const v = nice(10 * tier() ** 1.7); sfx.deflate(); burst(a.x, 1.6, a.z, ['#fff', '#ffd34a', '#f1ece0'], 30, 1.8);
    fly('egg', { x: a.x, y: 1, z: a.z }, () => ({ x: hero.x, y: 1.4, z: hero.z }), 1.1, () => { S.money += v; track('earn', '', v); hud(true); sfx.coin(); float('+' + v, hero); burst(hero.x, 1.8, hero.z, ['#ffd34a', '#fff', '#ffb03a'], 24, 1.3); }, 3.5, 2.6);
  }
  if (g.age > A.time + 0.7) { a.big = 0; say(a, oneOf(JOKES.shrunk)); g.a = null; g.t = rand(...A.every); }
}

// ---- wild lands: two enormous eaters, a slippery lake and penguins ----
const eaters = Object.entries(EATERS).map(([k, e]) => {
  const m = k === 'valley' ? model.giant() : model.yeti(), at = { x: e.x - 3.4, z: e.z - 5 }; m.g.position.set(at.x, 0, at.z); m.g.rotation.y = 0.5; scene.add(m.g);
  return { ...e, k, m, nap: 0, left: 0, chew: 0, zz: 0, due: 0, mouth: { x: at.x + 0.6, y: 3.8, z: at.z + 1 }, head: { x: at.x, z: at.z, big: 2.6 } };
});
const onIce = p => ((p.x - LAKE.x) / LAKE.rx) ** 2 + ((p.z - LAKE.z) / LAKE.rz) ** 2 < 1;
function feed(e) {
  if (e.left <= 0) e.left = upVal('pack') + e.extra;
  const t = hero.carry.pop(), v = priceOf(t); e.left--; e.due++;
  fly(t, backOf(hero)(), () => e.mouth, 0.42, () => {
    e.due--; e.chew = 0.25; S.money += v; S.sold++; track('sell', t); track('earn', '', v); hud(true); sfx.coin(); float('+' + v, hero);
    if (Math.random() < 0.035 && !said.some(s => s.who === e.head)) say(e.head, oneOf(JOKES[e.k === 'valley' ? 'giant' : 'yeti']));
    if (e.nap > 0 && !e.due) { say(e.head, oneOf(JOKES.full)); shake = 0.5; burst(e.mouth.x, e.mouth.y, e.mouth.z + 0.6, ['#d6f09a', '#a9d873', '#fff'], 26, 1.3); sfx.toot(); }
  }, 2.6);
  if (e.left <= 0) e.nap = e.nap0;
}
for (const e of eaters) { e.nap0 = EATERS[e.k].nap; }
function eaterStep(dt) {
  for (const e of eaters) {
    e.chew = Math.max(0, e.chew - dt); if (e.nap <= 0 || !S.lv[e.k]) continue;
    e.nap -= dt; const near = dist(e, hero) < 16;
    if (e.nap <= 0) { if (near) say(e.head, oneOf(JOKES.hungry)); } else if (near && (e.zz -= dt) <= 0) { e.zz = 5; if (!e.due && e.nap < e.nap0 - 4) say(e.head, 'Zzz... zzz...'); }
  }
}
// The hint while the wild lands are involved; returns nothing when they are not.
function wildGoal(cap, n, here) {
  for (const e of eaters) {
    if (!S.lv[e.k]) continue;
    const has = hero.carry.filter(t => t === e.crop).length, inside = here === e.crop, awake = e.nap <= 0, enough = Math.min(cap, e.left || cap); // no more than there is room for
    if (goal.feed === e.k && (!n || !awake || !has && !inside)) goal.feed = null;
    if (n && (goal.feed === e.k || n >= (inside ? enough : cap) && (has > n / 2 || inside))) { if (awake) { goal.feed = e.k; return { x: e.x, z: e.z, text: e.feed }; } if (has > n / 2) return { x: e.x, z: e.z, text: e.wait }; }
    const next = nextPad(); if (!n && next && S.money >= padLeft(next)) continue; // time to go and spend it
    if (inside && awake && n < cap) {
      let b = null, bd = 1e9; for (const p of fields[e.crop].plants) if (p.g >= 1) { const d = dist(p, hero); if (d < bd) { bd = d; b = p; } }
      if (b) return { x: b.x, z: b.z, text: `Harvest ${GOODS[e.crop].name}` };
    }
  }
}
const penguins = Array.from({ length: 6 }, (_, i) => { const m = model.penguin(); m.scale.setScalar(1.15); scene.add(m); return { m, x: LAKE.x + Math.cos(i) * 3, z: LAKE.z + Math.sin(i) * 3, dir: i, t: rand(0, 3), to: null, slide: 0, hop: i }; });
function penguinStep(dt) {
  if (hero.z > -14) return;
  for (const p of penguins) {
    p.t -= dt;
    if (p.slide > 0) { p.slide -= dt; const v = 8 * Math.min(1, p.slide) * dt; p.x = clamp(p.x + Math.sin(p.dir) * v, -13.4, 13.4); p.z = clamp(p.z + Math.cos(p.dir) * v, -46.5, -28.2); continue; }
    if (dist(p, hero) < 1.7 && !hero.air) { p.slide = 1.5; p.to = null; p.t = 1; p.dir = Math.atan2(p.x - hero.x, p.z - hero.z) + rand(-0.4, 0.4); burst(p.x, 0.3, p.z, ['#fff', '#cfe6f2'], 8, 0.8); if (!said.length) say(p, oneOf(JOKES.penguin)); continue; }
    if (p.to) { p.hop += dt * 9; if (walk(p, p.to, 1.1, dt)) { p.to = null; p.t = rand(0.5, 3); } }
    else if (p.t <= 0) p.to = { x: LAKE.x + rand(-5, 5), z: LAKE.z + rand(-4.5, 4.5) };
  }
}
const flakes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: 540 }, (_, i) => i % 3 === 1 ? rand(0, 12) : rand(-15, 15)), 3)), new THREE.PointsMaterial({ color: '#ffffff', size: 0.2, transparent: true, opacity: 0.9 }));
flakes.frustumCulled = false; scene.add(flakes);
const gun = model.cannon(); gun.visible = false; scene.add(gun);
function drawWilds(dt) {
  for (const e of eaters) {
    const nap = e.nap > 0 && !e.due, h = e.m.head, b = Math.sin(clock * (nap ? 1.4 : 2.2)); e.m.g.scale.set(1 + b * 0.012, 1 + b * (nap ? 0.03 : 0.012), 1 + b * 0.012);
    h.rotation.x += ((nap ? 0.5 : e.chew > 0 ? Math.sin(clock * 28) * 0.16 - 0.1 : 0.05) - h.rotation.x) * Math.min(1, dt * 12); h.rotation.z += ((nap ? 0.3 : Math.sin(clock * 0.8) * 0.06) - h.rotation.z) * Math.min(1, dt * 5);
  }
  for (const p of penguins) { const s = p.slide > 0; p.m.position.set(p.x, s ? 0.36 : p.to ? Math.abs(Math.sin(p.hop)) * 0.06 : 0, p.z); p.m.rotation.order = 'YXZ'; p.m.rotation.set(s ? 1.4 : 0, p.dir, s ? 0 : p.to ? Math.sin(p.hop) * 0.16 : 0); }
  flakes.visible = focus.z < -20;
  if (flakes.visible) { const a = flakes.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (1.4 + i % 5 * 0.25); if (y < 0) y += 12; a.setY(i, y); } a.needsUpdate = true; flakes.position.set(focus.x + Math.sin(clock * 0.5), 0, Math.min(focus.z, -42)); }
  if (gun.visible && (gun.t -= dt) <= 0) gun.visible = false;
  if (hero.air) { const a = hero.air; hero.p.g.position.y = Math.sin(a.t * Math.PI) * a.high; hero.p.g.rotation.order = 'YXZ'; hero.p.g.rotation.x = a.t * Math.PI * 4; }
}

// ---- the farm cannon: the quick way round a big map ----
function flyTo(x, z) {
  if (stage || hero.air || hero.slip > 0) return;
  const d = dist(hero, { x, z }); hero.air = { x0: hero.x, z0: hero.z, x, z, t: 0, dur: 1 + d / 60, high: 5 + d * 0.06 };
  hero.vx = hero.vz = hero.cutting = hero.still = 0; hero.lean.x = hero.lean.z = 0; hero.dir = Math.atan2(x - hero.x, z - hero.z);
  gun.position.set(hero.x, 0, hero.z); gun.rotation.y = hero.dir; gun.visible = true; gun.t = 1.2; shake = 0.6; look = null; $('shop').hidden = true;
  burst(hero.x, 1.8, hero.z, ['#fff', '#d8d0dc', '#ffd34a'], 30, 1.5); sfx.build();
}
function airStep(dt) {
  const a = hero.air; a.t = Math.min(1, a.t + dt / a.dur); hero.x = a.x0 + (a.x - a.x0) * a.t; hero.z = a.z0 + (a.z - a.z0) * a.t;
  if (a.t < 1) return;
  hero.air = null; hero.p.g.rotation.x = 0; shake = 0.4; burst(hero.x, 0.2, hero.z, ['#fff', '#d8d0dc'], 20, 1.2); say(hero, oneOf(JOKES.land)); if (S.dog) { pup.x = hero.x + 1; pup.z = hero.z + 0.5; }
}
const PLACES = [
  { name: 'Home farm', pic: 'wheat', x: 0, z: 0.8, zones: ['yard', 'wheat', 'corn', 'pumpkin'], open: () => true },
  { name: 'Animal meadow', pic: 'coop', x: 18.4, z: -9.3, zones: ['meadow'], open: () => S.lv.coop },
  { name: "Giant's Valley", pic: 'valley', x: 35.6, z: -7.4, zones: ['carrot'], open: () => S.lv.valley },
  { name: 'Snowy Peak', pic: 'snow', x: 0, z: -29.6, zones: ['lolly'], open: () => S.lv.snow },
  { name: 'Harbour farm', pic: 'harbour', x: -38, z: 1.5, zones: ['harbour', 'berry', 'grape'], open: () => S.lv.harbour && S.lv.pumpkin },
];
const LANDMAP = [[-9.2, -7.3, 9.2, 7.3, '#f3d3a7', 1], [-10.3, -26.8, 10.3, -7.5, '#ffd34a', 1], [9.6, -7.3, 27.4, 7.5, '#8cc04b', 'corn'], [-27.4, -7.3, -9.6, 7.5, '#ff9f4a', 'pumpkin'], [10.7, -23.6, 27.4, -7.7, '#b7e57a', 'coop'],
  [27.8, -10.5, 50.5, 10.5, '#ff8b2b', 'valley'], [-14.5, -51, 14.5, -27.2, '#f3f9fd', 'snow'], [-47.3, -7.5, -30, 7.4, '#dcb486', 'harbour'], [-47.3, -22, -30.2, -7.9, '#ff7f8c', 'harbour'], [-62.5, -7.5, -47.7, 7.4, '#a06ad0', 'vines']];
function showMap() {
  const k = 5.4, X = x => (x + 65) * k, Z = z => (z + 54) * k, here = zoneOf(hero);
  const im = canvas(118 * k, 66 * k, (c, w, h) => {
    c.fillStyle = '#7cc04b'; c.beginPath(); c.roundRect(0, 0, w, h, 34); c.fill(); c.save(); c.clip(); c.fillStyle = '#3fb6d3'; c.fillRect(0, Z(8.6), X(-29), h); c.fillStyle = '#efcf94'; c.fillRect(X(-29), Z(9.5), w, 14); c.restore();
    for (const [x0, z0, x1, z1, col, need] of LANDMAP) { const open = need === 1 || S.lv[need]; c.globalAlpha = open ? 1 : 0.45; c.fillStyle = open ? col : '#5d7a4a'; c.beginPath(); c.roundRect(X(x0), Z(z0), (x1 - x0) * k, (z1 - z0) * k, 12); c.fill(); c.globalAlpha = 1; c.lineWidth = 4; c.strokeStyle = '#fff4dc'; c.stroke(); }
    const icon = (p, x, z, s) => c.drawImage(pics[p], X(x) - s / 2, Z(z) - s / 2, s, s);
    icon('wheat', 0, -18, 64); if (S.lv.corn) icon('corn', 18.5, 0, 60); if (S.lv.pumpkin) icon('pumpkin', -18.5, 0, 60); icon(S.lv.coop ? 'coop' : 'spot', 19, -15.6, 60); icon(S.lv.valley ? 'valley' : 'spot', 39, 0, 84); icon(S.lv.snow ? 'snow' : 'spot', 0, -39, 84); icon(S.lv.harbour ? 'harbour' : 'spot', -38.6, -1, 76);
    c.beginPath(); c.arc(X(hero.x), Z(hero.z), 15, 0, 7); c.fillStyle = '#ff5a4a'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
  });
  im.id = 'mapPic'; im.setAttribute('role', 'img'); im.setAttribute('aria-label', 'Map of your farm');
  const list = document.createElement('div'); list.id = 'places';
  for (const p of PLACES) {
    const b = document.createElement('button'), open = p.open(), at = p.zones.includes(here), n = document.createElement('b'), s = document.createElement('small');
    n.textContent = p.name; s.textContent = at ? 'You are here' : open ? 'Go' : 'Locked'; b.disabled = !open || at; b.append(n, s); b.onclick = () => { closeCard(); flyTo(p.x, p.z); }; list.append(b);
  }
  card('Map', block(im, para('Pick a place and the farm cannon will fire you there.', 'gap'), list), [['Close', () => closeCard(), true]]);
}

// ---- dance party: stand still long enough and it spreads ----
const disco = model.disco(); disco.g.visible = false; scene.add(disco.g);
let dancing = false, partyT = 0;
function groove(p, a, i) {
  const b = clock * 9 + i * 0.4; p.g.position.y = Math.abs(Math.sin(b / 1.4)) * 0.22; p.g.rotation.y = a.dir + Math.sin(b / 2.8) * 0.9 + (Math.floor(clock / 4 + i) % 3 === 0 ? clock * 6 : 0);
  p.armL.rotation.x = -2.5 + Math.sin(b) * 0.6; p.armR.rotation.x = -2.5 - Math.sin(b) * 0.6; p.legL.rotation.x = Math.sin(b) * 0.6; p.legR.rotation.x = -Math.sin(b) * 0.6;
}
function drawParty(dt) {
  dancing = playing && !paused && hero.still > 7 && $('shop').hidden; partyT = dancing ? Math.min(1, partyT + dt * 1.5) : Math.max(0, partyT - dt * 4);
  disco.g.visible = partyT > 0;
  if (!disco.g.visible) return;
  disco.g.position.set(hero.x, (1 - partyT) * 6, hero.z); disco.ball.rotation.y = clock * 1.5;
  disco.spots.forEach((s, i) => { const a = clock * (i % 2 ? 0.9 : -0.7) + i * 0.785, r = 2 + (i % 3) * 1.2; s.position.x = Math.sin(a) * r; s.position.z = Math.cos(a) * r; s.position.y = 0.04 + i * 0.002 - disco.g.position.y; s.material.opacity = 0.55 * partyT; });
  if (dancing && chatT > 2.5) chatT = 2.5; // chattier at parties
}

// ---- the UFO: borrows a cow, brings it back with a hat ----
const ufo = { ...model.ufo(), mode: 'away', t: 60, cow: null, x: 0, y: 0, z: 0 };
ufo.g.visible = false; scene.add(ufo.g);
function ufoStep(dt) {
  const u = ufo, c = u.cow; if (stage || !playing) return;
  u.t += u.mode === 'away' ? -dt : dt;
  const glide = () => { const e = 1 - Math.exp(-dt * 2.6); u.x += (c.x - u.x) * e; u.y += (5.6 - u.y) * e; u.z += (c.z - u.z) * e; return Math.hypot(u.x - c.x, u.z - c.z) < 0.15; };
  const start = (m, t = 0) => { u.mode = m; u.t = t; };
  if (u.mode === 'away') {
    if (u.t > 0 || !S.lv.cows || look) return;
    u.cow = herd.find(a => a.k === 'milk' && a.mode === 'roam' && dist(a, hero) < 10); if (!u.cow) { u.t = 1; return; }
    u.cow.mode = 'ufo'; Object.assign(u, { x: u.cow.x - 26, y: 13, z: u.cow.z - 12 }); u.g.visible = true; sfx.ufo(); start('in');
  } else if (u.mode === 'in') { if (glide()) { start('up'); say(c, 'Moo?'); sfx.moo(); } }
  else if (u.mode === 'up') { c.lift = u.t * 1.7; if (u.t > 2.3) { c.gone = true; sfx.ufo(); start('off'); } }
  else if (u.mode === 'off') {
    u.x += u.t * 40 * dt; u.y += u.t * 12 * dt;
    if (u.t > 2.6) { if (c.hat) c.m.remove(c.hat); c.hat = model.cowHat(Math.random() * 4 | 0); c.m.add(c.hat); Object.assign(u, { x: c.x - 26, y: 13, z: c.z - 12 }); start('back'); sfx.ufo(); }
  } else if (u.mode === 'back') { if (glide()) { c.gone = false; start('down'); } }
  else if (u.mode === 'down') {
    c.lift = Math.max(0, 3.9 - u.t * 2);
    if (!c.lift) {
      c.mode = 'roam'; c.t = 2.5; c.to = null; const v = nice(8 * tier() ** 1.7); S.money += v; track('earn', '', v); hud(true); sfx.coin(); sfx.moo(); float('+' + v, c);
      say(c, oneOf(JOKES.back)); burst(c.x, 1.2, c.z, party, 24, 1.3); start('leave');
    }
  } else { u.x += u.t * 34 * dt; u.y += u.t * 14 * dt; if (u.t > 2.4) { u.g.visible = false; u.cow = null; start('away', rand(...UFO.every)); } }
}
function drawUfo() {
  if (!ufo.g.visible) return;
  ufo.g.position.set(ufo.x, ufo.y + Math.sin(clock * 4) * 0.15, ufo.z); ufo.g.rotation.set(0, clock * 1.4, Math.sin(clock * 3) * 0.08);
  ufo.beam.visible = ufo.mode === 'up' || ufo.mode === 'down'; ufo.beam.scale.y = ufo.y - 0.4; ufo.beam.material.opacity = 0.35 + Math.sin(clock * 14) * 0.1;
}

// ---- everyone has something to say ----
const said = []; let chatT = 6;
function say(who, text) {
  const old = said.findIndex(s => s.who === who); if (old >= 0) said.splice(old, 1)[0].el.remove();
  const el = document.createElement('div'); el.className = 'say'; el.textContent = text; $('floats').append(el); said.push({ who, el, t: 0 });
}
function chatStep(dt) {
  if (!playing || (chatT -= dt) > 0) return;
  chatT = rand(6, 11); const near = a => dist(a, hero) < 9;
  const who = oneOf([...people.filter(c => c.live && near(c)).map(c => [c, 'customer']), ...helpers.filter(near).map(h => [h, 'helper']), ...herd.filter(a => a.mode !== 'ufo' && near(a)).map(a => [a, a.k]), ...(S.dog && near(pup) ? [[pup, 'dog']] : [])]);
  if (!who || said.length || who[0].big) return;
  const [a, k] = who, line = oneOf(JOKES[dancing ? 'dance' : k]); say(a, line);
  if (k === 'milk' && (line === 'Pardon me.' || line === 'That was not me.')) { sfx.toot(); burst(a.x - Math.sin(a.dir) * 0.9, 0.9, a.z - Math.cos(a.dir) * 0.9, ['#a9d873', '#8cc04b', '#d6f09a'], 16, 0.7); } else if (k === 'milk') sfx.moo(); else if (k === 'egg') sfx.cluck(); else if (k === 'dog') sfx.bark();
}
function drawSaid(dt) {
  for (let i = said.length - 1; i >= 0; i--) {
    const s = said[i]; s.t += dt; if (s.t > 2.9) { s.el.remove(); said.splice(i, 1); continue; }
    vp.set(s.who.x, (s.who.p ? 2.5 : 1.7) + (s.who.lift || 0) + (s.who.big || 0) * 1.3, s.who.z).project(camera);
    const half = s.el.offsetWidth / 2 + 8, x = clamp((vp.x + 1) * W / 2, half, Math.max(half, W - half));
    s.el.style.transform = `translate(${x}px,${Math.max(244, (1 - vp.y) * H / 2)}px) translate(-50%,-100%)`; s.el.style.opacity = Math.min(1, (2.9 - s.t) * 4);
  }
}

// ---- daily goals ----
const dateOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const nice = n => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.max(5, Math.round(n / p / 5) * 5 * p); };
const giftFor = (streak, lv = tier()) => nice(45 * lv ** 1.7 * (1 + Math.min(streak, 7) / 3));
function rollDay() {
  const t = dateOf(new Date()); if (stage || !S.lv.helper || t <= S.day.date) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const pick = list => list[Math.random() * list.length | 0], lv = tier(), crops = Object.keys(FIELDS).filter(unlocked), goods = TYPES.filter(unlocked), pay = nice(35 * lv ** 1.7);
  const c = pick(crops), g = pick(goods.length > 1 ? goods.filter(x => x !== c) : goods);
  S.day = { date: t, streak: S.day.date === dateOf(y) ? S.day.streak + 1 : 1, gift: false, lv, goals: [
    { k: 'cut', t: c, n: { wheat: 120, corn: 70, pumpkin: 40, carrot: 80, lolly: 45, berry: 90, grape: 60 }[c], have: 0, pay, got: false },
    { k: 'sell', t: g, n: Math.max(15, nice(420 / (GOODS[g].price + 4))), have: 0, pay, got: false },
    { k: 'earn', t: '', n: nice(130 * lv ** 1.8), have: 0, pay: pay * 2, got: false },
  ] }; goalDot(); save();
}
const titleOf = n => LEVELS.titles.filter(([l]) => n >= l).at(-1)[1];
function addXp(n) {
  S.xp += n;
  while (S.level < LEVELS.max && S.xp >= LEVELS.xpFor(S.level + 1)) {
    S.level++; const g = LEVELS.gift(S.level), t = titleOf(S.level), promoted = t !== titleOf(S.level - 1);
    S.money += g; hud(true);
    if (playing) { toast(`Level ${S.level}`, promoted ? `New title: ${t}! +$${fmt(g)}` : `+$${fmt(g)} and better prices`); sfx.build(); burst(hero.x, 2.2, hero.z, party, promoted ? 40 : 20, 1.4); }
  }
}
let toastT = 0;
function toast(big, small) {
  const el = $('toast'); el.firstChild.textContent = big; el.lastChild.textContent = small; el.hidden = true; void el.offsetWidth; el.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2600);
}
let levelKey = '';
function drawLevel() {
  const a = LEVELS.xpFor(S.level), b = LEVELS.xpFor(S.level + 1), f = S.level >= LEVELS.max ? 100 : Math.floor((S.xp - a) / (b - a) * 100), key = S.level + ':' + f;
  if (key === levelKey) return; levelKey = key;
  $('lvN').textContent = S.level; $('lvT').textContent = titleOf(S.level); $('lvBar').style.width = f + '%';
}
function showLevel() {
  const n = S.level, bonus = Math.round((n - 1) * LEVELS.priceStep * 100), next = LEVELS.titles.find(([l]) => l > n);
  const box = document.createElement('div'); box.className = 'facts';
  const line = t => { const p = document.createElement('p'); p.textContent = t; box.append(p); };
  line(bonus ? `Your goods sell for ${bonus}% more.` : `Every level makes your goods sell for ${LEVELS.priceStep * 100}% more.`);
  if (n < LEVELS.max) line(`${fmt(LEVELS.xpFor(n + 1) - S.xp)} XP to level ${n + 1}, which pays $${fmt(LEVELS.gift(n + 1))}.`); else line('You have reached the top level.');
  if (next) line(`Next title: ${next[1]}, at level ${next[0]}.`);
  line('Harvest, sell, build and finish daily goals to earn XP.');
  if (S.geese) line(`Geese caught: ${S.geese}. Same goose every time.`);
  card(`Level ${n} ${titleOf(n)}`, box, [['Back to the farm', () => closeCard(), true]]);
}
function track(k, t, n = 1) {
  if (stage) { for (const g of stage.goals) if (g.k === k && (!g.t || g.t === t)) g.have = Math.min(g.n, g.have + n); return; }
  if (k !== 'earn') addXp(LEVELS.xp[k]);
  for (const g of S.day.goals) if (g.k === k && g.t === t && g.have < g.n) { g.have = Math.min(g.n, g.have + n); if (g.have >= g.n) { goalDot(); if (playing) { float('Daily goal done!', hero); sfx.build(); } } }
}
const goalDot = () => $('goals').classList.toggle('dot', !!S.day.date && (!S.day.gift || S.day.goals.some(g => g.have >= g.n && !g.got)));
function showGoals() {
  rollDay();
  const box = document.createElement('div'); box.className = 'goals';
  const row = (pic, text, have, n, pay, state, claim) => {
    const r = document.createElement('div'), im = canvas(96, 96, c => c.drawImage(pics[pic], 0, 0, 96, 96)), mid = document.createElement('div'), s = document.createElement('span'), b = document.createElement('button');
    s.textContent = text; mid.append(s);
    if (n) { const u = document.createElement('u'), i = document.createElement('i'), sm = document.createElement('small'); i.style.width = have / n * 100 + '%'; u.append(i); sm.textContent = `${fmt(have)} / ${fmt(n)}`; mid.append(u, sm); }
    b.textContent = state === 'got' ? 'Done' : `$${fmt(pay)}`; b.disabled = state !== 'ready'; if (state === 'ready') b.className = 'main';
    b.onclick = () => { claim(); S.money += pay; hud(true); sfx.build(); goalDot(); save(); showGoals(); };
    r.append(im, mid, b); box.append(r);
  };
  const D = S.day; row('cash', D.streak > 1 ? `Today's gift, day ${D.streak} in a row` : "Today's gift", 0, 0, giftFor(D.streak, D.lv), D.gift ? 'got' : 'ready', () => { D.gift = true; });
  for (const g of D.goals) row(g.k === 'earn' ? 'cash' : g.t, g.k === 'earn' ? 'Earn cash' : `${g.k === 'cut' ? 'Harvest' : 'Sell'} ${GOODS[g.t].name}`, g.have, g.n, g.pay, g.got ? 'got' : g.have >= g.n ? 'ready' : 'wait', () => { g.got = true; addXp(LEVELS.xp.goal); });
  card("Today's goals", box, [['Back to the farm', () => closeCard(), true]]);
}

const bills = () => Math.min(90, Math.ceil(S.till / 2));

// ================= input =================
const input = { x: 0, y: 0, id: null, ox: 0, oy: 0 }, keys = {};
let playing = false, paused = false;
$('view').addEventListener('pointerdown', e => {
  unlock(); if (!playing || input.id !== null) return;
  Object.assign(input, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 });
  try { $('view').setPointerCapture(e.pointerId); } catch { /* fine */ }
  $('stick').hidden = false; $('stick').style.left = e.clientX + 'px'; $('stick').style.top = e.clientY + 'px'; $('stick').firstChild.style.transform = '';
});
$('view').addEventListener('pointermove', e => {
  if (e.pointerId !== input.id) return;
  const dx = e.clientX - input.ox, dy = e.clientY - input.oy, d = Math.hypot(dx, dy), k = Math.min(1, 46 / (d || 1));
  $('stick').firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`;
  const p = d < 7 ? 0 : Math.min(1, d / 40); input.x = dx / (d || 1) * p; input.y = dy / (d || 1) * p;
});
const letGo = e => { if (e && e.pointerId !== input.id) return; input.id = null; input.x = input.y = 0; $('stick').hidden = true; };
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) $('view').addEventListener(n, letGo);
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); if (e.key === 'Escape' && playing) $('card').hidden ? settings() : closeCard?.(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; letGo(); });
addEventListener('contextmenu', e => e.preventDefault());
function wish() {
  let x = input.x + ((keys.d || keys.arrowright) ? 1 : 0) - ((keys.a || keys.arrowleft) ? 1 : 0), y = input.y + ((keys.s || keys.arrowdown) ? 1 : 0) - ((keys.w || keys.arrowup) ? 1 : 0);
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  const c = Math.cos(YAW), s = Math.sin(YAW);
  return bot || { x: x * c + y * s, z: -x * s + y * c };
}
let bot = null; // set by the test script to play the game by itself

// ================= player =================
let actT = 0, payT = 0;
function heroStep(dt) {
  if (hero.air) return airStep(dt);
  let w = wish();
  if (hero.slip > 0) { // sliding on a banana peel: no steering
    hero.slip -= dt; w = hero.slip > 0.45 ? { x: hero.slideX, z: hero.slideZ } : { x: 0, z: 0 };
    if (hero.slip <= 0) { say(hero, oneOf(JOKES.slip)); const v = nice(4 * tier() ** 1.7); S.money += v; track('earn', '', v); hud(true); sfx.coin(); float('+' + v, hero); }
  }
  const sp = upVal('boots'), ease = 1 - Math.exp(-dt * (onIce(hero) ? 1.7 : 14)), want = Math.hypot(w.x, w.z);
  hero.vx += (w.x * sp - hero.vx) * ease; hero.vz += (w.z * sp - hero.vz) * ease;
  const nx = hero.x + hero.vx * dt, nz = hero.z + hero.vz * dt;
  const trapped = !walkable(hero.x, hero.z); // a building just went up on this spot
  if (trapped || walkable(nx, hero.z)) hero.x = nx; else hero.vx = 0;
  if (trapped || walkable(hero.x, nz)) hero.z = nz; else hero.vz = 0;
  if (want > 0.05) hero.dir = turn(hero.dir, Math.atan2(w.x, w.z), dt * 13);
  hero.still = want > 0.05 ? 0 : hero.still + dt;
  hero.cutting = Math.max(0, hero.cutting - dt);
  hero.lean.x += (-hero.vx - hero.lean.x) * (1 - Math.exp(-dt * 5)); hero.lean.z += (-hero.vz - hero.lean.z) * (1 - Math.exp(-dt * 5));
  model.animate(hero.p, dt, want > 0.05, Math.max(0.5, want) * sp / 5.2, hero.carry.length > 0, hero.cutting);

  const cap = upVal('pack'), f = fields[zoneOf(hero)];
  hero.columns = cap > 44;
  if (f && hero.carry.length + hero.coming < cap) {
    const R = upVal('blade'), cx = hero.x + Math.sin(hero.dir) * 0.45, cz = hero.z + Math.cos(hero.dir) * 0.45;
    for (const p of f.plants) {
      if (p.g < 1 || Math.abs(p.x - cx) > R || Math.abs(p.z - cz) > R || Math.hypot(p.x - cx, p.z - cz) > R) continue;
      reap(f, p, true); gather(hero, f.type, { x: p.x, y: 0.6, z: p.z }); hero.cutting = 0.22; sfx.cut();
      if (hero.carry.length + hero.coming >= cap) break;
    }
  }
  actT -= dt; payT -= dt;
  if (actT <= 0) {
    const fast = Math.max(0.018, 0.05 - hero.carry.length * 0.0006);
    const zone = zoneOf(hero), atDock = zone === 'harbour' && hero.z > 4 && Math.abs(hero.x - DOCK_X) < 5;
    if ((atDock || zone === 'yard' && hero.z > 4 && hero.x < 5.9) && hero.carry.some(t => isPort(t) === atDock)) {
      const i = hero.carry.findLastIndex(t => isPort(t) === atDock && !isWild(t) && S.stock[t] < STOCK_CAP);
      if (i >= 0) { const [t] = hero.carry.splice(i, 1); toCounter(hero, t); actT = fast; }
      else if (hero.still > 0.25) { // no room left: extras go at half price, so nobody waits around
        const j = hero.carry.findLastIndex(t => isPort(t) === atDock), [t] = hero.carry.splice(j, 1), v = Math.ceil(priceOf(t) / 2);
        S.money += v; S.sold++; track('sell', t); track('earn', '', v); actT = 0.045; nag('Extras sell at half price');
        fly(t, backOf(hero)(), () => ({ x: hero.x, y: 1, z: 7 }), 0.3, () => { hud(true); sfx.coin(); });
      }
    }
    if (S.lv.bakery) {
      if (over(hero, SPOTS.bake)) { const i = hero.carry.findLastIndex(t => BAKES[t] && S[BAKES[t]] < BAKE_CAP); if (i >= 0) { const [t] = hero.carry.splice(i, 1); toBake(t, backOf(hero)()); actT = fast; } }
      for (const t of ['bread', 'cake']) if (over(hero, SPOTS[t]) && S[t] > 0 && hero.carry.length + hero.coming < cap) { S[t]--; gather(hero, t, { x: SPOTS[t].x, y: 0.5, z: SPOTS[t].z }); actT = 0.05; }
    }
    for (const e of eaters) if (S.lv[e.k] && e.nap <= 0 && hero.carry.length && over(hero, e, 2.2)) { feed(e); actT = fast; }
    for (const t in WORKS) {
      const k = WORKS[t]; if (!S.lv[k.need]) continue;
      if (over(hero, SPOTS[k.in])) { const i = hero.carry.lastIndexOf(k.src); if (i >= 0 && S[k.in] < k.cap) { hero.carry.splice(i, 1); toWork(hero, k); actT = fast; } }
      if (over(hero, SPOTS[k.out]) && S[k.out] > 0 && hero.carry.length + hero.coming < cap) { S[k.out]--; gather(hero, t, { x: SPOTS[k.out].x, y: 0.5, z: SPOTS[k.out].z }); actT = 0.05; }
    }
    if (S.till > 0 && over(hero, SPOTS.till, 1.2)) {
      const v = Math.min(S.till, Math.max(2, Math.ceil(S.till / 12))); S.till -= v; actT = 0.035;
      fly('cash', { x: SPOTS.till.x, y: 0.3 + bills() * 0.02, z: SPOTS.till.z }, () => ({ x: hero.x, y: 1.2, z: hero.z }), 0.25, () => { S.money += v; hud(true); sfx.coin(); });
    }
  }
  // Standing still on a pad pays for it.
  if (hero.still > 0.12 && payT <= 0 && S.money >= 1) for (const id in pads) {
    const p = pads[id]; if (!padOpen(id) || !over(hero, p)) continue;
    const v = Math.min(Math.floor(S.money), padLeft(id), Math.max(1, Math.ceil(padCost(id) / 32)));
    S.money -= v; S.paid[id] += v; payT = 0.04; hud(); sfx.pay();
    fly('cash', { x: hero.x, y: 1.2, z: hero.z }, () => ({ x: p.x, y: 0.05, z: p.z }), 0.22, () => {}, 0.8);
    if (padLeft(id) <= 0) { S.lv[id]++; S.paid[id] = 0; built(id); }
    break;
  }
  const atBench = S.lv.shed > 0 && over(hero, SPOTS.bench, 1.15);
  if (atBench !== !$('shop').hidden) { $('shop').hidden = !atBench; $('basket').classList.toggle('off', atBench); drawShop(); }
}
const party = ['#ff6b5e', '#ffd34a', '#43c59e', '#5cb8f0', '#fff'];
function built(id) {
  refresh(id); sfx.build();
  if (stage) { for (const g of stage.goals) if (g.k === 'build' && g.t === id) g.have = S.lv[id]; } else { addXp(LEVELS.xp.build); save(); }
  const at = { bakery: [-7.4, 4.6], harbour: [-27.4, 0], vines: [-47.3, 0], press: [-44, -5], light: [-51.5, -12], coop: [18.4, -7.5], cows: [10.3, -12], shed: [6, -5], mill: [-6, -4.9], valley: [27.4, 0], snow: [0, -26.8], corn: [9.2, 0], pumpkin: [-9.2, 0], cashier: [6.3, 5.6], fair: [hero.x, hero.z] }[id] || [PADS[id].x, PADS[id].z];
  burst(at[0], 1.6, at[1], party, 34, 1.7);
  if ((id === 'coop' || id === 'cows') && S.lv[id] === 1) look = { x: 18, z: -13, t: 3 };
  if (id === 'valley') { look = { x: 38, z: -5, t: 4.5 }; say(eaters[0].head, 'FEE FI FO YUM!'); }
  if (id === 'snow') { look = { x: -3, z: -43, t: 4.5 }; say(eaters[1].head, 'Yes, I am real.'); }
  if (id === 'harbour') look = { x: -37, z: 1, t: 4.5 };
  if (id === 'light') { look = { x: -48, z: -8, t: 4.5 }; setTimeout(() => card('The lighthouse is lit!', 'Your farms run from the wheat fields to the sea. Boats now pay double, and there are new goals every day.', [['Keep farming', () => closeCard(), true]]), 4200); }
  if (id === 'fair') { S.fairSeen = true; look = { x: -15, z: -13, t: 4 }; setTimeout(() => card('The fair is open!', `You brought Blue Street Farm back to life. Customers now pay ${FAIR_BONUS === 2 ? 'double' : FAIR_BONUS + '×'}, and there is a new place to save up for: the harbour farm.`, [['Keep farming', () => closeCard(), true]]), 3600); }
}
let look = null;

// ================= what to do next =================
function nextPad() { let b = null; for (const id in PADS) if (padOpen(id) && (!b || padLeft(id) < padLeft(b))) b = id; return b; }
function goal() {
  const cap = upVal('pack'), n = hero.carry.length, next = nextPad(), here = zoneOf(hero), port = PORT.includes(here);
  if (goose.mode === 'flee' && !stage) return { x: goose.x, z: goose.z, text: 'Catch that goose!' };
  const canSell = p => hero.carry.some(t => isPort(t) === p && !isWild(t) && S.stock[t] < STOCK_CAP);
  const wild = !stage && wildGoal(cap, n, here); if (wild) return wild;
  if (n >= cap || goal.selling && n) {
    if (!goal.selling) {
      for (const t in WORKS) { const w = WORKS[t]; if (S.lv[w.need] && !!w.port === port && hero.carry.filter(t => t === w.src).length > 5 && S[w.in] < w.low) return { x: SPOTS[w.in].x, z: SPOTS[w.in].z, text: w.feed }; }
      if (S.lv.bakery && !S.lv.baker && !port && hero.carry.some(t => BAKES[t] && S[BAKES[t]] < 5)) return { x: SPOTS.bake.x, z: SPOTS.bake.z, text: 'Stock the bakery' };
    }
    const side = canSell(port) ? port : canSell(!port) && n > cap / 2 ? !port : null;
    if (side !== null) { goal.selling = true; return side ? { x: clamp(hero.x, -41.5, -35.5), z: 4.9, text: 'Load up the dock' } : { x: clamp(hero.x, -4.5, 5), z: 4.9, text: 'Sell at the counter' }; }
  }
  goal.selling = false;
  const local = hero.carry.some(t => isPort(t) === port); // something in the basket belongs to this farm
  goal.extra = n >= cap || goal.extra && local;
  if (goal.extra) return (local ? port : !port) ? { x: clamp(hero.x, -41.5, -35.5), z: 4.9, text: 'Sell your extras' } : { x: clamp(hero.x, -4.5, 5), z: 4.9, text: 'Sell your extras' };
  if (S.till >= 8 && !port && (S.till > 40 || !next || S.money + S.till >= padLeft(next) || S.till >= 16)) return { ...SPOTS.till, text: 'Collect your cash' };
  if (next && S.money >= padLeft(next)) return { x: PADS[next].x, z: PADS[next].z, text: PADS[next].text };
  const pickups = Object.values(WORKS).filter(w => S.lv[w.need] && !!w.port === port).map(w => [w.out, w.ready, w.take]);
  if (S.lv.bakery && !S.lv.baker && !port) pickups.push(['cake', 6, 'Collect the cakes'], ['bread', 8, 'Collect the bread']);
  for (const [k, ready, text] of pickups) if (S[k] >= (goal.taking === k ? 1 : ready) && n < cap - (goal.taking === k ? 0 : 5)) { goal.taking = k; return { x: SPOTS[k].x, z: SPOTS[k].z, text }; }
  goal.taking = null;
  // Once the harbour is open the farmhands look after the old farm, so point to the sea.
  let best = null, bd = 1e9; const crops = stage?.crops || (S.lv.harbour ? ['berry', 'grape'] : ['wheat', 'corn', 'pumpkin', ...eaters.filter(e => S.lv[e.k] && e.nap <= 0).map(e => e.crop)]), inField = crops.includes(here) && S.stock[here] < STOCK_CAP - 5;
  for (const t of crops) if (unlocked(t) && (here === t || !inField)) for (const p of fields[t].plants) if (p.g >= 1) {
    const d = here === t ? dist(p, hero) : dist(p, GATES[t].out) + (S.stock[t] / GOODS[t].price) * 1.5 - GOODS[t].price * (S.stock[t] < 40 ? 1 : 0) - (isWild(t) ? 20 : 0); if (d < bd) { bd = d; best = { x: p.x, z: p.z, text: `Harvest ${GOODS[t].name}` }; }
  }
  return best || { x: hero.x, z: hero.z, text: 'Wait for the crops to grow' };
}
const arrowShape = new THREE.Shape([[0, 0.62], [0.52, 0.02], [0.2, 0.02], [0.2, -0.5], [-0.2, -0.5], [-0.2, 0.02], [-0.52, 0.02]].map(p => new THREE.Vector2(...p)));
const arrow = new THREE.Group();
for (const [s, c, y] of [[1.35, '#4a2540', 0], [1, '#fffbe8', 0.01]]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(arrowShape).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: c, depthWrite: false, transparent: true, opacity: s > 1 ? 0.5 : 1 })); m.scale.setScalar(s); m.position.y = y; m.renderOrder = 2 + (s === 1); arrow.add(m); }
scene.add(arrow);
let task = { text: '' }, taskT = 0, dayT = 0;

// ================= the simulation =================
let millT = 0, pressT = 0, clock = 0;
function step(dt) {
  clock += dt; if (stage) stageStep(dt);
  for (const k in fields) updateField(fields[k], dt);
  heroStep(dt); bakeStep(dt); boatStep(dt); dogStep(dt); gooseStep(dt); peelStep(dt); megaStep(dt); ufoStep(dt); eaterStep(dt); penguinStep(dt); chatStep(dt); helpers.forEach(h => helperStep(h, dt)); herd.forEach(a => animalStep(a, dt));
  for (const l of lanes) if (laneOpen(l)) { l.wait -= dt; if (l.wait <= 0 && l.q.length < 3) { newCustomer(l); l.wait = rand(0.7, 1.8); } }
  for (const c of people) if (c.live) customerStep(c, dt);
  if (S.lv.mill && S.hopper - landing.hopper >= 2 && S.bags < 40) { millT += dt; if (millT > MILL_TIME) { millT = 0; S.hopper -= 2; S.bags++; } }
  if (S.lv.press && S.vat - landing.vat >= 2 && S.juiceOut < 40) { pressT += dt; if (pressT > MILL_TIME) { pressT = 0; S.vat -= 2; S.juiceOut++; } }
  for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t += dt / f.dur; if (f.t >= 1) { flying.splice(i, 1); f.done(); } }
  for (let i = chaff.length - 1; i >= 0; i--) { const b = chaff[i]; b.t += dt; b.vy -= 11 * dt; b.x += b.vx * dt; b.y = Math.max(0.04, b.y + b.vy * dt); b.z += b.vz * dt; if (b.t > 0.95) chaff.splice(i, 1); }
}

// ================= drawing =================
const focus = new THREE.Vector3(0, 0, 0);
let camDist = 30, W = 1, H = 1;
function resize() {
  W = innerWidth; H = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * quality); renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  camDist = clamp(5.4 / (Math.tan(camera.fov * Math.PI / 360) * camera.aspect), 29, 44);
}
let quality = 1;
addEventListener('resize', resize);
const place = (a, p) => { p.g.position.set(a.x, 0, a.z); p.g.rotation.y = a.dir; };
function draw(dt) {
  for (const k in pools) pools[k].n = 0;
  place(hero, hero.p); if (!hero.air) drawStack(hero); drawGoose(dt); drawUfo();
  if (!hero.air) { const g = hero.p.g, s = Math.max(0, hero.slip || 0), k = s > 0.45 ? Math.min(1, (1.25 - s) * 6) : s / 0.45; g.rotation.order = 'YXZ'; g.rotation.x = -1.45 * k; g.position.y = 0.28 * k; if (s > 0.45) g.rotation.y += (1.25 - s) * 14; }
  drawWilds(dt); drawParty(dt); if (dancing) groove(hero.p, hero, 0);
  helpers.forEach(h => { place(h, h.p); drawStack(h); });
  for (const c of people) if (c.live) { place(c, c.p); drawStack(c); }
  herd.forEach(a => drawAnimal(a, dt));
  if (dancing) { // everyone nearby joins in
    helpers.forEach((h, i) => { if (dist(h, hero) < 9) groove(h.p, h, i + 1); });
    people.forEach((c, i) => { if (c.live && dist(c, hero) < 9) groove(c.p, c, i + 2); });
    herd.forEach((a, i) => { if (a.mode !== 'ufo' && dist(a, hero) < 9) { a.m.position.y += Math.abs(Math.sin(clock * 6 + i)) * 0.4; a.m.rotation.z = Math.sin(clock * 6 + i) * 0.25; a.m.rotation.y = a.dir + Math.sin(clock * 3 + i) * 0.8; } });
  }
  for (const t of ['bread', 'cake', 'juice']) { const k = WORKS[t]?.out || t, s = SPOTS[k]; for (let i = 0; i < S[k]; i++) put(t, s.x + (i % 2 - 0.5) * 0.72, 0.15 + (i >> 2) * GOODS[t].h, s.z + ((i % 4 >> 1) - 0.5) * 0.6); }
  ship.m.position.set(ship.x, 0.1 + Math.sin(clock * 1.6) * 0.07, 10.9); ship.m.rotation.z = Math.sin(clock * 1.3) * 0.025;
  ship.b.visible = ship.mode === 'load' && ship.got < ship.want.n;
  if (ship.b.visible) { const k = ship.want.t + (ship.want.n - ship.got); if (ship.shown !== k) { ship.shown = k; ship.b.material.map = bubbleTex(ship.want.t, ship.want.n - ship.got); ship.b.material.needsUpdate = true; } }
  foam.position.z = 8.1 + Math.sin(clock * 0.9) * 0.18; light.beam.rotation.y = clock * 0.7;
  if (S.dog) { if (pup.moving) pup.hop += dt * 15; const dig = pup.mode === 'dig' && !pup.moving; pup.m.position.set(pup.x, pup.moving ? Math.abs(Math.sin(pup.hop)) * 0.13 : 0, pup.z); pup.m.rotation.set(dig ? 0.4 + Math.sin(pup.hop) * 0.1 : 0, pup.dir, pup.moving || dig ? 0 : Math.sin(clock * 9) * 0.03); }
  if (S.lv.baker) model.animate(baker, dt, false, 1, false, S.bakeFlour > 0 ? (clock % 1) + 0.01 : 0);
  for (const t of ['egg', 'milk']) {
    const w = WORKS[t], s = SPOTS[w.out], n = Math.min(16, Math.ceil((S[w.in] - landing[w.in]) / 2)), gap = GOODS[t].h;
    for (let i = 0; i < n; i++) put(w.src, w.at.x - 0.72 + (i % 8) * 0.2, 0.42 + (i >> 3) * 0.14, w.at.z, 0.2 + (i % 3) * 0.2, 0.7);
    for (let i = 0; i < S[w.out]; i++) put(t, s.x + (i % 3 - 1) * 0.64, 0.15 + gap * 0.25 + (i / 9 | 0) * gap, s.z + ((i % 9 / 3 | 0) - 1) * 0.55);
  }
  for (const t of TYPES) {
    const per = GOODS[t].h, n = Math.min(S.stock[t] - incoming[t], 24);
    for (let i = 0; i < n; i++) put(t, pileX(t) + (i % 2 - 0.5) * 0.66, (isPort(t) ? 0.88 : 1.04) + per / 2 + (i >> 1) * per * 0.9, 6.72, Math.PI / 2, 0.84);
  }
  for (let i = 0, n = bills(); i < n; i++) { const s = i % 9; put('cash', SPOTS.till.x + (s % 3 - 1) * 0.6, 0.06 + (i / 9 | 0) * 0.08, SPOTS.till.z + ((s / 3 | 0) - 1) * 0.38); }
  for (let i = 0; i < Math.min(S.bags, 40); i++) put('flour', SPOTS.bags.x + (i % 2 - 0.5) * 0.72, 0.14 + (i / 4 | 0) * 0.25, SPOTS.bags.z + ((i % 4 / 2 | 0) - 0.5) * 0.55);
  for (const f of flying) { const a = f.from, b = f.to(), t = f.t; put(f.type, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + Math.sin(t * Math.PI) * f.arc, a.z + (b.z - a.z) * t, f.r + t * 5, f.size); }
  for (const k in pools) { const p = pools[k]; p.m.count = p.n; p.m.instanceMatrix.needsUpdate = true; }
  chaff.forEach((b, i) => { bits.setMatrixAt(i, m4.compose(vp.set(b.x, b.y, b.z), quat.setFromEuler(eul.set(b.r + b.t * 8, b.r, b.t * 6)), vs.setScalar(b.s * Math.min(1, (0.95 - b.t) * 4)))); bits.setColorAt(i, colr.set(b.c)); });
  bits.count = chaff.length; bits.instanceMatrix.needsUpdate = true; if (bits.instanceColor) bits.instanceColor.needsUpdate = true;

  for (const id in pads) { const p = pads[id]; drawPad(p); if (p.pop < 1) p.pop = Math.min(1, p.pop + dt * 3); const s = p.d.m.visible && over(hero, p) ? 1.08 : 1; p.d.m.scale.setScalar(Math.max(0.01, spring(p.pop)) * s); }
  for (const [m, t] of pops) { const n = t + dt * 1.8; m.scale.setScalar(Math.max(0.01, spring(Math.min(1, n)))); n >= 1 ? pops.delete(m) : pops.set(m, n); }
  if (mill.sails) mill.sails.rotation.z -= dt * (S.hopper >= 2 ? 1.6 : 0.25);
  if (S.lv.fair) { fair.wheel.rotation.z = clock * 0.25; fair.cabs.forEach((c, i) => { const a = clock * 0.25 + i / 6 * Math.PI; c.position.set(Math.cos(a) * 3.1, 4.7 + Math.sin(a) * 3.1, 0); }); }
  cashier.g.rotation.y = 0.15 + Math.sin(clock * 1.5) * 0.12; model.animate(cashier, dt, false);

  taskT -= dt; if (taskT <= 0 && playing) { taskT = 0.15; if ((dayT -= 1) <= 0) { dayT = 60; rollDay(); } task = goal(); if ($('task').textContent !== task.text) $('task').textContent = task.text; }
  arrow.visible = playing && !!task.text && dist(hero, task) > 1.6;
  if (arrow.visible) { const n = route(hero, task), a = Math.atan2(n.x - hero.x, n.z - hero.z), r = 1.55 + Math.sin(clock * 6) * 0.12; arrow.rotation.y = turn(arrow.rotation.y, a, dt * 12); arrow.position.set(hero.x + Math.sin(arrow.rotation.y) * r, 0.05, hero.z + Math.cos(arrow.rotation.y) * r); }

  drawLevel();
  const n = hero.carry.length, cap = upVal('pack');
  $('basket').hidden = !playing || !n || !$('shop').hidden; $('basketN').textContent = n >= cap ? 'Basket full' : `${n} / ${cap}`;
  $('basketBar').style.width = Math.min(100, n / cap * 100) + '%'; $('basket').classList.toggle('full', n >= cap);

  // camera
  let tx = hero.x + hero.vx * 0.25, tz = hero.z + hero.vz * 0.25;
  if (!playing) { tx = 0.5 + Math.sin(clock * 0.2) * 1.5; tz = -3; }
  if (!$('shop').hidden) { const k = W < H ? 4.2 : 2; tx += k; tz += k; } // keep the farmer above the shop panel
  if (look) { tx = look.x; tz = look.z; look.t -= dt; if (look.t <= 0) look = null; }
  const e = 1 - Math.exp(-dt * (look ? 2.5 : 6)); focus.x += (tx - focus.x) * e; focus.z += (tz - focus.z) * e;
  if (hero.air) { focus.x = hero.x; focus.z = hero.z; }
  const back = Math.cos(PITCH) * camDist, tall = Math.min(2.2, stackH(hero.carry) * (hero.columns ? 0.12 : 0.24));
  camera.position.set(focus.x + Math.sin(YAW) * back, 1 + tall + Math.sin(PITCH) * camDist, focus.z + Math.cos(YAW) * back);
  if (shake > 0) camera.position.y += Math.sin(clock * 55) * shake * 0.35;
  camera.lookAt(focus.x, 1 + tall, focus.z);
  sun.target.position.set(Math.round(focus.x), 0, Math.round(focus.z)); sun.position.copy(sun.target.position).add(vp.set(-9, 26, 12));
  wind.time.value = clock; wind.who.value.set(hero.x, 0, hero.z);
  renderer.render(scene, camera); drawSaid(dt);
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t += dt; vp.set(f.x, 2.3 + f.t * 1.5, f.z).project(camera); f.el.style.transform = `translate(${(vp.x + 1) * W / 2}px,${(1 - vp.y) * H / 2}px) translate(-50%,-50%)`; f.el.style.opacity = Math.min(1, (1 - f.t) * 3); if (f.t >= 1) { f.el.remove(); floats.splice(i, 1); } }
}
const spring = t => t >= 1 ? 1 : 1 - Math.cos(t * Math.PI * 2.5) * (1 - t) ** 2;

// ================= interface =================
const floats = [];
function float(text, at) {
  const near = floats.find(f => f.sum !== undefined && f.t < 0.35 && text[0] === '+');
  if (near) { near.sum += +text; near.el.textContent = '+' + near.sum; return; }
  if (floats.length > 8) return;
  const el = document.createElement('b'); el.textContent = text; $('floats').append(el);
  floats.push({ el, x: at.x, z: at.z, t: 0, sum: text[0] === '+' ? +text : undefined });
}
let nagAt = -9; function nag(t) { if (clock - nagAt > 2) { nagAt = clock; float(t, hero); } }
let bumpT = 0;
function hud(bump) {
  $('cash').textContent = fmt(S.money);
  if (bump && !bumpT) { $('money').classList.add('bump'); bumpT = setTimeout(() => { $('money').classList.remove('bump'); bumpT = 0; }, 200); }
  if (!$('shop').hidden) drawShop();
}
let tab = 'tools';
function tile(id, pic, name, small, price, off, click) {
  const b = document.createElement('button'), im = canvas(160, 160, x => x.drawImage(pics[pic], 0, 0)), n = document.createElement('span'), s = document.createElement('small'), c = document.createElement('b');
  b.className = 'up'; b.id = id; b.disabled = off; n.textContent = name; s.textContent = small; c.textContent = price; b.append(im, n); if (small) b.append(s); b.append(c);
  b.addEventListener('click', () => { click(); shopKey = ''; hud(); drawShop(); save(); }); return b;
}
const treat = () => { sfx.build(); burst(hero.x, 2, hero.z, party, 18, 1.2); };
let shopKey = '';
function drawShop() {
  // Rebuild only when something changed, so a press is never lost halfway.
  const key = [tab, JSON.stringify(S.up), S.outfit, JSON.stringify(S.owned), S.dog, ...Object.keys(UPGRADES).map(k => S.money >= upCost(k)), ...OUTFITS.map(o => S.money >= o.cost), S.money >= DOG.cost].join();
  if (key === shopKey) return; shopKey = key;
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  if (tab === 'tools') $('ups').replaceChildren(...Object.keys(UPGRADES).map(k => {
    const u = UPGRADES[k], full = S.up[k] >= u.max, cost = upCost(k);
    return tile('up-' + k, k, u.name, u.show(u.value(S.up[k] + (full ? 0 : 1))), full ? 'Maxed' : fmt(cost), full || S.money < cost, () => { S.money -= cost; S.up[k]++; treat(); });
  }));
  else if (tab === 'clothes') $('ups').replaceChildren(...OUTFITS.map(o => {
    const own = S.owned[o.id], on = S.outfit === o.id;
    return tile('fit-' + o.id, 'fit-' + o.id, o.name, '', on ? 'Wearing' : own ? 'Wear' : fmt(o.cost), on || !own && S.money < o.cost, () => { if (!own) { S.money -= o.cost; S.owned[o.id] = true; } dress(o.id); treat(); });
  }));
  else $('ups').replaceChildren(tile('buy-dog', 'dog', 'Farm dog', 'Follows you, fetches cash and digs up more', S.dog ? 'Yours' : fmt(DOG.cost), S.dog || S.money < DOG.cost, () => { S.money -= DOG.cost; S.dog = true; pup.x = hero.x + 1; pup.z = hero.z; pup.t = 8; treat(); sfx.bark(); }));
  $('ups').className = tab;
}
function setTab(t) { tab = t; drawShop(); }
for (const b of $('tabs').children) b.onclick = () => { sfx.tap(); setTab(b.dataset.tab); };
let closeCard = () => {};
function card(title, text, buttons) {
  letGo(); $('cardT').textContent = title; $('cardP').replaceChildren(text); $('cardB').replaceChildren(...buttons.map(([t, fn, main]) => { const b = document.createElement('button'); b.textContent = t; if (main) b.className = 'main'; b.onclick = () => { sfx.tap(); fn(b); }; return b; }));
  paused = true; $('card').hidden = false; $('cardB').firstChild.focus({ preventScroll: true });
  closeCard = () => { $('card').hidden = true; paused = false; };
}
function settings() {
  if (stage) return stageMenu();
  let sure = false;
  card('Paused', 'Your farm saves by itself on this device.', [
    ['Keep farming', () => closeCard(), true],
    ['Stages', () => showStages()],
    ['Dance party!', () => { closeCard(); hero.still = 8; }],
    ...(SOUND ? [[`Sound: ${sound.on ? 'on' : 'off'}`, b => { setSound(!sound.on); S.sound = sound.on; b.textContent = `Sound: ${sound.on ? 'on' : 'off'}`; save(); }]] : []),
    ['Start a new farm', b => { if (!sure) { sure = true; b.textContent = 'Erase this farm and start over?'; return; } wiping = true; try { localStorage.removeItem(KEY); } catch { /* nothing to erase */ } location.reload(); }],
  ]);
}
$('level').onclick = () => { unlock(); sfx.tap(); showLevel(); };
$('map').onclick = () => { unlock(); sfx.tap(); showMap(); };
$('goals').onclick = () => { unlock(); sfx.tap(); showGoals(); };
$('gear').onclick = () => { unlock(); sfx.tap(); settings(); };
// ================= stages =================
const STARS_KEY = 'wheat-street-stages';
let stars = [];
try { stars = JSON.parse(localStorage.getItem(STARS_KEY)) || []; } catch { /* storage unavailable */ }
const clockText = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const starsFor = (st, t) => t <= st.time[0] ? 3 : t <= st.time[1] ? 2 : 1;
const goalText = g => g.k === 'earn' ? `Earn $${fmt(g.n)}` : g.k === 'build' ? PADS[g.t].text : `${g.k === 'cut' ? 'Harvest' : 'Sell'} ${g.n} ${GOODS[g.t].name}`;
const goalPic = (g, px) => canvas(px, px, c => c.drawImage(pics[g.k === 'earn' ? 'cash' : g.t], 0, 0, px, px));
function starRow(n, cls = '') {
  const e = document.createElement('span'); e.className = 'stars ' + cls; e.setAttribute('role', 'img'); e.setAttribute('aria-label', `${n} of 3 stars`);
  e.innerHTML = [1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.300l-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9z"/></svg>`).join(''); return e;
}
const para = (text, cls = '') => { const e = document.createElement('p'); e.textContent = text; e.className = cls; return e; };
const block = (...kids) => { const e = document.createElement('div'); e.className = 'facts'; e.append(...kids); return e; };

// Clears everything that moves, then rebuilds the scene for whichever farm S is now.
function resetWorld() {
  for (const h of helpers.splice(0)) scene.remove(h.p.g);
  for (const a of herd.splice(0)) scene.remove(a.m);
  for (const c of people) if (c.live) { c.live = false; c.p.g.visible = false; spare.push(c); }
  for (const l of lanes) { l.q = []; l.wait = rand(0, 1); }
  flying = []; chaff = [];
  for (const o of [incoming, landing, landed]) for (const k in o) o[k] = 0;
  for (const k in fields) { fields[k].all = true; for (const p of fields[k].plants) { p.g = 1; p.by = null; } }
  for (const k in pads) pads[k].drawn = null;
  Object.assign(hero, { x: 0, z: 1, vx: 0, vz: 0, dir: 0, carry: [], coming: 0, cutting: 0, still: 0 });
  Object.assign(ship, { x: -70, mode: 'in', want: null, got: 0, wait: 0, paid: 0 });
  Object.assign(goose, { mode: 'away', t: rand(...GOOSE.every), carry: [] }); goose.m.visible = false;
  Object.assign(ufo, { mode: 'away', t: rand(...UFO.every), cow: null }); ufo.g.visible = false;
  for (const s of said.splice(0)) s.el.remove();
  Object.assign(peel, { on: false, t: rand(...PEEL.every) }); peel.m.visible = false; hero.air = null; for (const e of eaters) { e.nap = 0; e.left = 0; e.due = 0; } goal.feed = null; Object.assign(mega, { a: null, t: rand(...MEGA.every) }); hero.slip = shake = 0;
  Object.assign(pup, { x: 1, z: 2, mode: 'follow', t: 6, bag: 0 });
  goal.selling = goal.extra = false; goal.taking = null; look = null; pops.clear(); shopKey = ''; tab = 'tools'; millT = pressT = bakeT = fetchT = 0;
  $('tabs').hidden = !!stage; $('shop').hidden = true; $('level').hidden = !!stage; $('quest').hidden = !stage; $('toast').hidden = true;
  refresh(); goalDot(); hud();
}
let parked = null;
function startStage(i) {
  if (!home) { // put the player's own farm away safely: land everything in the air first
    for (const f of flying.splice(0)) f.done();
    S.money += pup.bag; pup.bag = 0; hero.carry.push(...goose.carry.splice(0));
    parked = { x: hero.x, z: hero.z, dir: hero.dir, carry: hero.carry }; save(); home = S;
  }
  const c = STAGES[i], f = fresh();
  S = { ...f, money: c.money || 0, sold: 100, lv: { ...f.lv, ...c.lv }, up: { ...f.up, ...c.up }, outfit: home.outfit, owned: home.owned, sound: home.sound };
  stage = { ...c, i, t: 0, done: 0, shown: false, drawn: '', goals: c.goals.map(([k, t, n]) => ({ k, t, n, have: 0 })) };
  resetWorld(); if (c.at) { hero.x = c.at[0]; hero.z = c.at[1]; } focus.set(hero.x, 0, hero.z);
  $('questG').replaceChildren(...stage.goals.map(g => { const d = document.createElement('div'); d.append(goalPic(g, 64), document.createElement('b')); return d; }));
  closeCard(); playing = true; $('title').hidden = true; $('hud').hidden = false; drawQuest();
  toast(`Stage ${i + 1}`, stage.goals.map(goalText).join(' and '));
}
function leaveStage() {
  if (home) { S = home; home = stage = null; resetWorld(); Object.assign(hero, parked); focus.set(hero.x, 0, hero.z); save(); }
  closeCard(); if (!entered) $('play').onclick();
}
function drawQuest() {
  const n = starsFor(stage, stage.t), key = [clockText(stage.t), n, ...stage.goals.map(g => g.have)].join();
  if (key === stage.drawn) return; stage.drawn = key;
  $('questT').textContent = clockText(stage.t); $('questS').replaceChildren(starRow(n));
  stage.goals.forEach((g, i) => { const d = $('questG').children[i]; d.lastChild.textContent = g.k === 'build' ? (g.have ? 'Built' : 'Build it') : `${{ cut: 'Cut', sell: 'Sell', earn: 'Earn' }[g.k]} ${fmt(g.have)} / ${fmt(g.n)}`; d.className = g.have >= g.n ? 'ok' : ''; });
}
function stageStep(dt) {
  if (stage.done) { stage.done += dt; if (stage.done > 1.4 && !stage.shown) { stage.shown = true; stageWon(); } return; }
  stage.t += dt; drawQuest();
  if (stage.goals.every(g => g.have >= g.n)) { stage.done = 0.01; drawQuest(); toast('Stage clear!', ''); sfx.build(); burst(hero.x, 2.2, hero.z, party, 50, 1.6); }
}
function stageWon() {
  const { i, t } = stage, n = starsFor(stage, t), more = Math.max(0, n - (stars[i] || 0)), last = i === STAGES.length - 1, kids = [starRow(n, 'huge'), para(`Your time: ${clockText(t)}`)];
  if (n < 3) kids.push(para(`Finish in ${clockText(stage.time[2 - n])} for ${n + 1} stars.`));
  if (more) { // new stars pay out on the player's own farm
    stars[i] = n; try { localStorage.setItem(STARS_KEY, JSON.stringify(stars)); } catch { /* play on without saving */ }
    const mine = S; S = home; const pay = more * nice(15 * tier() ** 1.7); S.money += pay; const lv = S.level; addXp(more * LEVELS.xp.star); const up = S.level > lv; S = mine; $('toast').hidden = true; hud(); save();
    kids.push(para(`Your farm gets $${fmt(pay)}${up ? ' and a new level' : ''}.`));
  }
  if (last) kids.push(para(stars.filter(s => s === 3).length === STAGES.length ? 'You have every star. Amazing!' : 'That was the last stage. Can you get every star?'));
  card(`Stage ${i + 1} clear!`, block(...kids), [
    last ? ['All stages', () => showStages(), true] : ['Next stage', () => showStage(i + 1), true],
    ['Play again', () => startStage(i)], ['Back to my farm', () => leaveStage()],
  ]);
}
function showStage(i) {
  const c = STAGES[i], list = document.createElement('div'); list.className = 'goals';
  for (const [k, t, n] of c.goals) { const g = { k, t, n }, d = document.createElement('div'), m = document.createElement('div'); m.textContent = goalText(g); d.append(goalPic(g, 96), m); list.append(d); }
  card(`${i + 1}. ${c.name}`, block(list, para(`Finish in ${clockText(c.time[0])} for 3 stars, or ${clockText(c.time[1])} for 2.`, 'gap')), [['Start', () => startStage(i), true], ['All stages', () => showStages()]]);
}
function showStages() {
  const grid = document.createElement('div'); grid.id = 'stageGrid';
  STAGES.forEach((c, i) => {
    const b = document.createElement('button'), open = i === 0 || stars[i - 1] > 0, n = document.createElement('b'); n.textContent = i + 1;
    b.disabled = !open; b.setAttribute('aria-label', `Stage ${i + 1}, ${c.name}${open ? `, ${stars[i] || 0} stars` : ', locked'}`);
    if (open && !stars[i]) b.className = 'next';
    b.append(n, starRow(stars[i] || 0)); b.onclick = () => { sfx.tap(); showStage(i); }; grid.append(b);
  });
  card('Stages', grid, [stage ? ['Back to my farm', () => leaveStage(), true] : ['Close', () => closeCard(), true]]);
}
function stageMenu() {
  card('Paused', `Stage ${stage.i + 1}: ${stage.name}`, [
    ['Keep going', () => closeCard(), true],
    ['Start again', () => startStage(stage.i)],
    ['All stages', () => showStages()],
    ...(SOUND ? [[`Sound: ${sound.on ? 'on' : 'off'}`, b => { setSound(!sound.on); S.sound = home.sound = sound.on; b.textContent = `Sound: ${sound.on ? 'on' : 'off'}`; save(); }]] : []),
    ['Back to my farm', () => leaveStage()],
  ]);
}
{ const c = pics.cash; $('cashIcon').append(c); }
$('stages').onclick = () => { unlock(); sfx.tap(); showStages(); };
$('play').onclick = () => {
  unlock(); sfx.build(); playing = entered = true; $('title').hidden = true; $('hud').hidden = $('level').hidden = false; hud();
  const away = saved?.at ? Math.min((Date.now() - saved.at) / 1000, OFFLINE_MAX_HOURS * 3600) : 0, earned = Math.floor(away * S.lv.helper * OFFLINE_PER_HELPER);
  rollDay(); goalDot();
  if (away > 120 && earned > 0) card('Welcome back', `Your farmhands earned you $${fmt(earned)} while you were away.`, [['Collect', () => { S.money += earned; hud(true); save(); closeCard(); }, true]]);
};
if (saved) { $('play').textContent = 'Continue'; $('blurb').textContent = oneOf(['Your farm is waiting.', ...JOKES.title.slice(1)]); }

// ================= run =================
refresh();
let last = performance.now(), saveT = 0, slow = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000, dt = Math.min(raw, 0.05); last = now;
  if (manual) return;
  if (!paused) step(dt);
  draw(dt); if (playing && !paused) music(dancing);
  if ((saveT += dt) > 4) { saveT = 0; if (playing) save(); }
  if (++frames < 400 && raw < 0.3) { slow += raw > 0.027 ? 1 : -0.5; if (slow > 60 && quality > 0.6) { quality -= 0.2; slow = 0; resize(); } if (slow < 0) slow = 0; } else if (frames >= 400) { frames = 0; slow = 0; }
}
let manual = false;
document.addEventListener('visibilitychange', () => { hush(document.hidden); if (document.hidden) { letGo(); if (playing) save(); } });
addEventListener('pagehide', () => { if (playing) save(); });
resize();
Promise.all([document.fonts.load(`800 40px Grandstander`), document.fonts.load(`600 16px Grandstander`)]).catch(() => {}).finally(() => { for (const id in pads) pads[id].drawn = null; requestAnimationFrame(frame); });

if (import.meta.env.MODE === 'test') window.farm = { eaters, penguins, flyTo, showMap, look: v => { look = v; },  peel, mega, disco, get dancing() { return dancing; }, goose, ufo, say, said, JOKES, STAGES, startStage, leaveStage, showStages, get stage() { return stage; }, get stars() { return stars; }, addXp, showLevel, ship, pup, dress, showGoals, zoneOf, built, drawShop, setTab, herd, SPOTS, photo, itemMesh, model, get S() { return S; }, hero, helpers, lanes, people, step, draw, goal, route, dist, walkable, upCost, UPGRADES, renderer, resize, setBot: b => { bot = b; }, setManual: b => { manual = b; }, get paused() { return paused; }, close: () => closeCard(), refresh, hud };

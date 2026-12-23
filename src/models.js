import * as THREE from 'three';
import { kit, mat } from './kit.js';

const WOOD = '#a8683c', WOOD2 = '#8a5230', STRAW = '#f6c945', PLUM = '#7b3f6b', ROOF = '#f07a3c', CREAM = '#fff1d6';
const HP = Math.PI / 2;

// ---- crops (kept light: hundreds are drawn at once) ----
export function cropGeo(type) {
  const k = kit();
  if (type === 'wheat') {
    for (const [x, z, h, t] of [[0, 0, 1, 0], [0.24, 0.12, 0.8, -0.2], [-0.23, 0.1, 0.84, 0.2], [0.03, -0.25, 0.9, 0.04]]) {
      k.cyl(0.025, 0.035, h, '#d9a02c', x, h / 2, z, 0, 0, t, 4);
      const tx = x - Math.sin(t) * h * 0.5;
      k.ball(0.1, '#ffd34a', tx, h + 0.02, z, 1, 1.9, 1, 6);
      k.ball(0.075, '#ffe27a', tx, h + 0.22, z, 0.9, 1.6, 0.9, 5);
    }
    k.box(0.05, 0.4, 0.12, '#c9a530', 0.16, 0.2, -0.05, 0.3, 0.4, -0.7);
  } else if (type === 'corn') {
    k.cyl(0.05, 0.08, 1.7, '#4f9a3a', 0, 0.85, 0, 0, 0, 0, 6);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.3, y = 0.35 + i * 0.2;
      k.box(0.62, 0.03, 0.15, i % 2 ? '#6cbb45' : '#5aa93e', Math.cos(a) * 0.3, y + 0.1, -Math.sin(a) * 0.3, 0, a, 0.45);
    }
    k.ball(0.13, '#ffcf3d', 0.15, 0.95, 0.12, 1, 2, 1, 7);
    k.ball(0.12, '#ffcf3d', -0.14, 1.2, 0.08, 1, 1.9, 1, 7);
    k.cyl(0.0, 0.12, 0.35, '#e9c46a', 0, 1.83, 0, 0, 0, 0, 5);
  } else {
    pumpkin(k, 0.46, 0, 0.36, 0);
    k.box(0.5, 0.03, 0.36, '#5aa93e', 0.5, 0.12, 0.25, 0.2, 0.5, 0.2);
    k.box(0.46, 0.03, 0.34, '#6cbb45', -0.48, 0.1, -0.22, -0.2, 0.9, -0.2);
  }
  return k.geo();
}
function pumpkin(k, r, x, y, z) {
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    k.ball(r * 0.62, i % 2 ? '#ff8b2b' : '#f57a1c', x + Math.cos(a) * r * 0.42, y, z + Math.sin(a) * r * 0.42, 1, 1.2, 1, 7);
  }
  k.cyl(r * 0.09, r * 0.16, r * 0.6, '#4f7a2e', x, y + r * 0.85, z, 0.2, 0, 0.15, 5);
}

// ---- goods as carried in a stack ----
export function itemGeo(type) {
  const k = kit();
  if (type === 'wheat') {
    for (let i = 0; i < 5; i++) {
      const z = (i - 2) * 0.1;
      k.cyl(0.05, 0.05, 0.5, '#e0a72f', -0.12, (i % 2) * 0.05, z, 0, 0, HP, 5);
      k.ball(0.085, '#ffd34a', 0.26, (i % 2) * 0.05, z, 2, 1, 1, 6);
    }
    k.box(0.08, 0.17, 0.52, '#e8604c', 0, 0.02, 0);
  } else if (type === 'corn') {
    for (const z of [-0.15, 0.15]) {
      k.ball(0.12, '#ffd23f', 0.08, 0.02, z, 2.5, 1, 1, 8);
      k.ball(0.12, '#6cbb45', -0.2, 0, z, 1.6, 1.05, 1.15, 7);
    }
  } else if (type === 'flour') {
    k.soft(0.66, 0.24, 0.5, 0.09, '#fdf6e6', 0, 0, 0);
    k.box(0.2, 0.25, 0.3, '#5cb8c4', 0.05, 0.003, 0);
    k.soft(0.1, 0.15, 0.36, 0.04, '#eadcc0', 0.36, 0, 0);
  } else if (type === 'egg') {
    k.soft(0.62, 0.12, 0.5, 0.04, '#b98a5a', 0, -0.05, 0);
    for (let i = 0; i < 6; i++) k.ball(0.095, i % 2 ? '#fff6e6' : '#f3cfa6', (i % 3 - 1) * 0.19, 0.06, i < 3 ? -0.11 : 0.11, 1, 1.25, 1, 7);
  } else if (type === 'milk') {
    k.cyl(0.24, 0.24, 0.28, '#dfeaf2', 0, -0.06, 0).cyl(0.13, 0.24, 0.1, '#c6d6e2', 0, 0.13, 0).cyl(0.15, 0.15, 0.05, '#5cb8f0', 0, 0.2, 0);
    k.cyl(0.247, 0.247, 0.07, '#5cb8f0', 0, -0.06, 0);
  } else if (type === 'pumpkin') pumpkin(k, 0.36, 0, 0, 0);
  else if (type === 'cash') {
    k.box(0.56, 0.07, 0.32, '#43c59e', 0, 0, 0);
    k.box(0.14, 0.076, 0.33, '#fff1d6', 0, 0, 0);
  }
  return k.geo();
}

// ---- people ----
export function person({ shirt, pants, skin = '#f2bd93', hair = '#5b3426', hat = null, band = '#fff', tool = false, skirt = false }) {
  const g = new THREE.Group();
  const limb = (k, x, y) => { const m = k.mesh(); m.position.set(x, y, 0); g.add(m); return m; };
  const leg = () => kit().cyl(0.11, 0.1, 0.5, pants, 0, -0.25, 0).soft(0.2, 0.16, 0.32, 0.06, '#5a3a2e', 0, -0.52, 0.05);
  const legL = limb(leg(), -0.14, 0.6), legR = limb(leg(), 0.14, 0.6);
  const b = kit();
  if (skirt) b.cyl(0.2, 0.36, 0.42, pants, 0, 0.66, 0);
  else b.soft(0.52, 0.34, 0.36, 0.13, pants, 0, 0.68, 0);
  b.soft(0.52, 0.5, 0.36, 0.15, shirt, 0, 0.98, 0);
  if (tool) {
    b.box(0.3, 0.26, 0.05, pants, 0, 0.95, 0.17);
    b.box(0.07, 0.46, 0.4, pants, -0.14, 1.02, 0).box(0.07, 0.46, 0.4, pants, 0.14, 1.02, 0);
  }
  b.ball(0.31, skin, 0, 1.47, 0, 1, 0.98, 0.95, 16);
  b.ball(0.045, '#2c2230', -0.11, 1.48, 0.275, 1, 1.35, 0.6, 8).ball(0.045, '#2c2230', 0.11, 1.48, 0.275, 1, 1.35, 0.6, 8);
  b.ball(0.05, '#e99c7a', 0, 1.41, 0.31, 1, 0.8, 0.8, 8);
  b.ball(0.335, hair, 0, 1.54, -0.06, 1, 0.95, 0.95, 14);
  if (skirt || tool) b.ball(0.14, hair, 0, 1.3, -0.33, 1, 1.7, 0.9, 10);
  if (hat) {
    b.cyl(0.56, 0.58, 0.05, hat, 0, 1.7, -0.02, -0.1, 0, 0, 18);
    b.cyl(0.26, 0.33, 0.26, hat, 0, 1.83, -0.04, -0.1, 0, 0, 14);
    b.cyl(0.335, 0.34, 0.08, band, 0, 1.75, -0.03, -0.1, 0, 0, 14);
  }
  const body = b.mesh(); g.add(body);
  const arm = () => kit().cyl(0.085, 0.075, 0.42, shirt, 0, -0.19, 0).ball(0.095, skin, 0, -0.43, 0, 1, 1, 1, 8);
  const armL = limb(arm(), -0.33, 1.14);
  const ra = arm();
  if (tool) {
    ra.cyl(0.035, 0.035, 0.5, WOOD, 0, -0.45, 0.2, HP, 0, 0, 6);
    ra.add(new THREE.TorusGeometry(0.34, 0.04, 5, 12, 3.6), '#cfdbe6', 0.1, -0.45, 0.72, HP, 0, -0.9, 1, 1, 1);
  }
  const armR = limb(ra, 0.33, 1.14);
  armL.rotation.z = -0.15; armR.rotation.z = 0.15;
  return { g, body, legL, legR, armL, armR, phase: Math.random() * 6 };
}
export function animate(p, dt, moving, speed = 1, carrying = false, cutting = 0) {
  if (moving) p.phase += dt * 11 * speed;
  const s = moving ? Math.sin(p.phase) : 0;
  const ease = 1 - Math.exp(-dt * 18);
  p.legL.rotation.x += (s * 0.8 - p.legL.rotation.x) * ease;
  p.legR.rotation.x += (-s * 0.8 - p.legR.rotation.x) * ease;
  p.armL.rotation.x += ((carrying ? 0.7 : -s * 0.7) - p.armL.rotation.x) * ease;
  const r = cutting > 0 ? -0.9 : s * 0.5;
  p.armR.rotation.x += (r - p.armR.rotation.x) * ease;
  p.armR.rotation.y = cutting > 0 ? Math.sin(cutting * 24) * 1.1 : 0;
  p.body.position.y = moving ? Math.abs(Math.cos(p.phase)) * 0.05 : 0;
}

// ---- buildings ----
export function shed() {
  const k = kit();
  k.box(3.1, 0.14, 2.5, WOOD2, 0, 0.07, 0);
  k.box(3, 1.9, 0.14, PLUM, 0, 1, -1.15);
  k.box(0.14, 1.9, 2.4, PLUM, -1.45, 1, 0).box(0.14, 1.9, 2.4, PLUM, 1.45, 1, 0);
  for (const x of [-1.45, 1.45]) k.box(0.2, 2, 0.2, CREAM, x, 1, 1.15).box(0.2, 2, 0.2, CREAM, x, 1, -1.15);
  k.box(3.2, 0.22, 0.2, CREAM, 0, 2.02, 1.15);
  k.box(3.6, 0.14, 1.75, ROOF, 0, 2.52, 0.72, 0.62).box(3.6, 0.14, 1.75, '#dd6630', 0, 2.52, -0.72, -0.62);
  k.box(3.7, 0.16, 0.22, CREAM, 0, 3.02, 0);
  k.box(2.2, 0.12, 0.6, WOOD, 0, 0.85, -0.7).box(0.12, 0.8, 0.5, WOOD2, -0.95, 0.42, -0.7).box(0.12, 0.8, 0.5, WOOD2, 0.95, 0.42, -0.7);
  k.cyl(0.24, 0.18, 0.4, '#d9a35c', -0.5, 1.1, -0.65).soft(0.3, 0.3, 0.3, 0.06, '#5cb8c4', 0.4, 1.06, -0.65);
  k.add(new THREE.TorusGeometry(0.3, 0.05, 5, 12, 3.6), '#cfdbe6', 0, 1.62, -1.04, 0, 0, 0.3);
  k.soft(0.7, 0.55, 0.6, 0.12, STRAW, 1.95, 0.28, 0.7).box(0.1, 0.57, 0.62, '#d98f2b', 1.95, 0.28, 0.7);
  return k.mesh(true, true);
}

export function mill(ruined) {
  const g = new THREE.Group(), k = kit(), stone = ruined ? '#a99c94' : '#fbeed3', cap = ruined ? '#6d5a63' : '#2f8f9d';
  k.cyl(1.55, 1.7, 0.4, '#8f8590', 0, 0.2, 0, 0, 0, 0, 14);
  if (ruined) {
    k.cyl(1.2, 1.45, 1.9, stone, 0, 1.3, 0, 0, 0, 0, 14).cyl(1.05, 1.2, 0.7, stone, -0.18, 2.5, -0.1, 0.12, 0, 0.14, 9);
    k.box(1.7, 0.1, 0.3, cap, 0.1, 3, 0.2, 0.3, 0.4, 0.5).box(1.5, 0.1, 0.3, cap, -0.2, 2.9, -0.2, -0.3, 1.1, -0.4).box(1.2, 0.1, 0.28, '#7d6871', 0, 3.05, 0, 0.1, 2, 0.2);
    k.box(2.6, 0.1, 0.3, WOOD2, 1, 0.5, 1.6, 0.1, 0.5, 0.25).box(2, 0.1, 0.26, '#6f4a33', 1.4, 0.4, 1.5, 0, -0.5, 0.1);
    k.box(0.7, 1.1, 0.1, '#4a3540', 0.3, 0.95, 1.4, -0.1);
    for (let i = 0; i < 16; i++) { // ivy
      const a = i * 0.42 - 0.6, y = 0.5 + (i * 0.37) % 2.2;
      k.ball(0.24, i % 2 ? '#5aa93e' : '#77bf4a', Math.sin(a) * 1.38, y, Math.cos(a) * 1.38, 1.2, 0.8, 1.2, 6);
    }
    for (const [x, z] of [[1.5, 0.6], [-1, 1.7], [0.9, 1.9]]) k.soft(0.4, 0.3, 0.36, 0.08, stone, x, 0.15, z, 0, x, 0);
    g.add(k.mesh(true, true));
    return { g, sails: null };
  }
  k.cyl(0.98, 1.45, 3, stone, 0, 1.8, 0, 0, 0, 0, 16).cyl(1.04, 1.1, 0.16, ROOF, 0, 3.25, 0, 0, 0, 0, 16);
  k.cyl(0.06, 1.15, 1, cap, 0, 3.8, 0, 0, 0, 0, 16).ball(0.14, STRAW, 0, 4.36, 0);
  k.box(0.76, 1.2, 0.14, CREAM, 0, 0.95, 1.36, -0.12).box(0.6, 1.06, 0.16, ROOF, 0, 0.92, 1.38, -0.12);
  k.cyl(0.24, 0.24, 0.12, cap, 0, 2.2, 1.19, HP - 0.12);
  k.cyl(0.62, 0.35, 0.5, WOOD, 1.35, 1.0, 1.05).cyl(0.1, 0.1, 0.9, WOOD2, 1.35, 0.45, 1.05);
  g.add(k.mesh(true, true));
  const s = kit().cyl(0.17, 0.17, 0.5, WOOD2, 0, 0, 0, HP);
  for (let i = 0; i < 4; i++) {
    const a = i * HP + 0.4, c = Math.cos(a), n = Math.sin(a);
    s.box(0.1, 1.9, 0.08, WOOD2, -n * 0.95, c * 0.95, 0.2, 0, 0, a);
    s.box(0.42, 1.35, 0.04, i % 2 ? '#ff9a5c' : CREAM, -n * 1.15 + c * 0.22, c * 1.15 + n * 0.22, 0.2, 0, 0, a);
  }
  const sails = s.mesh(); sails.position.set(0, 3.0, 1.2); g.add(sails);
  return { g, sails };
}

export function fair() {
  const g = new THREE.Group(), k = kit(), cols = ['#ff6b5e', '#ffd34a', '#43c59e', '#5cb8f0', '#c77de0', '#ff9a4a'];
  k.cyl(4, 4.2, 0.3, '#ffe9bd', 0, 0.15, 0, 0, 0, 0, 24);
  for (const z of [-0.7, 0.7]) for (const s of [-1, 1]) k.box(0.26, 5.2, 0.2, CREAM, s * 1.1, 2.6, z, 0, 0, s * 0.43);
  for (const [x, z, c] of [[-3.4, 2, 0], [3.3, 2.2, 3]]) {
    k.cyl(0.9, 0.9, 1.1, CREAM, x, 0.8, z, 0, 0, 0, 10).cyl(0.05, 1.25, 1, cols[c], x, 1.85, z, 0, 0, 0, 10).ball(0.14, STRAW, x, 2.4, z);
  }
  for (let i = 0; i < 7; i++) k.ball(0.3, cols[i % 6], -3 + i, 3.4 + (i % 3) * 0.5, 2.6, 1, 1.2, 1, 10).cyl(0.012, 0.012, 2.6, '#fff', -3 + i, 1.9, 2.6, 0, 0, 0, 3);
  g.add(k.mesh(true, true));
  const w = kit();
  for (const z of [-0.45, 0.45]) w.add(new THREE.TorusGeometry(3.1, 0.09, 6, 36), '#ff6b5e', 0, 0, z).add(new THREE.TorusGeometry(1.6, 0.06, 5, 28), CREAM, 0, 0, z);
  for (let i = 0; i < 6; i++) for (const z of [-0.45, 0.45]) w.box(6.2, 0.07, 0.07, CREAM, 0, 0, z, 0, 0, i * Math.PI / 6);
  w.cyl(0.3, 0.3, 1.5, STRAW, 0, 0, 0, HP);
  const wheel = w.mesh(); wheel.position.y = 4.7; g.add(wheel);
  const cabs = [];
  for (let i = 0; i < 12; i++) {
    const c = kit().soft(0.72, 0.5, 0.72, 0.14, cols[i % 6], 0, -0.55, 0).cyl(0.1, 0.5, 0.25, CREAM, 0, 0.02, 0).box(0.05, 0.6, 0.05, '#fff', -0.3, -0.2, 0).box(0.05, 0.6, 0.05, '#fff', 0.3, -0.2, 0).mesh();
    g.add(c); cabs.push(c);
  }
  return { g, wheel, cabs };
}

export function counter() {
  const k = kit();
  k.soft(13, 0.9, 0.95, 0.1, '#fff1d6', 0, 0.45, 6.75);
  k.soft(13.3, 0.18, 1.25, 0.08, '#2f8f9d', 0, 0.95, 6.75);
  for (let i = 0; i < 13; i++) if (i % 2) k.box(0.9, 0.62, 0.04, '#ff8a5c', i - 6, 0.44, 7.23);
  return k.mesh(true, true);
}

// ---- animals and their homes ----
export function chicken(c = '#fffaf0') {
  const k = kit();
  for (const x of [-0.1, 0.1]) k.cyl(0.025, 0.025, 0.2, '#f5a623', x, 0.1, 0, 0, 0, 0, 5).box(0.09, 0.03, 0.14, '#f5a623', x, 0.015, 0.03);
  k.ball(0.27, c, 0, 0.4, -0.02, 0.95, 0.9, 1.15).ball(0.17, c, 0, 0.7, 0.18, 1, 1.15, 1).ball(0.14, c, 0, 0.56, -0.32, 0.6, 1.2, 0.8, 8);
  for (const x of [-0.25, 0.25]) k.ball(0.15, c === '#fffaf0' ? '#f0e2cc' : '#a65a34', x, 0.42, -0.04, 0.45, 0.8, 1.2, 8);
  for (let i = 0; i < 3; i++) k.ball(0.055, '#ff5a4a', 0, 0.9 - i * 0.02, 0.25 - i * 0.08, 0.7, 1.2, 1, 6);
  k.cyl(0, 0.06, 0.14, '#ffb03a', 0, 0.69, 0.4, HP, 0, 0, 6).ball(0.045, '#ff5a4a', 0, 0.6, 0.35, 1, 1.3, 1, 6);
  return k.ball(0.028, '#2c2230', -0.1, 0.75, 0.3, 1, 1, 1, 6).ball(0.028, '#2c2230', 0.1, 0.75, 0.3, 1, 1, 1, 6).mesh();
}
export function cow(patch = '#7b4a3a') {
  const k = kit(), c = '#fff6ea';
  for (const x of [-0.28, 0.28]) for (const z of [-0.5, 0.45]) k.cyl(0.12, 0.11, 0.55, c, x, 0.3, z, 0, 0, 0, 8).cyl(0.125, 0.125, 0.13, '#5a3a3a', x, 0.07, z, 0, 0, 0, 8);
  k.soft(0.92, 0.8, 1.55, 0.28, c, 0, 0.92, 0).ball(0.2, '#ff9fae', 0, 0.5, -0.32, 1, 0.7, 1, 8);
  k.ball(0.36, patch, 0.3, 1.1, -0.35, 0.62, 0.75, 1, 9).ball(0.3, patch, -0.33, 1.02, 0.2, 0.55, 0.8, 1, 9).ball(0.25, patch, 0.1, 1.27, 0.32, 1.1, 0.3, 1, 8);
  k.soft(0.54, 0.54, 0.5, 0.17, c, 0, 1.32, 0.92).soft(0.5, 0.29, 0.3, 0.12, '#ffb3bd', 0, 1.18, 1.18);
  k.ball(0.2, patch, 0.16, 1.45, 0.98, 0.9, 1, 1, 8);
  for (const x of [-1, 1]) {
    k.ball(0.13, patch, x * 0.36, 1.46, 0.86, 1.4, 0.6, 0.8, 7).cyl(0.02, 0.06, 0.2, '#e9d2a4', x * 0.17, 1.65, 0.88, 0, 0, -x * 0.35, 6);
    k.ball(0.05, '#2c2230', x * 0.15, 1.4, 1.18, 1, 1.3, 0.6, 7).ball(0.035, '#d9707f', x * 0.1, 1.2, 1.33, 1, 1, 0.5, 6);
  }
  return k.cyl(0.03, 0.03, 0.6, c, 0, 0.95, -0.82, 0.25, 0, 0, 5).ball(0.08, patch, 0, 0.64, -0.9, 1, 1.4, 1, 6).mesh();
}
export function coop() {
  const k = kit(), wall = '#ffcf5c', roof = '#2f8f9d';
  for (const x of [-1.2, 1.2]) for (const z of [-0.8, 0.8]) k.box(0.16, 0.7, 0.16, WOOD2, x, 0.35, z);
  k.box(2.8, 0.14, 2, WOOD2, 0, 0.7, 0).box(2.6, 1.3, 1.8, wall, 0, 1.4, 0);
  k.box(3.1, 0.13, 1.4, roof, 0, 2.4, 0.56, 0.6).box(3.1, 0.13, 1.4, '#267684', 0, 2.4, -0.56, -0.6).box(3.2, 0.15, 0.2, CREAM, 0, 2.8, 0);
  k.box(0.72, 0.85, 0.06, CREAM, -0.55, 1.2, 0.91).box(0.52, 0.72, 0.08, '#5a3340', -0.55, 1.15, 0.92);
  k.cyl(0.26, 0.26, 0.08, CREAM, 0.62, 1.5, 0.91, HP).cyl(0.18, 0.18, 0.1, '#5a3340', 0.62, 1.5, 0.92, HP);
  k.box(0.6, 0.08, 1.6, WOOD, -0.55, 0.42, 1.6, 0.46);
  for (let i = 0; i < 4; i++) k.box(0.6, 0.05, 0.06, CREAM, -0.55, 0.7 - i * 0.17, 1.15 + i * 0.34);
  return k.mesh(true, true);
}
export function byre() {
  const k = kit(), wall = '#e8604c';
  k.box(4.2, 0.1, 2.8, '#d9b36a', 0, 0.05, 0).box(4.2, 2, 0.14, wall, 0, 1, -1.35);
  for (const x of [-2.05, 2.05]) k.box(0.14, 2, 2.7, wall, x, 1, 0).box(0.22, 2.1, 0.22, CREAM, x, 1.05, 1.35);
  k.box(0.2, 2.1, 0.2, CREAM, 0, 1.05, 1.35).box(4.4, 0.22, 0.2, CREAM, 0, 2.12, 1.35);
  k.box(4.8, 0.15, 1.95, PLUM, 0, 2.68, 0.82, 0.6).box(4.8, 0.15, 1.95, '#65325a', 0, 2.68, -0.82, -0.6).box(4.9, 0.17, 0.24, CREAM, 0, 3.24, 0);
  for (const [x, y] of [[-1.3, 0.35], [-0.5, 0.35], [-0.9, 0.95]]) k.soft(0.75, 0.58, 0.7, 0.12, STRAW, x, y, -0.8);
  return k.mesh(true, true);
}
export const trough = () => kit().box(1.9, 0.1, 0.6, WOOD2, 0, 0.25, 0).box(1.9, 0.34, 0.09, WOOD, 0, 0.4, 0.3).box(1.9, 0.34, 0.09, WOOD, 0, 0.4, -0.3)
  .box(0.1, 0.42, 0.7, WOOD2, -0.95, 0.38, 0).box(0.1, 0.42, 0.7, WOOD2, 0.95, 0.38, 0).box(0.14, 0.25, 0.5, WOOD2, -0.7, 0.12, 0).box(0.14, 0.25, 0.5, WOOD2, 0.7, 0.12, 0).mesh();

export const lock = () => kit().soft(0.66, 0.54, 0.26, 0.09, '#ffd34a', 0, 0.3, 0)
  .add(new THREE.TorusGeometry(0.2, 0.055, 6, 12, Math.PI), '#cfdbe6', 0, 0.56, 0).ball(0.075, '#5a3a2e', 0, 0.33, 0.13).mesh();

export function fence(list) { // list of [x0,z0,x1,z1]
  const k = kit();
  for (const [x0, z0, x1, z1] of list) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)), a = -Math.atan2(z1 - z0, x1 - x0);
    for (let i = 0; i <= n; i++) k.soft(0.24, 0.95, 0.24, 0.07, CREAM, x0 + (x1 - x0) * i / n, 0.47, z0 + (z1 - z0) * i / n);
    for (const y of [0.36, 0.68]) k.box(L, 0.13, 0.09, '#f3dfbb', (x0 + x1) / 2, y, (z0 + z1) / 2, 0, a, 0);
  }
  return k.mesh();
}
export const gate = () => { // closed gate across a locked field entrance, along z
  const k = kit();
  for (let i = 0; i < 5; i++) k.box(0.1, 0.95, 0.5, i % 2 ? ROOF : CREAM, 0, 0.55, -1.7 + i * 0.85);
  return k.box(0.14, 0.14, 4.4, WOOD2, 0.02, 0.85, 0).box(0.14, 0.14, 4.4, WOOD2, 0.02, 0.35, 0).mesh();
};

export function scenery() {
  const k = kit();
  const tree = (x, z, s, pine) => {
    k.cyl(0.18 * s, 0.26 * s, 1.4 * s, WOOD2, x, 0.7 * s, z, 0, 0, 0, 6);
    if (pine) for (let i = 0; i < 3; i++) k.cyl(0.05, (1.5 - i * 0.35) * s, 1.5 * s, i % 2 ? '#3f9a56' : '#358a4c', x, (1.7 + i * 0.85) * s, z, 0, i, 0, 8);
    else k.ball(1.25 * s, '#5fb344', x, 2.3 * s, z, 1, 0.95, 1, 9).ball(0.9 * s, '#79c852', x + 0.7 * s, 2.0 * s, z + 0.3, 1, 1, 1, 8).ball(0.8 * s, '#79c852', x - 0.6 * s, 2.7 * s, z - 0.2, 1, 1, 1, 8);
  };
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) {
    const x = -46 + rnd() * 92, z = -46 + rnd() * 40, s = 0.8 + rnd() * 0.7, p = rnd() < 0.4;
    const inWheat = Math.abs(x) < 12.5 && z > -30, inSide = Math.abs(x) < 30.5 && z > -10, fairSpot = Math.hypot(x + 19, z + 17) < 8 || (x > 8 && x < 30.5 && z > -26.5);
    if (!inWheat && !inSide && !fairSpot) tree(x, z, s, p);
  }
  for (const [x, z] of [[-13, 10], [-18, 11.5], [-25, 10.2], [-33, 6], [-33, -2], [31.5, -6], [33, 4]]) tree(x, z, 0.95, x % 2 === 0);
  // hay bales, crates and a low stone wall by the road
  for (const [x, z, a] of [[-9.6, 9.3, 0.3], [-10.6, 10.4, 1], [10.4, 9.4, -0.3]]) k.soft(1.2, 0.8, 0.85, 0.14, STRAW, x, 0.4, z, 0, a).box(0.14, 0.83, 0.88, '#d98f2b', x, 0.4, z, 0, a);
  for (const [x, y, z] of [[-8.2, 0.35, 5.6], [-8.2, 1.02, 5.65]]) k.box(0.7, 0.66, 0.7, '#d99a52', x, y, z, 0, y, 0).box(0.74, 0.12, 0.74, WOOD2, x, y + 0.28, z, 0, y, 0);
  for (let i = 0; i < 9; i++) k.soft(1.25, 0.6, 0.6, 0.16, i % 2 ? '#b9b0b5' : '#a79da5', -5 + i * 1.3, 0.28, 18.2, 0, (i % 3) * 0.06, 0);
  for (let i = 0; i < 60; i++) { // flowers
    const x = -30 + rnd() * 60, z = 8.6 + rnd() * 14;
    if (z > 10.8 && z < 16.4 || (Math.abs(x) < 9 && z < 14)) continue;
    k.ball(0.13, ['#ff8fa8', '#fff', '#ffd34a'][i % 3], x, 0.16, z, 1, 0.6, 1, 5);
  }
  return k.mesh(true, false);
}
export { mat };

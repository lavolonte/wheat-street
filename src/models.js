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
  } else if (type === 'berry') {
    for (let i = 0; i < 5; i++) { const a = i * 1.26; k.ball(0.24, i % 2 ? '#4fa53c' : '#66bb4a', Math.cos(a) * 0.24, 0.22, Math.sin(a) * 0.24, 1, 0.75, 1, 6); }
    k.ball(0.22, '#74c854', 0, 0.38, 0, 1.1, 0.7, 1.1, 6);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; k.ball(0.095, '#ff3f55', Math.cos(a) * 0.42, 0.3 + (i % 3) * 0.09, Math.sin(a) * 0.42, 1, 1.25, 1, 6); }
  } else if (type === 'carrot') {
    k.cyl(0.2, 0.15, 0.34, '#ff8b2b', 0, 0.13, 0, 0, 0, 0, 8);
    for (let i = 0; i < 5; i++) { const a = i * 1.26; k.ball(0.1, i % 2 ? '#4fa53c' : '#74c854', Math.cos(a) * 0.14, 0.62, Math.sin(a) * 0.14, 0.9, 3.4, 0.9, 5); }
  } else if (type === 'lolly') {
    const c = '#ff7fa6'; k.cyl(0.05, 0.05, 0.6, '#d9a35c', 0, 0.3, 0, 0, 0, 0, 5).soft(0.52, 0.8, 0.24, 0.11, c, 0, 0.92, 0).soft(0.54, 0.24, 0.26, 0.1, '#ffd34a', 0, 0.86, 0).soft(0.54, 0.26, 0.26, 0.1, '#5cc8f0', 0, 0.62, 0).ball(0.26, '#ffffff', 0, 0.04, 0, 1.2, 0.5, 1.2, 7);
  } else if (type === 'grape') {
    k.cyl(0.05, 0.06, 1.5, WOOD2, 0, 0.75, 0, 0, 0, 0, 5).box(1.1, 0.07, 0.07, WOOD2, 0, 1.3, 0);
    for (let i = 0; i < 5; i++) k.ball(0.26, i % 2 ? '#5aa93e' : '#77bf4a', (i - 2) * 0.23, 1.36 + (i % 2) * 0.12, (i % 3 - 1) * 0.1, 1, 0.75, 1, 6);
    for (const [x, z] of [[-0.32, 0.12], [0.3, 0.14], [0, -0.16]]) for (let j = 0; j < 4; j++) k.ball(0.12 - j * 0.018, j % 2 ? '#8a4bc4' : '#7a3bb0', x + (j % 2) * 0.05, 1.08 - j * 0.13, z, 1, 1, 1, 6);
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
  } else if (type === 'bread') {
    k.soft(0.74, 0.25, 0.38, 0.11, '#d9914a', 0, 0, 0);
    for (const x of [-0.2, 0, 0.2]) k.box(0.05, 0.03, 0.24, '#f7d9a0', x, 0.125, 0, 0, 0.45, 0);
  } else if (type === 'cake') {
    k.cyl(0.29, 0.29, 0.13, '#e9b06a', 0, -0.08, 0, 0, 0, 0, 14).cyl(0.3, 0.3, 0.11, '#ff9fb8', 0, 0.04, 0, 0, 0, 0, 14).cyl(0.31, 0.31, 0.03, CREAM, 0, -0.02, 0, 0, 0, 0, 14);
    for (let i = 0; i < 5; i++) k.ball(0.055, i % 2 ? '#fff' : '#ff3f55', Math.cos(i * 1.26) * 0.19, 0.12, Math.sin(i * 1.26) * 0.19, 1, 1, 1, 6);
  } else if (type === 'berry' || type === 'grape') {
    k.box(0.62, 0.17, 0.48, '#c98d55', 0, -0.02, 0).box(0.66, 0.05, 0.52, '#a8683c', 0, 0.05, 0);
    for (let i = 0; i < 6; i++) k.ball(0.105, type === 'berry' ? (i % 2 ? '#ff3f55' : '#ff5d6c') : (i % 2 ? '#8a4bc4' : '#6f36a3'), (i % 3 - 1) * 0.19, 0.11, i < 3 ? -0.11 : 0.11, 1, 1, 1, 6);
  } else if (type === 'carrot') {
    for (const z of [-0.17, 0, 0.17]) k.cyl(0.09, 0.02, 0.52, '#ff8b2b', 0.08, 0, z, 0, 0, HP, 7).ball(0.09, '#5fb344', -0.27, 0, z, 1.7, 0.8, 0.9, 6);
  } else if (type === 'lolly') {
    for (const [z, c] of [[-0.15, '#ff7fa6'], [0.15, '#5cc8f0']]) k.soft(0.42, 0.14, 0.24, 0.06, c, 0.08, 0, z).box(0.24, 0.05, 0.06, '#d9a35c', -0.23, 0, z).soft(0.12, 0.15, 0.25, 0.05, '#ffd34a', 0.05, 0, z);
  } else if (type === 'juice') {
    for (const x of [-0.17, 0.17]) k.cyl(0.13, 0.14, 0.22, '#9a4fd0', x, -0.05, 0, 0, 0, 0, 9).cyl(0.06, 0.12, 0.08, '#b57be0', x, 0.1, 0, 0, 0, 0, 9).cyl(0.07, 0.07, 0.05, '#ffd34a', x, 0.15, 0, 0, 0, 0, 8);
  } else if (type === 'pumpkin') pumpkin(k, 0.36, 0, 0, 0);
  else if (type === 'cash') {
    k.box(0.56, 0.07, 0.32, '#43c59e', 0, 0, 0);
    k.box(0.14, 0.076, 0.33, '#fff1d6', 0, 0, 0);
  }
  return k.geo();
}

// ---- people ----
export function person({ shirt, pants, skin = '#f2bd93', hair = '#5b3426', hat = null, band = '#fff', tool = false, skirt = false, hatType = 'straw' }) {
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
  if (hat && hatType === 'cowboy') {
    b.cyl(0.56, 0.5, 0.06, hat, 0, 1.72, 0, -0.08, 0, 0, 16).ball(0.13, hat, 0.5, 1.78, 0, 0.7, 0.8, 2.4, 7).ball(0.13, hat, -0.5, 1.78, 0, 0.7, 0.8, 2.4, 7);
    b.cyl(0.21, 0.31, 0.36, hat, 0, 1.9, -0.03, 0, 0, 0, 12).cyl(0.32, 0.325, 0.08, band, 0, 1.77, -0.03, 0, 0, 0, 12);
  } else if (hat && hatType === 'rain') {
    b.cyl(0.36, 0.56, 0.2, hat, 0, 1.72, -0.05, -0.12, 0, 0, 16).ball(0.34, hat, 0, 1.78, -0.04, 1, 0.75, 1, 12).cyl(0.345, 0.36, 0.06, band, 0, 1.82, -0.04, -0.12, 0, 0, 14);
  } else if (hat && hatType === 'chef') {
    b.cyl(0.3, 0.3, 0.24, hat, 0, 1.82, -0.02, 0, 0, 0, 14);
    for (let i = 0; i < 6; i++) b.ball(0.19, hat, Math.cos(i * 1.05) * 0.2, 2.02, Math.sin(i * 1.05) * 0.2 - 0.02, 1, 1, 1, 8);
    b.ball(0.2, hat, 0, 2.1, -0.02, 1, 1, 1, 8);
  } else if (hat && hatType === 'captain') {
    b.cyl(0.43, 0.33, 0.17, hat, 0, 1.9, -0.02, -0.08, 0, 0, 16).cyl(0.335, 0.335, 0.13, band, 0, 1.77, -0.02, -0.08, 0, 0, 16);
    b.box(0.42, 0.04, 0.24, '#22264a', 0, 1.72, 0.34, 0.25).ball(0.07, '#ffd34a', 0, 1.83, 0.33, 1, 1, 0.6, 7);
  } else if (hat && hatType === 'crown') {
    b.cyl(0.32, 0.29, 0.17, hat, 0, 1.82, -0.02, 0, 0, 0, 14);
    for (let i = 0; i < 6; i++) b.cyl(0, 0.09, 0.2, hat, Math.cos(i * 1.05) * 0.26, 1.98, Math.sin(i * 1.05) * 0.26 - 0.02, 0, 0, 0, 5).ball(0.045, band, Math.cos(i * 1.05) * 0.315, 1.82, Math.sin(i * 1.05) * 0.315 - 0.02, 1, 1, 1, 6);
  } else if (hat && hatType === 'chicken') {
    b.ball(0.37, hat, 0, 1.52, -0.02, 1, 1.05, 0.96, 16).ball(0.17, hat, 0, 0.8, -0.3, 1.3, 1.5, 0.8, 8);
    for (let i = 0; i < 4; i++) b.ball(0.1, '#ff5a4a', 0, 1.96 - i * i * 0.025, 0.14 - i * 0.12, 0.6, 1.3, 1, 7);
    for (const x of [-0.13, 0.13]) b.ball(0.075, '#fff', x, 1.6, 0.31, 1, 1.2, 0.6, 9).ball(0.04, '#2c2230', x, 1.6, 0.355, 1, 1.2, 0.6, 7);
    b.cyl(0, 0.12, 0.26, '#ffb03a', 0, 1.47, 0.44, HP, 0, 0, 8).ball(0.07, '#ff5a4a', 0, 1.34, 0.36, 0.9, 1.5, 0.8, 7);
  } else if (hat && hatType === 'banana') {
    b.ball(0.38, hat, 0, 1.55, -0.02, 1, 1.15, 0.97, 14).cyl(0.17, 0.35, 0.4, hat, 0, 1.98, -0.06, -0.2, 0, 0, 12).cyl(0.09, 0.17, 0.26, hat, 0, 2.25, -0.16, -0.5, 0, 0, 10).cyl(0.08, 0.09, 0.12, '#6b4a2e', 0, 2.41, -0.26, -0.6, 0, 0, 8);
    for (const x of [-0.13, 0.13]) b.ball(0.05, '#2c2230', x, 1.57, 0.34, 1, 1.4, 0.6, 8);
    b.ball(0.09, '#c4622e', 0, 1.42, 0.335, 1.3, 0.45, 0.5, 8);
  } else if (hat && hatType === 'pumpkin') {
    for (let i = 0; i < 8; i++) b.ball(0.3, i % 2 ? hat : '#f27a1c', Math.cos(i * 0.785) * 0.24, 1.62, Math.sin(i * 0.785) * 0.24, 1, 1.35, 1, 10);
    b.cyl(0.05, 0.08, 0.24, '#4d8f3a', 0.02, 2.08, 0, 0, 0, -0.25, 7);
    for (const x of [-0.17, 0.17]) b.cyl(0.1, 0.1, 0.06, '#ffe27a', x, 1.72, 0.5, HP, 0, 0, 3);
    b.box(0.36, 0.09, 0.08, '#ffe27a', 0, 1.47, 0.49).box(0.08, 0.07, 0.1, hat, -0.07, 1.5, 0.5).box(0.08, 0.07, 0.1, hat, 0.09, 1.45, 0.5);
  } else if (hat) {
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
export function goose() { // wears a robber's mask, in case anyone was unsure
  const k = kit(), c = '#fffdf6', o = '#ff9a2e';
  for (const x of [-0.12, 0.12]) k.cyl(0.03, 0.03, 0.24, o, x, 0.12, 0, 0, 0, 0, 5).box(0.15, 0.03, 0.2, o, x, 0.015, 0.05);
  k.ball(0.33, c, 0, 0.48, -0.05, 0.95, 0.85, 1.35).cyl(0.09, 0.13, 0.62, c, 0, 0.86, 0.3, 0.12, 0, 0, 10).ball(0.17, c, 0, 1.2, 0.36, 0.95, 1, 1.1).cyl(0, 0.17, 0.32, c, 0, 0.6, -0.55, -1.1, 0, 0, 8);
  for (const x of [-0.29, 0.29]) k.ball(0.22, '#e8e2d2', x, 0.52, -0.1, 0.35, 0.75, 1.35, 9);
  k.cyl(0.03, 0.09, 0.28, o, 0, 1.17, 0.64, HP, 0, 0, 8).cyl(0.182, 0.182, 0.1, '#3a2a3a', 0, 1.25, 0.37, 0, 0, 0, 14);
  for (const x of [-0.09, 0.09]) k.ball(0.05, '#fff', x, 1.25, 0.52, 1, 1, 0.6, 7).ball(0.026, '#2c2230', x, 1.25, 0.55, 1, 1, 0.6, 6);
  return k.mesh();
}
// ---- the wild lands ----
export function giant() { // sits facing +z, about five metres tall
  const g = new THREE.Group(), k = kit(), SKIN = '#f0b48a';
  for (const s of [-1, 1]) k.soft(1.15, 1.05, 2.6, 0.4, '#5b6fb0', s * 0.85, 0.55, 1.1).soft(1.1, 1.25, 1.5, 0.35, WOOD2, s * 0.9, 0.65, 2.7).ball(0.6, SKIN, s * 1.85, 1.35, 1.0).cyl(0.42, 0.5, 1.9, '#59a14f', s * 1.75, 2.25, 0.35, -0.35, 0, s * 0.2);
  k.ball(1.75, '#59a14f', 0, 1.9, 0, 1, 1.05, 0.9, 16).cyl(1.72, 1.72, 0.3, WOOD2, 0, 1.35, 0, 0, 0, 0, 18).soft(0.6, 0.5, 0.2, 0.08, '#ffd34a', 0, 1.35, 1.62);
  const h = kit().ball(1.05, SKIN, 0, 0.75, 0, 1, 0.98, 0.95, 16).ball(0.27, '#e79a78', 0, 0.72, 1.0).ball(0.95, '#d9682f', 0, 0.12, 0.28, 1.02, 0.75, 0.85, 12);
  for (const s of [-1, 1]) h.ball(0.12, '#3a2030', s * 0.38, 0.98, 0.9).ball(0.25, SKIN, s * 1.02, 0.75, 0).soft(0.42, 0.12, 0.14, 0.05, '#d9682f', s * 0.38, 1.24, 0.9, 0, 0, s * -0.15).ball(0.3, '#d9682f', s * 0.27, 0.45, 0.95, 1.2, 0.55, 0.7);
  h.ball(0.2, '#7a2f3a', 0, 0.2, 1.05, 1.2, 0.8, 0.6).cyl(0.0, 0.95, 1.5, '#7b3f6b', 0, 2.1, -0.1, -0.15, 0, 0, 14).cyl(1.05, 1.05, 0.22, '#ffd34a', 0, 1.42, -0.02, -0.1, 0, 0, 16);
  const head = h.mesh(); head.position.set(0, 3.55, 0.15); g.add(k.mesh(), head); return { g, head };
}
export function yeti() {
  const g = new THREE.Group(), k = kit(), FUR = '#f4fbff', FUR2 = '#d6e8f5', BLUE = '#7fb4e0';
  for (const s of [-1, 1]) k.ball(0.75, FUR2, s * 0.85, 0.5, 1.2, 0.9, 0.7, 1.5).soft(0.95, 0.4, 0.4, 0.15, BLUE, s * 0.85, 0.5, 2.25).cyl(0.42, 0.55, 2, FUR2, s * 1.65, 1.95, 0.35, -0.4, 0, s * 0.25).ball(0.45, BLUE, s * 1.9, 1.05, 0.8);
  k.ball(1.65, FUR, 0, 1.8, 0, 1, 1.1, 0.9, 14).ball(1.05, FUR2, 0, 1.6, 0.7, 1, 1, 0.8, 12);
  for (let i = 0; i < 12; i++) k.ball(0.42, i % 2 ? FUR : FUR2, Math.cos(i * 0.524) * 1.4, 1.0 + (i % 3) * 0.75, Math.sin(i * 0.524) * 1.2, 1, 1, 1, 6);
  const h = kit().ball(1, FUR, 0, 0.6, 0, 1.05, 1, 0.95, 14).ball(0.72, BLUE, 0, 0.55, 0.42, 1, 0.8, 0.8, 12).ball(0.2, '#33507a', 0, 0.28, 0.98, 1.4, 0.7, 0.5);
  for (const s of [-1, 1]) h.ball(0.17, '#fff', s * 0.28, 0.75, 0.9).ball(0.09, '#2a2040', s * 0.27, 0.74, 1.05).cyl(0.0, 0.17, 0.6, '#ffe6b0', s * 0.75, 1.45, 0, 0, 0, s * -0.45).box(0.09, 0.15, 0.06, '#fff', s * 0.13, 0.35, 1.06);
  h.ball(0.35, FUR, 0, 1.6, 0.1, 1.2, 1, 1, 7).soft(1.9, 0.32, 1.7, 0.14, '#ff5a7a', 0, -0.22, 0.05).soft(0.36, 1, 0.24, 0.1, '#ff5a7a', 0.5, -0.65, 0.95);
  const head = h.mesh(); head.position.set(0, 3.45, 0.1); g.add(k.mesh(), head); return { g, head };
}
export const penguin = () => {
  const k = kit().ball(0.36, '#4a5c8a', 0, 0.45, 0, 1, 1.25, 0.95, 10).ball(0.29, '#fffaf0', 0, 0.42, 0.13, 1, 1.2, 0.85, 10).ball(0.27, '#4a5c8a', 0, 0.98, 0, 1, 1, 1, 10).ball(0.19, '#fffaf0', 0, 0.95, 0.12, 1.1, 0.9, 0.8, 8).cyl(0.0, 0.075, 0.22, '#ffb03a', 0, 0.93, 0.33, HP, 0, 0, 6);
  for (const s of [-1, 1]) k.ball(0.04, '#1d1a2c', s * 0.09, 1.02, 0.26, 1, 1, 1, 6).ball(0.13, '#3d4d78', s * 0.38, 0.5, 0, 0.5, 2.1, 1, 7).ball(0.12, '#ffb03a', s * 0.14, 0.04, 0.12, 1, 0.5, 1.6, 7);
  return k.mesh();
};
export const cannon = () => kit().cyl(0.42, 0.55, 1.7, '#4a4560', 0, 0.95, 0.15, 0.6, 0, 0, 14).cyl(0.5, 0.5, 0.2, '#ffd34a', 0, 1.6, 0.6, 0.6, 0, 0, 14).cyl(0.5, 0.5, 0.16, WOOD2, -0.58, 0.5, 0, 0, 0, HP, 12).cyl(0.5, 0.5, 0.16, WOOD2, 0.58, 0.5, 0, 0, 0, HP, 12).mesh();
export function wilds() { // trees, hills, an igloo and a snowman round the two wild lands
  let k = kit();
  let r = 23; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const pine = (x, z, s, snow) => { k.cyl(0.2 * s, 0.28 * s, 1.2 * s, WOOD2, x, 0.6 * s, z, 0, 0, 0, 6); for (let i = 0; i < 3; i++) k.cyl(0.04, (1.5 - i * 0.36) * s, 1.4 * s, snow ? (i % 2 ? '#e6f2fa' : '#bcd9e6') : i % 2 ? '#3f9a56' : '#358a4c', x, (1.6 + i * 0.85) * s, z, 0, i, 0, 8); };
  for (let i = 0; i < 34; i++) { // snowy pines behind and beside the peak
    const back = i < 16, x = back ? -19 + i * 2.5 + rnd() : (i % 2 ? -1 : 1) * (18.5 + rnd() * 5), z = back ? -56.5 - rnd() * 5 : -32 - rnd() * 24;
    if (Math.abs(x + 7.4) > 4 || z > -55 && !back || z < -58) pine(x, z, 0.9 + rnd() * 0.6, true);
  }
  const peak = k; k = kit(); // two meshes, so whichever is out of sight costs nothing
  for (let i = 0; i < 30; i++) { // the valley's woods
    const back = i < 16, x = back ? 29 + i * 1.7 : 55 + rnd() * 9, z = back ? -17.5 - rnd() * 7 : -14 + rnd() * 24;
    pine(x, z, 0.9 + rnd() * 0.7, false);
  }
  for (const [x, z, s] of [[-24, -70, 15], [-8, -75, 19], [9, -71, 16], [24, -74, 18]]) k.cyl(0.1, s * 0.62, s, '#8f9fc0', x, s / 2 - 1, z, 0, x, 0, 7).cyl(0.05, s * 0.26, s * 0.42, '#ffffff', x, s * 0.79 - 0.9, z, 0, x, 0, 7);
  const woods = k; k = peak;
  k.ball(2.3, '#eef7fd', 5, 0, -54.5, 1, 0.95, 1, 14).cyl(0.95, 0.95, 1.4, '#d3e7f3', 5, 0.5, -52.7, HP, 0, 0, 12).cyl(0.7, 0.7, 0.1, '#4a5f8a', 5, 0.5, -51.98, HP, 0, 0, 12);
  k.ball(0.75, '#ffffff', -12.4, 0.6, -30.2).ball(0.55, '#ffffff', -12.4, 1.6, -30.2).ball(0.4, '#ffffff', -12.4, 2.35, -30.2).cyl(0.0, 0.08, 0.45, '#ff8b2b', -12.2, 2.35, -29.75, HP, 0.4, 0, 6).cyl(0.3, 0.3, 0.45, '#4a2540', -12.4, 2.85, -30.2).cyl(0.5, 0.5, 0.07, '#4a2540', -12.4, 2.64, -30.2);
  for (const s of [-1, 1]) k.ball(0.05, '#2a2040', -12.3 + s * 0.13, 2.45, -29.85);
  k = woods; // the giant's things: a spoon as long as a fence, and a sock on a line
  k.cyl(0.13, 0.13, 3.6, '#cfdbe6', 44.5, 0.2, -11.9, 0, 0, HP - 0.05, 7).ball(0.7, '#cfdbe6', 47, 0.25, -11.9, 1.3, 0.3, 1);
  k.cyl(0.1, 0.12, 3.6, WOOD2, 30, 1.8, -13).cyl(0.1, 0.12, 3.6, WOOD2, 34.6, 1.8, -13).box(4.6, 0.05, 0.05, CREAM, 32.3, 3.45, -13);
  for (const [x, c] of [[31.5, '#ff5a7a'], [33.2, '#5cb8f0']]) k.soft(0.6, 1.5, 0.35, 0.15, c, x, 2.7, -13).soft(1.1, 0.55, 0.36, 0.17, c, x + 0.25, 1.95, -13).soft(0.64, 0.25, 0.38, 0.08, '#fff', x, 3.3, -13);
  return [peak.mesh(true, false), woods.mesh(true, false)];
}
export const peel = () => {
  const k = kit().cyl(0.05, 0.1, 0.16, '#8a6a2e', 0, 0.2, 0, 0, 0, 0, 7);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; k.soft(0.17, 0.06, 0.5, 0.03, i % 2 ? '#ffe04a' : '#f7cf32', Math.sin(a) * 0.24, 0.1, Math.cos(a) * 0.24, 0.35, a, 0); }
  return k.mesh();
};
export function disco() {
  const g = new THREE.Group(), ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 2), new THREE.MeshPhongMaterial({ color: '#dfe6f5', flatShading: true, shininess: 90, specular: '#ffffff' }));
  ball.position.y = 4.3; ball.castShadow = true;
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 8), new THREE.MeshLambertMaterial({ color: '#4a2540' })); cord.position.y = 8.9;
  const spots = ['#ff5a7a', '#5cb8f0', '#ffd34a', '#7ddb5a', '#c77de0', '#ff8b2b', '#43e0d0', '#ff8fe0'].map((c, i) => {
    const s = new THREE.Mesh(new THREE.CircleGeometry(0.75, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, depthWrite: false })); s.position.y = 0.04 + i * 0.002; s.renderOrder = 1; g.add(s); return s;
  });
  g.add(ball, cord); return { g, ball, spots };
}
export function ufo() {
  const g = new THREE.Group(), k = kit();
  k.ball(1.7, '#b9c6dd', 0, 0, 0, 1, 0.2, 1, 22).cyl(0.8, 1.1, 0.3, '#8fa0c4', 0, 0.3, 0, 0, 0, 0, 18).cyl(0.75, 0.5, 0.3, '#6f7fa8', 0, -0.32, 0, 0, 0, 0, 16);
  for (let i = 0; i < 10; i++) k.ball(0.13, ['#ff6b5e', '#ffd34a', '#43c59e'][i % 3], Math.cos(i * 0.628) * 1.48, 0.1, Math.sin(i * 0.628) * 1.48, 1, 1, 1, 7);
  k.ball(0.42, '#7ddb5a', 0, 0.8, 0, 1.1, 1, 1, 12).cyl(0.2, 0.3, 0.3, '#7ddb5a', 0, 0.45, 0);
  for (const x of [-0.17, 0.17]) k.ball(0.13, '#2c2230', x, 0.86, 0.36, 0.8, 1.3, 0.6, 8).cyl(0.02, 0.02, 0.3, '#5cb83e', x, 1.28, 0, 0, 0, -x * 2, 5).ball(0.06, '#ff8fa8', x * 1.7, 1.44, 0, 1, 1, 1, 7);
  g.add(k.mesh());
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.7, 1, 20, 1, true).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ color: '#d8ff9a', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.y = -0.4; g.add(beam);
  return { g, beam };
}
export function cowHat(n) { // souvenirs from space
  const k = kit(), y = 1.78, z = 0.9;
  if (n === 0) k.cyl(0, 0.24, 0.55, '#ff8fa8', 0, y, z, -0.1, 0, 0, 12).ball(0.09, '#ffd34a', 0, y + 0.3, z - 0.03).cyl(0.17, 0.19, 0.08, '#5cb8f0', 0, y - 0.1, z);
  else if (n === 1) k.box(0.52, 0.05, 0.52, '#ff8b2b', 0, y - 0.18, z).cyl(0.05, 0.2, 0.55, '#ff8b2b', 0, y + 0.08, z).cyl(0.11, 0.15, 0.13, '#fff', 0, y + 0.08, z);
  else if (n === 2) k.cyl(0.4, 0.4, 0.05, '#3a2a3a', 0, y - 0.16, z, 0, 0, 0, 16).cyl(0.26, 0.24, 0.45, '#3a2a3a', 0, y + 0.06, z, 0, 0, 0, 16).cyl(0.255, 0.255, 0.1, '#ff5a4a', 0, y - 0.07, z, 0, 0, 0, 16);
  else for (const x of [-0.14, 0.14]) k.cyl(0.02, 0.02, 0.4, '#5cb83e', x, y + 0.03, z, 0, 0, -x * 2.5, 5).ball(0.1, '#7ddb5a', x * 2.1, y + 0.26, z, 1, 1, 1, 8);
  return k.mesh();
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
export function dog() {
  const k = kit(), c = '#e2a45c', w = '#fff3e0';
  for (const x of [-0.13, 0.13]) for (const z of [-0.24, 0.22]) k.cyl(0.06, 0.06, 0.28, z > 0 ? w : c, x, 0.14, z, 0, 0, 0, 7);
  k.soft(0.4, 0.36, 0.74, 0.15, c, 0, 0.42, 0).ball(0.17, w, 0, 0.42, 0.3, 1, 1, 0.8, 8);
  k.ball(0.24, c, 0, 0.74, 0.42, 1, 0.95, 0.95, 12).ball(0.14, w, 0, 0.67, 0.6, 0.9, 0.75, 1.1, 9).ball(0.05, '#2c2230', 0, 0.72, 0.75, 1.2, 0.9, 0.8, 7);
  for (const x of [-1, 1]) k.ball(0.11, '#a8683c', x * 0.22, 0.76, 0.38, 0.55, 1.5, 0.9, 7).ball(0.035, '#2c2230', x * 0.1, 0.8, 0.62, 1, 1.2, 0.7, 6);
  return k.cyl(0.19, 0.19, 0.07, '#ff5a4a', 0, 0.58, 0.32, 0.9, 0, 0, 10).ball(0.05, '#ffd34a', 0, 0.5, 0.46, 1, 1, 1, 6).ball(0.08, c, 0, 0.66, -0.42, 0.8, 2, 0.8, 7).mesh();
}
export function bakery() { // open side faces +z
  const k = kit(), wall = '#fff1d6';
  k.box(2.8, 0.12, 2.3, WOOD2, 0, 0.06, 0).box(2.7, 1.9, 0.14, wall, 0, 1, -1.05);
  for (const x of [-1.3, 1.3]) k.box(0.14, 1.9, 2.1, wall, x, 1, 0).box(0.18, 2, 0.18, '#ff8fa8', x, 1, 1.05);
  k.box(3.1, 0.14, 1.6, '#c9566f', 0, 2.42, -0.62, -0.55);
  for (let i = 0; i < 7; i++) k.box(0.44, 0.1, 1.5, i % 2 ? '#fffaf0' : '#ff8fa8', -1.32 + i * 0.44, 2.36, 0.72, 0.5);
  k.box(3.2, 0.16, 0.24, wall, 0, 2.8, 0.04).box(0.5, 1.4, 0.5, '#b9675a', 0.9, 2.9, -0.7).box(0.62, 0.14, 0.62, wall, 0.9, 3.6, -0.7);
  k.soft(1.2, 1, 0.8, 0.2, '#d98a6a', -0.5, 0.6, -0.55).cyl(0.3, 0.3, 0.06, '#4a2530', -0.5, 0.65, -0.13, HP).cyl(0.2, 0.2, 0.07, '#ffb03a', -0.5, 0.6, -0.12, HP);
  k.box(0.9, 0.1, 0.6, WOOD, 0.7, 0.8, -0.4).box(0.8, 0.7, 0.5, WOOD2, 0.7, 0.42, -0.4).cyl(0.2, 0.2, 0.18, '#ff9fb8', 0.7, 0.95, -0.4);
  return k.mesh(true, true);
}
export function press() {
  const k = kit();
  k.box(3, 0.16, 2.6, '#b58a94', 0, 0.08, 0).cyl(1.05, 0.95, 1.2, '#a8683c', 0, 0.8, 0, 0, 0, 0, 16);
  for (const y of [0.45, 1.15]) k.cyl(1.07, 1.05, 0.12, '#7b3f6b', 0, y, 0, 0, 0, 0, 16);
  k.cyl(0.92, 0.92, 0.08, '#7a3bb0', 0, 1.4, 0, 0, 0, 0, 14);
  for (const x of [-1.2, 1.2]) k.box(0.22, 3, 0.26, CREAM, x, 1.5, 0);
  k.box(2.9, 0.28, 0.34, CREAM, 0, 2.95, 0).cyl(0.75, 0.75, 0.16, WOOD2, 0, 1.75, 0, 0, 0, 0, 14).cyl(0.1, 0.1, 1.7, '#cfdbe6', 0, 2.6, 0);
  return k.box(1.3, 0.1, 0.12, ROOF, 0, 3.4, 0, 0, 0.6).cyl(0.09, 0.09, 0.4, '#ffd34a', 0, 0.5, 1.1, HP).cyl(0.26, 0.2, 0.3, '#5cb8c4', 0, 0.3, 1.35).mesh(true, true);
}
export function boat() {
  const g = new THREE.Group(), k = kit();
  k.soft(5, 0.9, 1.9, 0.35, '#ff6f4e', 0, 0.25, 0).cyl(0.05, 0.95, 1.5, '#ff6f4e', 3.0, 0.32, 0, 0, 0, -HP, 14).box(5.1, 0.16, 2, CREAM, 0, 0.66, 0).box(4.4, 0.06, 1.5, '#d9a35c', 0, 0.75, 0);
  k.box(1.2, 1, 1.2, CREAM, -1.6, 1.2, 0).box(1.45, 0.14, 1.45, '#2f8f9d', -1.6, 1.76, 0).cyl(0.2, 0.2, 0.06, '#5cb8f0', -1.6, 1.25, 0.61, HP);
  k.cyl(0.08, 0.1, 4, WOOD2, 0.3, 2.6, 0).box(2.6, 0.09, 0.09, WOOD2, 0.6, 1.5, 0).ball(0.13, '#ffd34a', 0.3, 4.65, 0);
  const tri = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.9, 0), new THREE.Vector2(0, 2.7)]);
  k.add(new THREE.ExtrudeGeometry(tri, { depth: 0.05, bevelEnabled: false }), CREAM, 0.42, 1.62, 0);
  k.add(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-1.1, 0), new THREE.Vector2(0, 2.2)]), { depth: 0.05, bevelEnabled: false }), '#ffd34a', 0.18, 1.9, 0);
  g.add(k.mesh(true, true)); return g;
}
export function dock() {
  const k = kit();
  for (let i = 0; i < 12; i++) k.box(0.92, 0.14, 2.2, i % 2 ? '#c08a56' : '#cd9862', -5.5 + i, -0.02, 8.3);
  for (const x of [-5.9, -2, 2, 5.9]) k.cyl(0.17, 0.17, 1.1, WOOD2, x, 0.2, 9.4, 0, 0, 0, 8).ball(0.18, CREAM, x, 0.78, 9.4, 1, 0.6, 1, 8);
  k.soft(9, 0.75, 0.9, 0.1, CREAM, 0, 0.38, 6.7).soft(9.3, 0.16, 1.15, 0.07, '#ff8a5c', 0, 0.8, 6.7);
  return k.mesh(true, true);
}
export function lighthouse() {
  const g = new THREE.Group(), k = kit();
  k.cyl(2.3, 2.7, 0.6, '#a79da5', 0, 0.3, 0, 0, 0, 0, 14);
  for (let i = 0; i < 5; i++) k.cyl(1.32 - i * 0.12, 1.44 - i * 0.12, 1.3, i % 2 ? '#fff6ea' : '#ff5a4a', 0, 1.2 + i * 1.3, 0, 0, 0, 0, 16);
  k.cyl(1.15, 1.15, 0.16, '#4a5a78', 0, 7.15, 0, 0, 0, 0, 16).cyl(0.62, 0.62, 1, '#ffe98a', 0, 7.7, 0, 0, 0, 0, 12).cyl(0.05, 0.95, 0.8, '#ff5a4a', 0, 8.6, 0, 0, 0, 0, 14).ball(0.13, '#ffd34a', 0, 9.05, 0);
  k.box(0.7, 1.2, 0.2, '#4a5a78', 0, 1.1, 1.4, -0.08);
  g.add(k.mesh(true, true));
  const m = new THREE.MeshBasicMaterial({ color: '#fff3a8', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }), beam = new THREE.Group();
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.ConeGeometry(1.5, 9, 14, 1, true).rotateZ(s * HP).translate(s * 4.6, 0, 0), m); beam.add(b); }
  beam.position.y = 7.7; g.add(beam);
  return { g, beam };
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
  for (let i = 0; i < 150; i++) {
    const x = -84 + rnd() * 130, z = -46 + rnd() * 40, s = 0.8 + rnd() * 0.7, p = rnd() < 0.4;
    const inWheat = Math.abs(x) < 12.5 && z > -30, inSide = Math.abs(x) < 30.5 && z > -10, fairSpot = Math.hypot(x + 19, z + 17) < 8 || (x > 8 && x < 30.5 && z > -26.5) || (x < -28.5 && x > -64 && z > -24.5) || (x > 24 && z > -27) || (Math.abs(x) < 26 && z < -25.5);
    if (!inWheat && !inSide && !fairSpot) tree(x, z, s, p);
  }
  for (const [x, z] of [[-13, 10], [-18, 11.5], [-25, 10.2], [30, 18.5], [38, 19]]) tree(x, z, 0.95, x % 2 === 0);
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

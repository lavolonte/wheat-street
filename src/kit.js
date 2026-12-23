import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
const P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);

// Glues simple coloured shapes into one mesh, so a whole barn is a single draw call.
export class Kit {
  parts = [];
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(M.makeScale(sx, sy, sz));
    g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), ONE));
    g.computeBoundingBox();
    const { min, max } = g.boundingBox, pos = g.attributes.position, c = new THREE.Color(color);
    const col = new Float32Array(pos.count * 3), H = Math.max(0.001, max.y - min.y);
    for (let i = 0; i < pos.count; i++) {           // soft bottom-to-top shading
      const s = 0.8 + 0.24 * (pos.getY(i) - min.y) / H;
      col.set([c.r * s, c.g * s, c.b * s], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.deleteAttribute('uv');
    this.parts.push(g);
    return this;
  }
  box(w, h, d, c, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz); }
  soft(w, h, d, r, c, x, y, z, rx, ry, rz) { return this.add(new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z, rx, ry, rz); }
  cyl(r1, r2, h, c, x, y, z, rx, ry, rz, n = 12) { return this.add(new THREE.CylinderGeometry(r1, r2, h, n), c, x, y, z, rx, ry, rz); }
  ball(r, c, x, y, z, sx = 1, sy = 1, sz = 1, n = 12) { return this.add(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), c, x, y, z, 0, 0, 0, sx, sy, sz); }
  geo() { return mergeGeometries(this.parts); }
  mesh(cast = true, receive = false) {
    const m = new THREE.Mesh(this.geo(), mat);
    m.castShadow = cast; m.receiveShadow = receive;
    return m;
  }
}
export const kit = () => new Kit();

export function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
export function texture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

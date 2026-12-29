// The four builders as small 3D figures: owl "Plan", beaver "Frame", woodpecker "Detail", jellyfish "Lift".
import * as THREE from "three";

const mat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: false });
type V = [number, number, number];
function add(to: THREE.Object3D, geo: THREE.BufferGeometry, color: number, at: V, scale: V = [1, 1, 1], rot: V = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(...at);
  m.scale.set(...scale);
  m.rotation.set(...rot);
  m.castShadow = true;
  to.add(m);
  return m;
}
const ball = (r: number) => new THREE.SphereGeometry(r, 18, 14);
const cone = (r: number, h: number) => new THREE.ConeGeometry(r, h, 14);
const rod = (r: number, h: number) => new THREE.CylinderGeometry(r, r, h, 8);

function eyes(g: THREE.Object3D, y: number, z: number, gap: number, r = 0.15) {
  for (const x of [-gap, gap]) {
    add(g, ball(r), 0xffffff, [x, y, z]);
    add(g, ball(r * 0.55), 0x14213d, [x, y, z + r * 0.72]);
  }
}

export type Pet = { root: THREE.Group; tool?: THREE.Object3D; wings: THREE.Object3D[] };
export const NAMES = ["Plan", "Frame", "Detail", "Lift"];

function owl(): Pet {
  const root = new THREE.Group();
  add(root, ball(0.55), 0xc8744a, [0, 0.62, 0], [1, 1.15, 0.9]);
  add(root, ball(0.4), 0xf4dcc0, [0, 0.5, 0.24], [0.95, 1.05, 0.7]);
  eyes(root, 0.92, 0.42, 0.2, 0.18);
  add(root, cone(0.09, 0.2), 0xf2b134, [0, 0.74, 0.56], [1, 1, 1], [Math.PI / 1.7, 0, 0]);
  for (const s of [-1, 1]) add(root, cone(0.13, 0.34), 0xc8744a, [s * 0.34, 1.27, 0], [1, 1, 1], [0, 0, -s * 0.35]);
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.48, 0.7, 0);
    add(w, ball(0.34), 0xa85d38, [s * 0.2, -0.05, 0], [1.15, 0.5, 0.25]);
    root.add(w);
    return w;
  });
  return { root, wings };
}

function beaver(): Pet {
  const root = new THREE.Group();
  add(root, ball(0.5), 0x8a6245, [0, 0.55, 0], [1, 1.1, 0.95]);
  add(root, ball(0.33), 0xd9b99b, [0, 0.45, 0.25], [1, 1.1, 0.7]);
  add(root, ball(0.4), 0x8a6245, [0, 1.15, 0.06]);
  add(root, ball(0.2), 0xd9b99b, [0, 1.04, 0.38], [1.2, 0.8, 0.8]);
  add(root, ball(0.07), 0x14213d, [0, 1.11, 0.55]);
  add(root, new THREE.BoxGeometry(0.17, 0.15, 0.05), 0xffffff, [0, 0.89, 0.49]);
  eyes(root, 1.25, 0.34, 0.15, 0.11);
  add(root, new THREE.SphereGeometry(0.38, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xf2b134, [0, 1.38, 0.02]);
  add(root, new THREE.CylinderGeometry(0.47, 0.47, 0.07, 20), 0xf2b134, [0, 1.39, 0.02]);
  add(root, ball(0.4), 0x6b4a35, [0, 0.2, -0.6], [0.8, 0.22, 1.2]);
  const tool = new THREE.Group();
  tool.position.set(0.46, 0.7, 0.2);
  add(tool, rod(0.05, 0.6), 0xb9854f, [0, 0.25, 0.1]);
  add(tool, new THREE.BoxGeometry(0.18, 0.18, 0.42), 0x56657f, [0, 0.56, 0.1]);
  root.add(tool);
  return { root, tool, wings: [] };
}

function pecker(): Pet {
  const root = new THREE.Group();
  add(root, ball(0.4), 0x26345a, [0, 0.6, 0], [0.95, 1.35, 0.9]);
  add(root, ball(0.27), 0xf5f5f0, [0, 0.55, 0.2], [0.95, 1.35, 0.8]);
  const head = new THREE.Group();
  head.position.set(0, 1.2, 0.04);
  add(head, ball(0.33), 0xf5f5f0, [0, 0, 0]);
  add(head, cone(0.2, 0.5), 0xe2483d, [0, 0.36, -0.08], [0.7, 1, 1], [-0.5, 0, 0]);
  add(head, cone(0.09, 0.55), 0x8d98b5, [0, -0.04, 0.52], [1, 1, 1], [Math.PI / 2, 0, 0]);
  eyes(head, 0.06, 0.27, 0.13, 0.1);
  root.add(head);
  add(root, cone(0.18, 0.6), 0x1b2644, [0, 0.25, -0.42], [1, 1, 0.45], [-2.3, 0, 0]);
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group();
    w.position.set(s * 0.36, 0.75, 0);
    add(w, ball(0.3), 0x3d5590, [s * 0.1, -0.1, -0.04], [0.55, 1.1, 0.85]);
    root.add(w);
    return w;
  });
  return { root, tool: head, wings };
}

function jelly(): Pet {
  const root = new THREE.Group();
  add(root, new THREE.SphereGeometry(0.55, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0x8f7ae5, [0, 0.72, 0], [1, 1.15, 1]);
  add(root, new THREE.CylinderGeometry(0.55, 0.47, 0.14, 24), 0x8f7ae5, [0, 0.66, 0]);
  eyes(root, 0.92, 0.46, 0.17, 0.13);
  const wings = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    const t = new THREE.Group();
    t.position.set(Math.cos(a) * 0.32, 0.62, Math.sin(a) * 0.32);
    for (let k = 0; k < 4; k++) add(t, ball(0.09 - k * 0.012), 0xa996f2, [Math.sin(k * 1.8) * 0.05, -0.1 - k * 0.14, 0]);
    root.add(t);
    return t;
  });
  return { root, wings };
}

export const makePets = () => [owl(), beaver(), pecker(), jelly()];

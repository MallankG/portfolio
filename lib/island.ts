// The island: one plot per stop on the page. Each plot is a list of parts that the four pets
// carry from a pile and fix in place; how far along each part is depends only on the scroll.
import * as THREE from "three";
import { makePets } from "./pets";

const C = {
  cream: 0xfff3e0, sand: 0xf1e2bd, grass: 0x9fd67f, soil: 0xbf8456, rock: 0x9a6a47, wood: 0x9b6a43, leaf: 0x55a862, leaf2: 0x76c270,
  coral: 0xff6f59, blush: 0xffd3c9, violet: 0x6272e6, lilac: 0xbcc5ff, sun: 0xffcd4d, butter: 0xffe7a3, teal: 0x3fc1a8, mint: 0xbdf0e5,
  navy: 0x1d3352, white: 0xffffff, red: 0xe2483d, sky: 0x8fd0ee,
};
type V = [number, number, number];
type Part = { mesh: THREE.Object3D; home: THREE.Vector3 };
type Plot = { group: THREE.Group; parts: Part[]; centre: THREE.Vector3; face: number; view: { dist: number; height: number; look: number } };

const mats = new Map<number, THREE.MeshStandardMaterial>();
const mat = (color: number) => mats.get(color) ?? mats.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.82, flatShading: true })).get(color)!;
function mesh(geo: THREE.BufferGeometry, color: number) {
  const m = new THREE.Mesh(geo, mat(color));
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** The little kit each building is made from. y is the bottom of the piece. */
function kit(parts: Part[], group: THREE.Group, load: (url: string) => THREE.Texture) {
  const put = (o: THREE.Object3D, x: number, y: number, z: number) => {
    o.position.set(x, y, z);
    group.add(o);
    parts.push({ mesh: o, home: o.position.clone() });
    return o;
  };
  return {
    box: (w: number, h: number, d: number, color: number, [x, y, z]: V) => put(mesh(new THREE.BoxGeometry(w, h, d), color), x, y + h / 2, z),
    cyl: (r: number, h: number, color: number, [x, y, z]: V, top = r, sides = 16) => put(mesh(new THREE.CylinderGeometry(top, r, h, sides), color), x, y + h / 2, z),
    cone: (r: number, h: number, color: number, [x, y, z]: V, sides = 16) => put(mesh(new THREE.ConeGeometry(r, h, sides), color), x, y + h / 2, z),
    ball: (r: number, color: number, [x, y, z]: V) => put(mesh(new THREE.IcosahedronGeometry(r, 1), color), x, y + r, z),
    rod: (from: V, to: V, color: number, r = 0.07) => {
      const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
      const m = mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 6), color);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      const c = a.add(b).multiplyScalar(0.5);
      return put(m, c.x, c.y, c.z);
    },
    /** A framed screen showing a picture from the project. */
    screen: (url: string, w: number, h: number, [x, y, z]: V) => {
      const g = new THREE.Group();
      const frame = mesh(new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.25), C.navy);
      const picture = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: load(url), toneMapped: false }));
      picture.position.z = 0.14;
      g.add(frame, picture);
      return put(g, x, y + h / 2, z);
    },
  };
}
type Kit = ReturnType<typeof kit>;
export type Shots = { scrollxiv: string; agentwidget: string; relay: string };

/** The buildings, in the order of the stops on the page. */
function buildings(shots: Shots): ((k: Kit) => void)[] {
  return [
    // 0 base camp: a tent and a signpost
    (k) => {
      k.box(5, 0.3, 4, C.sand, [0, 0, 0]);
      k.cone(1.7, 2, C.coral, [-0.9, 0.3, -0.4], 4);
      k.box(0.25, 1.8, 0.25, C.wood, [1.6, 0.3, 0.6]);
      k.box(1.7, 0.45, 0.15, C.cream, [1.6, 1.55, 0.75]);
      k.box(1.4, 0.45, 0.15, C.sun, [1.7, 0.95, 0.75]);
      k.box(0.8, 0.7, 0.8, C.wood, [0.4, 0.3, 1.2]);
    },
    // school
    (k) => {
      k.box(6, 0.4, 4.4, C.sand, [0, 0, 0]);
      k.box(5.4, 0.3, 3.4, C.cream, [0, 0.4, -0.4]);
      k.box(4.6, 2.3, 2, C.butter, [0, 0.7, -0.9]);
      [-1.8, -0.6, 0.6, 1.8].forEach((x) => k.cyl(0.22, 2.3, C.white, [x, 0.7, 0.5]));
      k.box(5.2, 0.4, 3.2, C.violet, [0, 3, -0.3]);
      k.box(1.5, 1.4, 1.5, C.cream, [0, 3.4, -0.6]);
      k.cyl(0.45, 0.1, C.navy, [0, 3.95, 0.2]);
      k.cone(1.3, 1.1, C.violet, [0, 4.8, -0.6], 4);
    },
    // internships: a market desk and a sound studio
    (k) => {
      k.box(6.4, 0.4, 4.4, C.lilac, [0, 0, 0]);
      k.box(2.6, 2.6, 2.2, C.white, [-1.6, 0.4, -0.8]);
      k.box(2.9, 0.3, 2.5, C.navy, [-1.6, 3, -0.8]);
      [0.6, 1.1, 0.9, 1.7].forEach((h, i) => k.box(0.35, h, 0.3, i === 3 ? C.coral : C.teal, [-2.4 + i * 0.55, 0.8, 0.45]));
      k.box(2.4, 2, 2.2, C.blush, [1.7, 0.4, -0.8]);
      k.cyl(1.2, 0.5, C.coral, [1.7, 2.4, -0.8], 0.8);
      [0.35, 0.8, 1.25, 0.8, 0.35].forEach((h, i) => k.box(0.22, h, 0.2, C.violet, [0.9 + i * 0.4, 1.4 - h / 2, 0.4]));
    },
    // what I do now: the help desk and the lab
    (k) => {
      k.box(6.4, 0.4, 4.4, C.butter, [0, 0, 0]);
      k.box(2.6, 1, 1.1, C.wood, [-1.6, 0.4, 0.5]);
      k.box(1.1, 0.75, 0.15, C.navy, [-1.6, 1.4, 0.4]);
      k.box(2.8, 1.8, 0.2, C.white, [-1.6, 1.6, -1.2]);
      k.box(0.2, 1.2, 0.2, C.navy, [-1.6, 0.4, -1.2]);
      k.box(2.5, 2.2, 2.2, C.mint, [1.6, 0.4, -0.7]);
      k.cone(1.9, 1.2, C.teal, [1.6, 2.6, -0.7], 4);
      k.cone(0.6, 1.1, C.coral, [1.1, 0.4, 1.3]);
      k.cyl(0.14, 0.5, C.white, [1.1, 1.4, 1.3]);
      k.ball(0.35, C.violet, [2.3, 0.4, 1.3]);
    },
    // LatencyEngine: a tall rack tower
    (k) => {
      k.box(4.4, 0.5, 4, C.lilac, [0, 0, 0]);
      [0, 1, 2, 3, 4].forEach((i) => {
        k.box(2.6 - i * 0.18, 0.8, 2.4 - i * 0.18, i % 2 ? C.violet : C.navy, [0, 0.5 + i * 0.95, 0]);
        k.box(1.7 - i * 0.15, 0.16, 0.1, i % 2 ? C.butter : C.teal, [0, 0.85 + i * 0.95, 1.22 - i * 0.09]);
      });
      k.cyl(0.12, 1.6, C.cream, [0, 5.25, 0]);
      k.ball(0.34, C.sun, [0, 6.8, 0]);
      k.cyl(0.55, 1.6, C.coral, [2.6, 0, 0.8]);
      k.cyl(0.55, 1.0, C.sun, [-2.6, 0, 1]);
    },
    // ScrollXiv: a reading hall with a big screen
    (k) => {
      k.box(6, 0.4, 4.4, C.sand, [0, 0, 0]);
      k.box(5.2, 1.3, 2.4, C.teal, [0, 0.4, -0.8]);
      k.cyl(1.25, 1.1, C.mint, [0, 1.7, -0.9]);
      k.ball(1.0, C.teal, [0, 2.3, -0.9]);
      k.box(0.3, 1.2, 0.3, C.navy, [-1.7, 0.4, 1]);
      k.box(0.3, 1.2, 0.3, C.navy, [1.7, 0.4, 1]);
      k.screen(shots.scrollxiv, 4.6, 2.44, [0, 1.6, 1.1]);
      [-2.5, -2.1, 2.3].forEach((x, i) => k.box(0.35, 0.9 + i * 0.2, 0.7, [C.coral, C.sun, C.violet][i], [x, 0.4, 1.4]));
    },
    // Trojan Connect: a campus hall
    (k) => {
      k.box(6, 0.35, 4.6, C.cream, [0, 0, 0]);
      k.box(5.2, 0.3, 3.8, C.sand, [0, 0.35, 0]);
      k.box(4.4, 2.2, 2.2, C.blush, [0, 0.65, -0.6]);
      [-1.9, -0.95, 0, 0.95, 1.9].forEach((x) => k.cyl(0.22, 2.2, C.white, [x, 0.65, 1.1]));
      k.box(5, 0.45, 3.6, C.coral, [0, 2.85, 0.1]);
      k.cone(2.6, 1.3, C.coral, [0, 3.3, 0.1], 4);
      k.cyl(0.08, 1.3, C.navy, [0, 4.4, 0.1]);
      k.box(1, 0.6, 0.08, C.sun, [0.55, 5.0, 0.1]);
    },
    // TraceLayer: accounts joined by money paths
    (k) => {
      k.cyl(3.4, 0.35, C.navy, [0, 0, 0], 3.4, 32);
      const posts: V[] = [[-2.2, 1.4, 0.8], [-0.8, 2.6, -1.4], [0.4, 1.7, 1.6], [1.9, 3.1, -0.6], [2.3, 1.2, 1.1], [0, 3.7, 0]];
      posts.forEach(([x, y, z]) => k.cyl(0.14, y, C.lilac, [x, 0.35, z]));
      posts.forEach(([x, y, z], i) => k.ball(i === 5 ? 0.62 : 0.4, i === 5 ? C.red : C.sun, [x, y + 0.1, z]));
      [[0, 1], [1, 5], [5, 3], [0, 2], [2, 5], [3, 4]].forEach(([a, b]) => {
        const p = posts[a], q = posts[b];
        k.rod([p[0], p[1] + 0.5, p[2]], [q[0], q[1] + 0.5, q[2]], a === 5 || b === 5 ? C.coral : C.mint);
      });
    },
    // AgentWidget: a control hut with a screen and three small watchers
    (k) => {
      k.box(5.6, 0.4, 4.4, C.butter, [0, 0, 0]);
      k.box(3.6, 2.4, 2, C.sun, [-0.6, 0.4, -0.9]);
      k.box(4.2, 0.4, 2.6, C.navy, [-0.6, 2.8, -0.9]);
      k.screen(shots.agentwidget, 2.9, 2.62, [-0.7, 0.55, 0.25]);
      [C.coral, C.teal, C.violet].forEach((c, i) => {
        k.cyl(0.42, 0.5, C.cream, [1.9, 0.4, -1.1 + i * 1.2]);
        k.ball(0.38, c, [1.9, 0.9, -1.1 + i * 1.2]);
      });
    },
    // Relay: a clinic
    (k) => {
      k.box(6, 0.4, 4.4, C.mint, [0, 0, 0]);
      k.box(4.6, 1.8, 2.6, C.white, [0, 0.4, -0.7]);
      k.box(3, 1.4, 2.2, C.white, [0, 2.2, -0.8]);
      k.box(3.4, 0.3, 2.6, C.teal, [0, 3.6, -0.8]);
      k.box(0.3, 1.1, 0.2, C.red, [0, 2.35, 0.4]);
      k.box(1.1, 0.3, 0.2, C.red, [0, 2.75, 0.4]);
      k.screen(shots.relay, 3.4, 1.91, [0, 0.45, 0.85]);
    },
    // the dock: one crate for every other project
    (k) => {
      k.box(6.5, 0.3, 4.5, C.wood, [0, 0, 0]);
      const colours = [C.coral, C.sun, C.teal, C.violet, C.lilac, C.mint, C.blush, C.butter, C.sky];
      colours.forEach((c, i) => {
        const row = i < 5 ? 0 : i < 8 ? 1 : 2, col = i - [0, 5, 8][row];
        k.box(1.05, 0.95, 1.2, c, [-2.4 + col * 1.2 + row * 0.6, 0.3 + row * 0.96, 0]);
      });
    },
    // the lighthouse: research and wins
    (k) => {
      k.cyl(2.4, 0.5, C.rock, [0, 0, 0], 2.1, 9);
      [0, 1, 2, 3].forEach((i) => k.cyl(1.25 - i * 0.14, 1.15, i % 2 ? C.coral : C.white, [0, 0.5 + i * 1.15, 0], 1.11 - i * 0.14));
      k.cyl(1.1, 0.2, C.navy, [0, 5.1, 0]);
      k.cyl(0.6, 0.8, C.butter, [0, 5.3, 0]);
      k.cone(0.95, 0.8, C.navy, [0, 6.1, 0]);
    },
    // leadership: a podium and pennants
    (k) => {
      k.cyl(3.2, 0.35, C.blush, [0, 0, 0], 3.2, 32);
      k.box(1.5, 1.6, 1.4, C.sun, [0, 0.35, 0]);
      k.box(1.5, 1.1, 1.4, C.lilac, [-1.55, 0.35, 0]);
      k.box(1.5, 0.7, 1.4, C.coral, [1.55, 0.35, 0]);
      k.ball(0.4, C.butter, [0, 1.95, 0]);
      [[-2.3, C.violet], [0, C.coral], [2.3, C.teal]].forEach(([x, c]) => {
        k.cyl(0.08, 3.4, C.navy, [x, 0.35, -1.6]);
        k.box(1, 0.65, 0.08, c, [x + 0.55, 3, -1.6]);
      });
    },
    // off the clock: a mountain to hike, a goal and a ball, a little stage
    (k) => {
      k.cyl(4, 0.3, C.grass, [0, 0, 0], 4, 32);
      k.cone(2.2, 3.8, C.rock, [-1.1, 0.3, -1.4], 7);
      k.cone(0.74, 1.3, C.white, [-1.1, 2.8, -1.4], 7);
      k.cone(1.4, 2.3, C.soil, [0.6, 0.3, -2], 6);
      [[-0.2, 0.4], [-0.6, 0.1], [-0.8, -0.3]].forEach(([x, z]) => k.cyl(0.2, 0.12, C.cream, [x, 0.3, z]));
      k.rod([1.3, 0.3, -0.4], [1.3, 1.9, -0.4], C.white, 0.1);
      k.rod([3.2, 0.3, -0.4], [3.2, 1.9, -0.4], C.white, 0.1);
      k.rod([1.3, 1.9, -0.4], [3.2, 1.9, -0.4], C.white, 0.1);
      k.ball(0.42, C.white, [2.2, 0.3, 0.7]);
      k.box(3, 0.45, 1.6, C.violet, [-1.7, 0.3, 1.5]);
      k.box(0.7, 1.1, 0.6, C.navy, [-2.8, 0.75, 1.3]);
      k.box(0.7, 1.1, 0.6, C.navy, [-0.6, 0.75, 1.3]);
      k.ball(0.38, C.coral, [-1.7, 0.75, 1.6]);
      k.rod([-1.55, 1.3, 1.7], [-1.0, 2.2, 1.7], C.wood, 0.09);
    },
    // the middle of the island: a flag, to finish
    (k) => {
      k.cyl(2.6, 0.45, C.cream, [0, 0, 0], 2.3, 24);
      k.cyl(1.6, 0.4, C.sand, [0, 0.45, 0], 1.45, 24);
      k.cyl(0.14, 4.6, C.navy, [0, 0.85, 0]);
      k.box(2.4, 1.4, 0.12, C.coral, [1.25, 3.9, 0]);
      k.ball(0.26, C.sun, [0, 5.45, 0]);
    },
  ];
}

const RING = 25;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The camera flies to the next stop first, so most of the building happens in full view. */
export const travel = (s: number) => {
  const i = Math.floor(s), f = smooth(clamp((s - i - 0.3) / 0.42));
  return { from: i, to: i + 1, f };
};

export function createIsland(canvas: HTMLCanvasElement, shots: Shots, onPick: (stop: number) => void) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 400);
  const sun = new THREE.DirectionalLight(0xfff1d8, 2.1);
  sun.position.set(18, 34, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 120 });
  sun.shadow.bias = -0.0004;
  scene.add(new THREE.HemisphereLight(0xdff2ff, 0x8a7a5a, 1.5), sun);

  // ground: grass over soil, a beach ring, the sea, a path to every plot, trees and clouds
  const slab = (r: number, h: number, y: number, color: number, top = r) => {
    const m = mesh(new THREE.CylinderGeometry(top, r, h, 48), color);
    m.position.y = y - h / 2;
    m.castShadow = false;
    scene.add(m);
    return m;
  };
  slab(33, 0.6, 0, C.grass);
  slab(34.8, 0.7, -0.45, C.sand);
  slab(27, 4, -1.1, C.rock, 34);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(160, 64), new THREE.MeshStandardMaterial({ color: C.sky, roughness: 0.4 }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -3.4;
  sea.receiveShadow = true;
  scene.add(sea);

  const makers = buildings(shots);
  const END = makers.length - 1; // the flag in the middle; every other plot is on the ring
  const angle = (i: number) => (i / END) * Math.PI * 2;
  const loader = new THREE.TextureLoader();
  const textures: THREE.Texture[] = [];
  const load = (url: string) => {
    const t = loader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    textures.push(t);
    return t;
  };
  const plots: Plot[] = makers.map((make, i) => {
    const centre = i === END ? new THREE.Vector3() : new THREE.Vector3(Math.sin(angle(i)) * RING, 0, Math.cos(angle(i)) * RING);
    const face = i === END ? 0 : angle(i);
    const group = new THREE.Group();
    group.position.copy(centre);
    group.rotation.y = face;
    group.userData.stop = i;
    scene.add(group);
    const parts: Part[] = [];
    make(kit(parts, group, load));
    // a bare plot shows where something will go up
    const pad = mesh(new THREE.CylinderGeometry(3.9, 3.9, 0.12, 32), C.sand);
    pad.position.set(centre.x, 0.02, centre.z);
    pad.castShadow = false;
    scene.add(pad);
    if (i < END) {
      for (let k = 1; k < 13; k++) {
        const stone = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 8), C.cream);
        stone.position.set(centre.x * (k / 13), 0.03, centre.z * (k / 13));
        stone.castShadow = false;
        scene.add(stone);
      }
    }
    return { group, parts, centre, face, view: { dist: 19, height: 9.5, look: 2.4 } };
  });
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) {
    const a = rnd() * Math.PI * 2, r = 6 + rnd() * 25;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    // keep plots, paths and camera sight lines clear
    if (plots.some((p) => Math.hypot(p.centre.x - x, p.centre.z - z) < 6)) continue;
    const off = Math.abs((((a / (Math.PI * 2)) * END) % 1) - 0.5);
    if (off > 0.34 || r > 29) continue;
    const s = 0.6 + rnd() * 0.7;
    const trunk = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.9, 6), C.wood);
    trunk.position.set(x, 0.45 * s, z);
    trunk.scale.setScalar(s);
    const crown = mesh(new THREE.IcosahedronGeometry(0.85, 0), rnd() < 0.5 ? C.leaf : C.leaf2);
    crown.position.set(x, 1.45 * s, z);
    crown.scale.setScalar(s);
    scene.add(trunk, crown);
  }
  const clouds = Array.from({ length: 7 }, (_, i) => {
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const puff = mesh(new THREE.IcosahedronGeometry(1.3 - Math.abs(k - 1.5) * 0.3, 1), C.white);
      puff.position.set(k * 1.4, rnd() * 0.4, rnd());
      puff.castShadow = false;
      g.add(puff);
    }
    g.position.set(-60 + i * 19, -0.5 + rnd() * 2, -46 - rnd() * 30);
    scene.add(g);
    return g;
  });

  const pets = makePets();
  pets.forEach((p, i) => {
    p.root.scale.setScalar(1.15);
    p.root.position.set(plots[0].centre.x + i * 1.4 - 2, 0, plots[0].centre.z + 3);
    scene.add(p.root);
  });
  const fireworks = Array.from({ length: 70 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), new THREE.MeshBasicMaterial({ color: [C.coral, C.sun, C.teal, C.violet][i % 4] }));
    scene.add(m);
    return m;
  });

  let width = 1, height = 1;
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // the panel covers the left side (or the bottom on a phone), so the island is framed in what is left
    if (width > 860) camera.setViewOffset(width, height, -Math.min(width * 0.21, 270), 0, width, height);
    else camera.setViewOffset(width, height, 0, height * 0.2, width, height);
    camera.updateProjectionMatrix();
  };
  resize();

  const tmp = new THREE.Vector3();
  const cameraFor = (i: number) => {
    const plot = plots[i];
    const wide = i === 0 || i === END;
    const zoom = width > 860 ? 1 : Math.max(1.15, 0.9 / camera.aspect);
    const dist = (wide ? (i ? 70 : 46) : plot.view.dist) * zoom;
    const high = (wide ? (i ? 40 : 24) : plot.view.height) * zoom;
    const a = i === END ? angle(END - 1) + 0.35 : plot.face;
    const look = i === 0 ? plot.centre.clone().multiplyScalar(0.6) : plot.centre.clone();
    look.y = wide ? 0.5 : plot.view.look;
    return { look, pos: new THREE.Vector3(look.x + Math.sin(a) * dist, high, look.z + Math.cos(a) * dist), a };
  };

  /** Where part `n` of a plot is, and which pet has it, when the plot is `p` built. */
  const place = (plot: Plot, p: number, work: ({ pos: THREE.Vector3; hammer: boolean } | undefined)[]) => {
    const rounds = Math.ceil(plot.parts.length / 4);
    plot.parts.forEach(({ mesh: m, home }, n) => {
      const lane = n % 4, slot = Math.floor(n / 4);
      // lanes are a little out of step so the four do not move as one
      const t = clamp((p * (rounds + 0.3) - slot - lane * 0.1) / 1);
      m.visible = t > 0.001;
      const pile = tmp.set((lane - 1.5) * 2.6, 0.6, 4.2);
      const f = smooth(clamp(t / 0.72));
      m.position.lerpVectors(pile, home, f);
      m.position.y += Math.sin(f * Math.PI) * 2.2;
      const land = t > 0.72 && t < 1 ? Math.sin(((t - 0.72) / 0.28) * Math.PI) : 0;
      m.scale.set(1 + land * 0.1, 1 - land * 0.16, 1 + land * 0.1).multiplyScalar(0.5 + 0.5 * Math.min(1, t * 4));
      if (t > 0 && t < 1) {
        const carrying = t < 0.72;
        const spot = carrying
          ? new THREE.Vector3(m.position.x, m.position.y - 0.4, m.position.z + 1.5)
          : new THREE.Vector3(home.x + (lane < 2 ? -1.2 : 1.2), Math.max(0, home.y - 0.9), home.z + 1.4);
        work[lane] = { pos: plot.group.localToWorld(spot), hammer: !carrying };
      }
    });
  };

  const look = new THREE.Vector3(), eye = new THREE.Vector3();
  let first = true, last = performance.now();
  let drift = { x: 0, y: 0 };
  const render = (s: number, intro: number, instant: boolean) => {
    const now = performance.now(), time = now / 1000;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const ease = first || instant ? 1 : 1 - Math.exp(-dt * 7);
    const { from, to, f } = travel(s);
    const a = cameraFor(Math.min(END, from)), b = cameraFor(Math.min(END, to));
    const goalLook = a.look.lerp(b.look, f), goalEye = a.pos.lerp(b.pos, f);
    goalEye.y += Math.sin(f * Math.PI) * 6; // rise while flying between plots
    goalEye.x += drift.x * 1.6;
    goalEye.y += drift.y * 1.0;
    look.lerp(goalLook, ease);
    eye.lerp(goalEye, ease);
    camera.position.copy(eye);
    camera.lookAt(look);

    const work: ({ pos: THREE.Vector3; hammer: boolean } | undefined)[] = [undefined, undefined, undefined, undefined];
    let current = 0;
    plots.forEach((plot, i) => {
      // done by the time the page reaches the stop
      const p = instant ? 1 : i === 0 ? intro : clamp((s - (i - 1) - 0.52) / 0.46);
      if (p > 0) current = i;
      plot.group.updateMatrixWorld();
      place(plot, p, p > 0 && p < 1 ? work : [undefined, undefined, undefined, undefined]);
    });

    const plot = plots[current];
    pets.forEach((pet, i) => {
      const job = work[i];
      let goal: THREE.Vector3;
      if (job) goal = job.pos;
      else {
        // waiting: each one pottering about the newest building in its own way
        const phase = time * (0.35 + i * 0.07) + i * 1.7;
        // to the sides, so the building they just made stays in view
        const wide = width > 860 ? 1 : 0.82;
        const x = [-4.4, -3.4, 3.5, 4.4][i] * wide + Math.sin(phase) * 0.5;
        const y = i === 1 ? 0 : i === 0 ? 3.6 + Math.sin(time * 1.4) * 0.4 : i === 2 ? 1.9 + Math.abs(Math.sin(time * 3)) * 0.5 : 3 + Math.sin(time * 2) * 0.55;
        goal = plot.group.localToWorld(new THREE.Vector3(x, y, (i === 1 ? 3.4 : 2.6) + Math.cos(phase) * 0.5));
      }
      const before = pet.root.position.clone();
      pet.root.position.lerp(goal, first || instant ? 1 : 1 - Math.exp(-dt * (job ? 11 : 3)));
      const moved = pet.root.position.clone().sub(before);
      const toCamera = Math.atan2(camera.position.x - pet.root.position.x, camera.position.z - pet.root.position.z);
      const heading = moved.lengthSq() > 0.02 && !job ? Math.atan2(moved.x, moved.z) : job?.hammer ? toCamera + (i < 2 ? 0.7 : -0.7) : toCamera;
      pet.root.rotation.y += Math.atan2(Math.sin(heading - pet.root.rotation.y), Math.cos(heading - pet.root.rotation.y)) * Math.min(1, dt * 9);
      pet.root.rotation.z = i === 3 ? Math.sin(time * 1.7) * 0.12 : 0;
      if (i === 3) pet.root.scale.set(1.15, 1.15 * (1 + Math.sin(time * 4) * 0.07), 1.15);
      if (pet.tool) pet.tool.rotation.x = job?.hammer ? Math.abs(Math.sin(time * 13 + i)) * 1.1 - 0.2 : 0;
      const flap = pet.root.position.y > 0.5 || job ? Math.sin(time * (i === 2 ? 22 : 11)) : Math.sin(time * 2) * 0.2;
      pet.wings.forEach((w, k) => {
        if (i === 3) w.rotation.x = Math.sin(time * 3 + k) * 0.35;
        else w.rotation.z = (k ? 1 : -1) * flap * 0.7;
      });
    });

    const party = !instant && s > END - 0.05;
    fireworks.forEach((m, i) => {
      m.visible = party;
      if (!party) return;
      const burst = i % 5, age = (time * 0.6 + burst * 0.21) % 1, a1 = i * 2.4, up = ((i * 7) % 10) / 10 - 0.3;
      const r = age * 4.2;
      m.position.set((burst - 2) * 4 + Math.cos(a1) * r, 9 + (burst % 2) * 2 + up * r - age * age * 3, Math.sin(a1) * r);
      m.scale.setScalar(1 - age);
    });
    clouds.forEach((c, i) => (c.position.x = ((c.position.x + 60 + dt * (0.5 + i * 0.07)) % 130) - 60));
    renderer.render(scene, camera);
    first = false;
  };

  // click a building to fly to it
  const ray = new THREE.Raycaster();
  const hit = (e: PointerEvent | MouseEvent) => {
    ray.setFromCamera(new THREE.Vector2((e.clientX / width) * 2 - 1, -(e.clientY / height) * 2 + 1), camera);
    const found = ray.intersectObjects(plots.map((p) => p.group), true).find((h) => {
      let o: THREE.Object3D | null = h.object;
      while (o) { if (!o.visible) return false; o = o.parent; }
      return true;
    });
    let o: THREE.Object3D | null = found?.object ?? null;
    while (o && o.userData.stop === undefined) o = o.parent;
    return o?.userData.stop as number | undefined;
  };
  const click = (e: MouseEvent) => { const stop = hit(e); if (stop !== undefined) onPick(stop); };
  const move = (e: PointerEvent) => {
    drift = { x: e.clientX / width - 0.5, y: e.clientY / height - 0.5 };
    canvas.style.cursor = hit(e) !== undefined ? "pointer" : "default";
  };
  canvas.addEventListener("click", click);
  canvas.addEventListener("pointermove", move);

  return {
    render,
    resize,
    dispose: () => {
      canvas.removeEventListener("click", click);
      canvas.removeEventListener("pointermove", move);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      });
      textures.forEach((t) => t.dispose());
      mats.clear();
      renderer.dispose();
    },
  };
}

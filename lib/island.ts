// A flat, side-on island. Each stop on the page has a plot; a plot is a list of parts that the four
// pets carry from a pile and fix in place. How far along each part is depends only on the scroll.
import { pet } from "./crew";
import type { Pet } from "./projects";

const C = {
  cream: "#fff3e0", sand: "#f1e2bd", grass: "#8fce72", soil: "#b97c50", deep: "#9a6340", wood: "#9b6a43", leaf: "#4f9f5c", leaf2: "#72bd6c",
  coral: "#ff6f59", blush: "#ffd3c9", violet: "#6272e6", lilac: "#bcc5ff", sun: "#ffcd4d", butter: "#ffe7a3", teal: "#3fc1a8", mint: "#bdf0e5",
  navy: "#1d3352", white: "#ffffff", red: "#e2483d", rock: "#8a8fa8",
};
const CREW: Pet[] = ["owl", "beaver", "pecker", "jelly"];
const GAP = 900; // distance between two plots
export type Shots = { scrollxiv: string; agentwidget: string; relay: string };

type Part = { svg: string; x: number; y: number };
const INK = `stroke="${C.navy}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** Shapes are placed by their centre line `x` and the height of their foot above the ground. */
const box = (x: number, y: number, w: number, h: number, fill: string, r = 6): Part => ({ svg: `<rect x="${x - w / 2}" y="${-y - h}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${INK}/>`, x, y: -y - h / 2 });
const tri = (x: number, y: number, w: number, h: number, fill: string): Part => ({ svg: `<path d="M${x - w / 2} ${-y}L${x} ${-y - h}L${x + w / 2} ${-y}z" fill="${fill}" ${INK}/>`, x, y: -y - h / 2 });
const ball = (x: number, y: number, r: number, fill: string): Part => ({ svg: `<circle cx="${x}" cy="${-y - r}" r="${r}" fill="${fill}" ${INK}/>`, x, y: -y - r });
const dome = (x: number, y: number, r: number, fill: string): Part => ({ svg: `<path d="M${x - r} ${-y}a${r} ${r} 0 0 1 ${r * 2} 0z" fill="${fill}" ${INK}/>`, x, y: -y - r / 2 });
const rod = (x1: number, y1: number, x2: number, y2: number, color: string, w = 8): Part => ({ svg: `<path d="M${x1} ${-y1}L${x2} ${-y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`, x: (x1 + x2) / 2, y: -(y1 + y2) / 2 });
const screen = (url: string, x: number, y: number, w: number, h: number): Part => ({
  svg: `<rect x="${x - w / 2 - 9}" y="${-y - h - 9}" width="${w + 18}" height="${h + 18}" rx="10" fill="${C.navy}"/><image href="${url}" x="${x - w / 2}" y="${-y - h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`,
  x, y: -y - h / 2,
});
const flag = (x: number, y: number, h: number, fill: string): Part[] => [rod(x, y, x, y + h, C.navy, 7), { svg: `<path d="M${x + 3} ${-y - h}h66l-16 22 16 22h-66z" fill="${fill}" ${INK}/>`, x: x + 34, y: -y - h + 22 }];

/** The buildings, in the order of the stops on the page. */
function buildings(shots: Shots): Part[][] {
  const columns = (xs: number[], y: number, h: number) => xs.map((x) => box(x, y, 24, h, C.white));
  return [
    // base camp
    [box(0, 0, 420, 18, C.sand), tri(-90, 18, 200, 170, C.coral), tri(-90, 18, 66, 100, C.navy), box(110, 18, 18, 140, C.wood),
      box(116, 122, 130, 34, C.cream), box(126, 76, 110, 34, C.sun), box(185, 18, 60, 52, C.wood)],
    // school
    [box(0, 0, 500, 24, C.sand), box(0, 24, 440, 22, C.cream), box(0, 46, 380, 170, C.butter), ...columns([-150, -75, 75, 150], 46, 170),
      box(0, 46, 66, 100, C.navy), box(0, 216, 440, 34, C.violet), box(0, 250, 120, 90, C.cream), ball(0, 265, 28, C.white), tri(0, 340, 170, 90, C.violet)],
    // internships: a market desk and a sound studio
    [box(0, 0, 520, 24, C.lilac), box(-130, 24, 200, 230, C.white), box(-130, 254, 230, 26, C.navy),
      ...[50, 95, 75, 140].map((h, i) => box(-195 + i * 43, 60, 26, h, i === 3 ? C.coral : C.teal)),
      box(130, 24, 190, 170, C.blush), dome(130, 194, 105, C.coral),
      ...[28, 62, 100, 62, 28].map((h, i) => box(70 + i * 30, 110 - h / 2, 16, h, C.violet, 8))],
    // what I do now: the help desk and the lab
    [box(0, 0, 520, 24, C.butter), box(-140, 130, 200, 130, C.white), box(-140, 24, 16, 106, C.navy), box(-140, 24, 190, 74, C.wood),
      box(-140, 98, 90, 62, C.navy), box(130, 24, 200, 180, C.mint), tri(130, 204, 260, 100, C.teal), box(130, 24, 56, 90, C.navy),
      tri(40, 24, 70, 90, C.coral), box(40, 100, 18, 40, C.white), ball(225, 24, 26, C.violet)],
    // LatencyEngine: a rack tower
    [box(0, 0, 440, 30, C.lilac), ...[0, 1, 2, 3, 4].flatMap((i) => [box(0, 30 + i * 70, 230 - i * 18, 66, i % 2 ? C.violet : C.navy), box(0, 56 + i * 70, 150 - i * 14, 14, i % 2 ? C.butter : C.teal)]),
      rod(0, 380, 0, 450, C.navy), ball(0, 446, 28, C.sun), box(175, 30, 80, 130, C.coral, 30), box(-175, 30, 80, 90, C.sun, 30)],
    // ScrollXiv: a reading hall with a big screen
    [box(0, 0, 520, 26, C.sand), box(0, 26, 460, 110, C.teal), box(0, 136, 200, 70, C.mint), dome(0, 206, 84, C.teal), box(-170, 26, 22, 120, C.navy), box(170, 26, 22, 120, C.navy),
      screen(shots.scrollxiv, 0, 70, 390, 206), box(-245, 26, 30, 70, C.coral), box(-215, 26, 24, 92, C.sun), box(238, 26, 34, 80, C.violet)],
    // Trojan Connect: a campus hall
    [box(0, 0, 500, 24, C.cream), box(0, 24, 450, 20, C.sand), box(0, 44, 380, 190, C.blush), ...columns([-160, -80, 80, 160], 44, 190), box(0, 44, 70, 110, C.navy),
      box(0, 234, 440, 36, C.coral), tri(0, 270, 420, 110, C.coral), ...flag(0, 370, 90, C.sun)],
    // TraceLayer: accounts joined by money paths
    (() => {
      const at: [number, number][] = [[-200, 130], [-90, 270], [20, 160], [140, 310], [210, 110], [10, 380]];
      const links = [[0, 1], [1, 5], [5, 3], [0, 2], [2, 5], [3, 4]];
      return [box(0, 0, 500, 26, C.navy), ...at.map(([x, y]) => rod(x, 26, x, y, C.lilac, 12)),
        ...links.map(([a, b]) => rod(...at[a], ...at[b], a === 5 || b === 5 ? C.coral : C.teal, 7)),
        ...at.map(([x, y], i) => ball(x, y - (i === 5 ? 40 : 27), i === 5 ? 40 : 27, i === 5 ? C.red : C.sun))];
    })(),
    // AgentWidget: a control hut with a screen and three watchers
    [box(0, 0, 520, 26, C.butter), box(-60, 26, 320, 250, C.sun), box(-60, 276, 370, 32, C.navy), screen(shots.agentwidget, -60, 46, 240, 208),
      ...[C.coral, C.teal, C.violet].flatMap((c, i) => [box(175, 26 + i * 88, 74, 30, C.cream), dome(175, 56 + i * 88, 34, c)])],
    // Relay: a clinic
    [box(0, 0, 520, 26, C.mint), box(0, 26, 420, 170, C.white), box(0, 196, 270, 130, C.white), box(0, 326, 310, 28, C.teal),
      box(0, 222, 34, 92, C.red), box(0, 251, 92, 34, C.red), screen(shots.relay, 0, 42, 250, 140)],
    // the dock: one crate for every other project
    [box(0, 0, 540, 26, C.wood), ...[C.coral, C.sun, C.teal, C.violet, C.lilac, C.mint, C.blush, C.butter, "#8fd0ee"].map((c, i) => {
      const row = i < 5 ? 0 : i < 8 ? 1 : 2, col = i - [0, 5, 8][row];
      return box(-192 + col * 96 + row * 48, 26 + row * 82, 88, 78, c);
    })],
    // the lighthouse: research and wins
    [dome(0, -10, 190, C.rock), ...[0, 1, 2, 3].map((i) => box(0, 130 + i * 62, 140 - i * 18, 62, i % 2 ? C.coral : C.white, 2)),
      box(0, 378, 130, 18, C.navy), box(0, 396, 72, 58, C.butter), tri(0, 454, 120, 60, C.navy)],
    // leadership: a podium and pennants
    [box(0, 0, 500, 24, C.blush), ...flag(-200, 24, 260, C.violet), ...flag(-30, 24, 330, C.coral), ...flag(140, 24, 260, C.teal),
      box(0, 24, 130, 140, C.sun), box(-135, 24, 130, 100, C.lilac), box(135, 24, 130, 66, C.coral), ball(0, 164, 30, C.butter)],
    // off the clock: a mountain, a goal and a ball, a little stage
    [box(0, 0, 580, 22, C.grass), tri(-120, 22, 300, 290, C.rock), tri(-120, 228, 90, 84, C.white), tri(20, 22, 220, 180, C.soil), ball(-95, 30, 9, C.cream), ball(-112, 62, 9, C.cream), ball(-105, 96, 9, C.cream),
      rod(105, 22, 105, 140, C.white, 12), rod(265, 22, 265, 140, C.white, 12), rod(105, 140, 265, 140, C.white, 12), ball(185, 22, 28, C.white),
      box(-205, 22, 190, 36, C.violet), box(-265, 58, 46, 80, C.navy), box(-145, 58, 46, 80, C.navy), ball(-205, 58, 26, C.coral), rod(-196, 92, -165, 168, C.wood, 10)],
    // the end of the island: a flag
    [box(0, 0, 380, 30, C.cream), box(0, 30, 250, 30, C.sand), rod(0, 60, 0, 420, C.navy, 12), { svg: `<path d="M6 -420h190l-44 56 44 56H6z" fill="${C.coral}" ${INK}/>`, x: 100, y: -364 }, ball(0, 418, 18, C.sun)],
  ];
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const tree = (x: number, s: number, fill: string) => `<g transform="translate(${x} 0) scale(${s})"><rect x="-8" y="-60" width="16" height="60" fill="${C.wood}" ${INK}/><circle cy="-92" r="46" fill="${fill}" ${INK}/></g>`;
const cloud = (x: number, y: number, s: number) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 40a30 30 0 0 1 30-30a42 42 0 0 1 78-6a30 30 0 0 1 36 36z" fill="#fff"/>`;

export function createIsland(svg: SVGSVGElement, shots: Shots, onPick: (stop: number) => void) {
  const plots = buildings(shots);
  const END = plots.length - 1;
  const wide = END * GAP;
  const hills = Array.from({ length: 26 }, (_, i) => `<ellipse cx="${i * 330 - 300}" cy="20" rx="260" ry="${120 + (i % 3) * 50}" fill="${i % 2 ? "#b7e0b0" : "#a9d8b4"}"/>`).join("");
  const clouds = Array.from({ length: 16 }, (_, i) => cloud(i * 340 - 200, -620 + (i % 4) * 55, 0.8 + (i % 3) * 0.3)).join("");
  const trees = Array.from({ length: END + 2 }, (_, i) => tree((i - 0.5) * GAP - 40, 0.9, C.leaf) + tree((i - 0.5) * GAP + 55, 0.65, C.leaf2)).join("");
  const ground = `<path d="M-900 0H${wide + 900}q60 90 -40 170q-200 90 -500 60H-400q-520 -10 -540 -130q-10 -70 40 -100z" fill="${C.soil}" ${INK}/>
    <path d="M-890 150q300 70 700 40t900 30t900 -20" stroke="${C.deep}" stroke-width="22" fill="none" stroke-linecap="round" opacity=".6"/>
    <rect x="-930" y="-6" width="${wide + 1860}" height="44" rx="20" fill="${C.grass}" ${INK}/>`;

  svg.innerHTML = `<g class="sky">${clouds}</g><g class="far">${hills}</g><g class="near">${ground}${trees}
    ${plots.map((parts, i) => `<g class="plot" data-plot="${i}" transform="translate(${i * GAP} -6)">${parts.map((p) => `<g class="part">${p.svg}</g>`).join("")}</g>`).join("")}
    ${CREW.map((k) => `<g class="worker" data-worker="${k}">${pet(k)}</g>`).join("")}
    <g class="party">${Array.from({ length: 70 }, (_, i) => `<rect width="12" height="12" rx="3" fill="${[C.coral, C.sun, C.teal, C.violet][i % 4]}"/>`).join("")}</g></g>`;

  const [sky, far, near] = ["sky", "far", "near"].map((c) => svg.querySelector<SVGGElement>(`.${c}`)!);
  const partEls = [...svg.querySelectorAll(".plot")].map((g) => [...g.querySelectorAll<SVGGElement>(".part")]);
  const workers = [...svg.querySelectorAll<SVGGElement>(".worker")];
  const sparks = [...svg.querySelectorAll<SVGRectElement>(".party rect")];
  const at = workers.map((_, i) => ({ x: i * 90 - 180, y: 0 }));
  const shown = plots.map(() => -1);

  let width = 1, height = 1;
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  };
  resize();

  type Work = { x: number; y: number; hammer: boolean } | undefined;
  /** Moves each part of plot `i` to where it is when the plot is `p` built, and notes what the pets are on. */
  const place = (i: number, p: number, work: Work[] | null) => {
    if (!work && shown[i] === p) return;
    shown[i] = p;
    const parts = plots[i], rounds = Math.ceil(parts.length / 4);
    parts.forEach(({ x, y }, n) => {
      const lane = n % 4, slot = Math.floor(n / 4);
      const t = clamp(p * (rounds + 0.3) - slot - lane * 0.1);
      const el = partEls[i][n];
      el.style.display = t > 0.001 ? "" : "none";
      const f = smooth(clamp(t / 0.72));
      const pileX = (lane - 1.5) * 150, pileY = -30;
      const dx = (pileX - x) * (1 - f), dy = (pileY - y) * (1 - f) - Math.sin(f * Math.PI) * 130;
      const land = t > 0.72 && t < 1 ? Math.sin(((t - 0.72) / 0.28) * Math.PI) : 0;
      el.setAttribute("transform", t >= 1 ? "" : `translate(${x + dx} ${y + dy}) scale(${1 + land * 0.1} ${1 - land * 0.14}) translate(${-x} ${-y})`);
      if (work && t > 0 && t < 1) {
        work[lane] = t < 0.72
          ? { x: i * GAP + x + dx, y: y + dy + 80, hammer: false }
          : { x: i * GAP + x + (lane < 2 ? -62 : 62), y: Math.min(0, y + 62), hammer: true };
      }
    });
  };

  let first = true, last = performance.now(), camX = 0, camZoom = 1;
  const render = (s: number, intro: number, instant: boolean) => {
    const now = performance.now(), time = now / 1000;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const ease = first || instant ? 1 : 1 - Math.exp(-dt * 8);
    // hold on a plot while it is read, then slide to the next before it is half built
    const from = Math.floor(s), f = smooth(clamp((s - from - 0.3) / 0.42));
    camX += (Math.min(END, from + f) * GAP - camX) * ease;
    camZoom += (1 - Math.sin(f * Math.PI) * 0.22 - camZoom) * ease;
    const side = width > 860;
    const k = camZoom * (side ? Math.min((width - 500) / 660, (height - 130) / 620) : Math.min(width / 620, (height * 0.4) / 500));
    const cx = side ? 480 + (width - 480) / 2 : width / 2, gy = side ? height * 0.8 : height * 0.43;
    const layer = (el: SVGGElement, depth: number, lift: number) => el.setAttribute("transform", `translate(${cx - camX * depth * k} ${gy + lift * k}) scale(${k})`);
    layer(sky, 0.2, 0);
    layer(far, 0.55, -10);
    layer(near, 1, 0);

    const work: Work[] = [undefined, undefined, undefined, undefined];
    let current = 0;
    plots.forEach((_, i) => {
      const p = instant ? 1 : i === 0 ? intro : clamp((s - (i - 1) - 0.52) / 0.46);
      if (p > 0) current = i;
      place(i, p, p > 0 && p < 1 ? work : null);
    });

    workers.forEach((w, i) => {
      const job = work[i], pos = at[i];
      const phase = time * (0.5 + i * 0.09) + i * 1.7;
      // waiting: at the sides of the newest building, each in its own way
      const goal = job ?? {
        x: current * GAP + [-320, -250, 250, 320][i] * (side ? 1 : 0.85) + Math.sin(phase) * 28,
        y: [-290 + Math.sin(time * 1.4) * 22, 0, -130 - Math.abs(Math.sin(time * 3)) * 40, -250 + Math.sin(time * 2) * 30][i],
        hammer: false,
      };
      const e = first || instant ? 1 : 1 - Math.exp(-dt * (job ? 12 : 3.5));
      const before = pos.x;
      pos.x += (goal.x - pos.x) * e;
      pos.y += (goal.y - pos.y) * e;
      const moving = Math.abs(goal.x - pos.x) > 14;
      const face = moving ? Math.sign(pos.x - before) || 1 : job ? (i < 2 ? 1 : -1) : pos.x < current * GAP ? 1 : -1;
      w.setAttribute("transform", `translate(${pos.x} ${pos.y}) scale(${face * 1.15} 1.15)`);
      w.toggleAttribute("data-walk", moving && i !== 3);
      w.toggleAttribute("data-knock", goal.hammer && i < 2);
      w.toggleAttribute("data-peck", goal.hammer && i === 2);
      w.toggleAttribute("data-fly", (i === 0 || i === 2) && pos.y < -40);
      w.toggleAttribute("data-swim", i === 3);
      w.querySelector(".pet")!.classList.toggle("working", !!job);
    });

    const party = !instant && s > END - 0.05;
    sparks.forEach((r, i) => {
      r.style.display = party ? "" : "none";
      if (!party) return;
      const burst = i % 5, age = (time * 0.6 + burst * 0.21) % 1, a = i * 2.4;
      r.setAttribute("x", String(wide + (burst - 2) * 130 + Math.cos(a) * age * 120));
      r.setAttribute("y", String(-460 - (burst % 2) * 70 + Math.sin(a) * age * 120 + age * age * 90));
      r.setAttribute("opacity", String(1 - age));
    });
    first = false;
  };

  const click = (e: MouseEvent) => {
    const plot = (e.target as Element).closest<SVGGElement>(".plot");
    if (plot) onPick(Number(plot.dataset.plot));
  };
  svg.addEventListener("click", click);

  return { render, resize, dispose: () => { svg.removeEventListener("click", click); svg.innerHTML = ""; } };
}
